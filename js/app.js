/* Состояние, события, ленивая сборка графиков, контакты и поддержка */

const STORAGE_KEY = "meteoStar.v7";
const DEFAULT_PLACE = {
    id: 524901,
    name: "Москва",
    admin1: "Москва",
    country: "Россия",
    latitude: 55.75204,
    longitude: 37.61781,
};

const CONTACT_MAIL = "i_vec@mail.ru";
const SUPPORT_CARD = "2202 2050 1318 0549";

const state = {
    place: null,
    data: null,
    units: { temp: "C", wind: "ms" },
    theme: "light",
    step: 3,
    span: 24,
    series: { temp: true, wind: true },
    anim: true,
    favorites: [],
    openDays: new Set(),
    openDiscs: new Set(),
    fetchedAt: 0,
};

let loadToken = 0;
let searchTimer = null,
    searchToken = 0,
    suggestions = [],
    activeSuggestion = -1;
const railUpdaters = [];

function fillIcons(root) {
    const nodes = (root || document).querySelectorAll("[data-ico]");
    Array.prototype.forEach.call(nodes, function (el) {
        el.innerHTML = Icons.ui(el.dataset.ico);
    });
}

/* ---------- копирование ---------- */
const Clipboard = {
    legacy(text) {
        try {
            const ta = document.createElement("textarea");
            ta.value = text;
            ta.setAttribute("readonly", "");
            ta.style.position = "fixed";
            ta.style.top = "-1000px";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            ta.setSelectionRange(0, text.length);
            const ok = document.execCommand("copy");
            document.body.removeChild(ta);
            return ok;
        } catch (e) {
            return false;
        }
    },

    write(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            return navigator.clipboard.writeText(text).then(
                function () {
                    return true;
                },
                function () {
                    return Clipboard.legacy(text);
                },
            );
        }
        return Promise.resolve(Clipboard.legacy(text));
    },

    notify(text, okMessage) {
        this.write(text).then(function (ok) {
            UI.toast(ok ? okMessage : "Скопируйте вручную: " + text);
        });
    },
};

/* ---------- память ---------- */
function restore() {
    try {
        const s = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
        if (s.units)
            state.units = {
                temp: s.units.temp === "F" ? "F" : "C",
                wind: s.units.wind === "kmh" ? "kmh" : "ms",
            };
        if (["light", "dark", "auto"].indexOf(s.theme) >= 0)
            state.theme = s.theme;
        if ([1, 3, 6].indexOf(Number(s.step)) >= 0) state.step = Number(s.step);
        if ([24, 48, 72, 96, 120, 144, 168].indexOf(Number(s.span)) >= 0)
            state.span = Number(s.span);
        if (s.series) {
            state.series = {
                temp: s.series.temp !== false,
                wind: s.series.wind !== false,
            };
            if (!state.series.temp && !state.series.wind)
                state.series.temp = true;
        }
        if (typeof s.anim === "boolean") state.anim = s.anim;
        if (Array.isArray(s.favorites))
            state.favorites = s.favorites.filter(function (p) {
                return p && isFinite(p.latitude) && isFinite(p.longitude);
            });
        if (
            s.place &&
            isFinite(s.place.latitude) &&
            isFinite(s.place.longitude)
        )
            state.place = s.place;
    } catch (e) {
        console.warn("Настройки не прочитались:", e);
    }
}

function persist() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                units: state.units,
                theme: state.theme,
                step: state.step,
                span: state.span,
                series: state.series,
                anim: state.anim,
                favorites: state.favorites,
                place: state.place,
            }),
        );
    } catch (e) {
        /* приватный режим */
    }
}

function isFavorite(place) {
    return state.favorites.some(function (p) {
        return (
            Math.abs(p.latitude - place.latitude) < 0.01 &&
            Math.abs(p.longitude - place.longitude) < 0.01
        );
    });
}

/* ---------- применение настроек ---------- */
function applyTheme() {
    let mode = state.theme;
    if (mode === "auto")
        mode = state.data && state.data.current.is_day ? "light" : "dark";
    document.body.dataset.theme = mode;
    const slot = $("theme-btn").querySelector("[data-ico]");
    slot.dataset.ico =
        state.theme === "light"
            ? "sun"
            : state.theme === "dark"
              ? "moon"
              : "auto";
    slot.innerHTML = Icons.ui(slot.dataset.ico);
    $("theme-btn").title =
        "Тема: " +
        (state.theme === "light"
            ? "светлая"
            : state.theme === "dark"
              ? "тёмная"
              : "авто");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta)
        meta.setAttribute("content", mode === "dark" ? "#0E1620" : "#F1F5F9");
}

function applyAnim() {
    document.body.classList.toggle("no-anim", !state.anim);
}

function syncControls() {
    UI.units = state.units;
    $("step-select").value = String(state.step);
    $("span-select").value = String(state.span);
}

/* ---------- графики строятся только при раскрытии ---------- */
function ensureCharts(key) {
    const host = document.querySelector('[data-chart-host="' + key + '"]');
    if (!host || !state.data) return;
    host.innerHTML = UI.chartHtml(key, state);
    host.dataset.built = "1";
    Charts.bind(host);
}

function refreshCharts(clearClosed) {
    const hosts = document.querySelectorAll(".chart-host");
    Array.prototype.forEach.call(hosts, function (host) {
        const disc = host.closest(".disc");
        const open = disc && disc.classList.contains("open");
        if (open) ensureCharts(host.dataset.chartHost);
        else if (clearClosed) {
            host.dataset.built = "";
            host.innerHTML = "";
        }
    });
}

function render() {
    UI.renderAll(state);
    refreshCharts(true);
    updateStrip();
    updateRails();
}

/* ---------- компактная строка в шапке ---------- */
function updateStrip() {
    const strip = $("now-strip");
    if (!strip) return;
    if (!state.data || !state.place) {
        document.body.classList.remove("has-strip");
        return;
    }
    const c = state.data.current;
    strip.innerHTML =
        '<span class="ns-ico">' +
        Icons.weather(c.weather_code, c.is_day) +
        "</span>" +
        '<span class="ns-city">' +
        UI.esc(state.place.name) +
        "</span>" +
        '<span class="ns-temp">' +
        UI.temp(c.temperature_2m) +
        "</span>" +
        '<span class="ns-feels">ощущ. ' +
        UI.temp(c.apparent_temperature) +
        "</span>";
    strip.setAttribute(
        "aria-label",
        "Текущая погода: " +
            state.place.name +
            ", воздух " +
            UI.temp(c.temperature_2m) +
            ", ощущается " +
            UI.temp(c.apparent_temperature) +
            ". Вернуться наверх",
    );
    document.body.classList.add("has-strip");
}

/* ---------- ленты прокрутки ---------- */
function makeRail(el) {
    if (!el) return;
    el.classList.add("rail-fade");
    function update() {
        const max = el.scrollWidth - el.clientWidth;
        el.style.setProperty("--fade-l", el.scrollLeft > 4 ? "14px" : "0px");
        el.style.setProperty(
            "--fade-r",
            max > 4 && el.scrollLeft < max - 4 ? "14px" : "0px",
        );
    }
    el.addEventListener("scroll", update, { passive: true });
    railUpdaters.push(update);
    update();
}
function updateRails() {
    railUpdaters.forEach(function (fn) {
        fn();
    });
}

/* ---------- адрес страницы ---------- */
function placeFromUrl() {
    const q = new URLSearchParams(location.search);
    const lat = parseFloat(q.get("lat")),
        lon = parseFloat(q.get("lon"));
    if (isFinite(lat) && isFinite(lon)) {
        return {
            id: "url",
            name: q.get("name") || "Выбранный город",
            admin1: "",
            country: "",
            latitude: lat,
            longitude: lon,
        };
    }
    return null;
}
function writeUrl(place) {
    try {
        const q = new URLSearchParams({
            lat: place.latitude,
            lon: place.longitude,
            name: place.name,
        });
        history.replaceState(null, "", location.pathname + "?" + q);
    } catch (e) {
        /* файловый режим */
    }
}

/* ---------- загрузка ---------- */
function friendlyError(err) {
    if (err instanceof TypeError)
        return "Нет связи с сервером. Проверьте интернет и нажмите ⟳.";
    return err && err.message ? err.message : "Не удалось загрузить прогноз";
}

async function loadWeather(place) {
    const token = ++loadToken;
    state.place = place;
    UI.setLoading(true);
    $("city-name").textContent = place.name;
    if (!state.data) UI.setPlaceholder("Загружаем прогноз…");
    try {
        const data = await Api.forecast(place.latitude, place.longitude);
        if (token !== loadToken) return;
        if (
            !data ||
            !data.hourly ||
            !data.daily ||
            !data.current ||
            !data.hourly.time.length
        ) {
            throw new Error("Сервер прислал неполные данные");
        }
        state.data = data;
        state.fetchedAt = Date.now();
        $("refresh-btn").classList.remove("attn");
        render();
        applyTheme();
        writeUrl(place);
        persist();
        const hoursPanel = $("hours-panel");
        if (hoursPanel) Viewport.lastWidth = hoursPanel.clientWidth;

        Viewport.setHeadHeight();
    } catch (err) {
        if (token !== loadToken) return;
        console.error(err);
        UI.toast(friendlyError(err));
        $("refresh-btn").classList.add("attn");
        if (!state.data) {
            $("place-meta").textContent = "данные не загружены";
            $("now-desc").textContent = "Нет данных";
            UI.setPlaceholder("Нет данных. Нажмите ⟳ вверху.");
        } else {
            $("place-meta").textContent = "показаны прежние данные · нажмите ⟳";
        }
    } finally {
        if (token === loadToken) UI.setLoading(false);
    }
}

/* ---------- поиск ---------- */
function renderSuggestions() {
    const box = $("suggestions");
    if (!suggestions.length) {
        box.hidden = true;
        box.innerHTML = "";
        return;
    }
    box.innerHTML = suggestions
        .map(function (c, i) {
            const sub = [c.admin1, c.country].filter(Boolean).join(", ");
            return (
                '<li><button type="button" class="sugg' +
                (i === activeSuggestion ? " active" : "") +
                '" data-i="' +
                i +
                '"><b>' +
                UI.esc(c.name) +
                "</b><small>" +
                UI.esc(sub) +
                "</small></button></li>"
            );
        })
        .join("");
    box.hidden = false;
}
function hideSuggestions() {
    suggestions = [];
    activeSuggestion = -1;
    $("suggestions").hidden = true;
}
async function updateSuggestions(query) {
    const token = ++searchToken;
    try {
        const list = await Api.findCities(query);
        if (token !== searchToken) return;
        suggestions = list;
        activeSuggestion = -1;
        renderSuggestions();
    } catch (e) {
        hideSuggestions();
    }
}
function chooseSuggestion(i) {
    const place = suggestions[i];
    if (!place) return;
    $("search-input").value = "";
    $("search-input").blur();
    hideSuggestions();
    loadWeather(place);
}

/* ---------- раскрытие блоков ---------- */
function toggleDisc(head) {
    const disc = head.closest(".disc");
    if (!disc) return;
    const key = disc.dataset.disc;
    const open = disc.classList.toggle("open");
    head.setAttribute("aria-expanded", String(open));
    if (open) state.openDiscs.add(key);
    else state.openDiscs.delete(key);
    if (open) {
        const host = disc.querySelector(".chart-host");
        if (host) ensureCharts(host.dataset.chartHost);
    }
    Viewport.setHeadHeight();
}

/* ---------- события ---------- */
function bindEvents() {
    const input = $("search-input");

    input.addEventListener("input", function () {
        clearTimeout(searchTimer);
        const q = input.value.trim();
        if (q.length < 2) {
            hideSuggestions();
            return;
        }
        searchTimer = setTimeout(function () {
            updateSuggestions(q);
        }, 350);
    });
    input.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            if (!suggestions.length) return;
            e.preventDefault();
            const step = e.key === "ArrowDown" ? 1 : -1;
            activeSuggestion =
                (activeSuggestion + step + suggestions.length) %
                suggestions.length;
            renderSuggestions();
        } else if (e.key === "Escape") {
            hideSuggestions();
        }
    });
    $("search-form").addEventListener("submit", function (e) {
        e.preventDefault();
        if (suggestions.length) {
            chooseSuggestion(activeSuggestion >= 0 ? activeSuggestion : 0);
            return;
        }
        const q = input.value.trim();
        if (q.length < 2) return;
        updateSuggestions(q).then(function () {
            if (suggestions.length) chooseSuggestion(0);
            else UI.toast("Город «" + q + "» не найден");
        });
    });
    $("suggestions").addEventListener("click", function (e) {
        const btn = e.target.closest(".sugg");
        if (btn) chooseSuggestion(Number(btn.dataset.i));
    });
    document.addEventListener("click", function (e) {
        if (!e.target.closest(".search")) hideSuggestions();
        const head = e.target.closest(".disc-head");
        if (head) toggleDisc(head);
    });

    $("favorites").addEventListener("click", function (e) {
        const go = e.target.closest("[data-fav]");
        const del = e.target.closest("[data-remove]");
        if (go) loadWeather(state.favorites[Number(go.dataset.fav)]);
        if (del) {
            state.favorites.splice(Number(del.dataset.remove), 1);
            persist();
            render();
        }
    });

    $("fav-btn").addEventListener("click", function () {
        if (!state.place) return;
        if (isFavorite(state.place)) {
            state.favorites = state.favorites.filter(function (p) {
                return !(
                    Math.abs(p.latitude - state.place.latitude) < 0.01 &&
                    Math.abs(p.longitude - state.place.longitude) < 0.01
                );
            });
            UI.toast("Убрано из избранного");
        } else {
            state.favorites.push(state.place);
            if (state.favorites.length > 8) state.favorites.shift();
            UI.toast(state.place.name + " — в избранном");
        }
        persist();
        render();
    });

    $("share-btn").addEventListener("click", function () {
        Clipboard.notify(location.href, "Ссылка на погоду скопирована");
    });
    $("copy-mail-btn").addEventListener("click", function () {
        Clipboard.notify(CONTACT_MAIL, "Адрес почты скопирован");
    });
    $("copy-card-btn").addEventListener("click", function () {
        Clipboard.notify(
            SUPPORT_CARD.replace(/\s+/g, ""),
            "Номер карты скопирован",
        );
    });

    $("days-list").addEventListener("click", function (e) {
        const head = e.target.closest(".day-head");
        if (!head) return;
        const day = head.closest(".day");
        const idx = Number(day.dataset.day);
        const open = day.classList.toggle("open");
        head.setAttribute("aria-expanded", String(open));
        if (open) state.openDays.add(idx);
        else state.openDays.delete(idx);
        Viewport.setHeadHeight();
    });

    $("expand-all").addEventListener("click", function () {
        if (!state.data) return;
        const all = state.openDays.size < 7;
        state.openDays = all ? new Set([0, 1, 2, 3, 4, 5, 6]) : new Set();
        UI.renderDays(state.data, state);
        refreshCharts(true);
        $("expand-all").textContent = all ? "Свернуть все" : "Раскрыть все";
        $("expand-all").classList.toggle("on", all);
        updateRails();
    });

    $("step-select").addEventListener("change", function () {
        state.step = Number(this.value) || 3;
        persist();
        if (state.data) render();
    });
    $("span-select").addEventListener("change", function () {
        const v = Number(this.value);
        state.span = [24, 48, 72, 96, 120, 144, 168].indexOf(v) >= 0 ? v : 24;

        persist();
        if (state.data) render();
    });

    $("theme-btn").addEventListener("click", function () {
        state.theme =
            state.theme === "light"
                ? "dark"
                : state.theme === "dark"
                  ? "auto"
                  : "light";
        applyTheme();
        persist();
    });

    $("refresh-btn").addEventListener("click", function () {
        if (state.place) loadWeather(state.place);
    });
    $("top-btn").addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: state.anim ? "smooth" : "auto" });
    });
    $("now-strip").addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: state.anim ? "smooth" : "auto" });
    });
    $("hours-prev").addEventListener("click", function () {
        $("hours-strip").scrollBy({ left: -300, behavior: "smooth" });
    });
    $("hours-next").addEventListener("click", function () {
        $("hours-strip").scrollBy({ left: 300, behavior: "smooth" });
    });

    window.addEventListener(
        "scroll",
        function () {
            $("topbar").classList.toggle("compact", window.scrollY > 20);
        },
        { passive: true },
    );

    window.addEventListener("offline", function () {
        UI.toast("Нет интернета. Показаны последние данные.");
    });
    window.addEventListener("online", function () {
        if (state.place) loadWeather(state.place);
    });
}

/* ---------- размеры и наблюдатели ---------- */
const Viewport = {
    resizeTimer: null,
    lastWidth: 0,
    lastHeadH: 0,

    setHeadHeight() {
        const header = $("topbar");
        if (!header) return;
        const h = Math.round(header.getBoundingClientRect().height);
        if (h > 0 && Math.abs(h - this.lastHeadH) > 1) {
            this.lastHeadH = h;
            document.documentElement.style.setProperty("--head-h", h + "px");
        }
    },

    scheduleResize() {
        const self = this;
        clearTimeout(this.resizeTimer);
        this.resizeTimer = setTimeout(function () {
            const hoursPanel = $("hours-panel");
            const w = hoursPanel ? hoursPanel.clientWidth : self.lastWidth;

            self.setHeadHeight();
            updateRails();
            if (Math.abs(w - self.lastWidth) < 4) return;
            self.lastWidth = w;
            refreshCharts(false);
        }, 200);
    },

    onChange() {
        if (window.visualViewport) {
            document.body.classList.toggle(
                "kbd",
                window.innerHeight - window.visualViewport.height > 140,
            );
        }
        this.scheduleResize();
    },

    initObservers() {
        const self = this;
        const hero = document.querySelector(".hero");
        if (hero && "IntersectionObserver" in window) {
            const io = new IntersectionObserver(
                function (entries) {
                    const e = entries[0];
                    document.body.classList.toggle(
                        "scrolled",
                        !e.isIntersecting && e.boundingClientRect.top < 0,
                    );
                },
                { threshold: 0 },
            );
            io.observe(hero);
        } else {
            window.addEventListener(
                "scroll",
                function () {
                    document.body.classList.toggle(
                        "scrolled",
                        window.scrollY > 220,
                    );
                },
                { passive: true },
            );
        }

        const reveals = document.querySelectorAll(".reveal");
        if ("IntersectionObserver" in window) {
            const ro = new IntersectionObserver(
                function (entries) {
                    entries.forEach(function (en) {
                        if (en.isIntersecting) {
                            en.target.classList.add("in");
                            ro.unobserve(en.target);
                        }
                    });
                },
                { threshold: 0.05 },
            );
            Array.prototype.forEach.call(reveals, function (el, i) {
                el.style.transitionDelay = Math.min(i * 60, 300) + "ms";
                ro.observe(el);
            });
        } else {
            Array.prototype.forEach.call(reveals, function (el) {
                el.classList.add("in");
            });
        }
        setTimeout(function () {
            Array.prototype.forEach.call(reveals, function (el) {
                el.classList.add("in");
            });
        }, 1500);

        if ("ResizeObserver" in window) {
            const roHead = new ResizeObserver(function (entries) {
                const h = Math.round(entries[0].contentRect.height);
                if (Math.abs(h - self.lastHeadH) < 2) return;
                self.setHeadHeight();
            });
            roHead.observe($("topbar"));
        }

        window.addEventListener("resize", function () {
            self.onChange();
        });
        window.addEventListener("orientationchange", function () {
            setTimeout(function () {
                self.onChange();
            }, 260);
            setTimeout(function () {
                self.onChange();
            }, 700);
        });
        if (window.visualViewport) {
            window.visualViewport.addEventListener("resize", function () {
                self.onChange();
            });
            window.visualViewport.addEventListener("scroll", function () {
                self.setHeadHeight();
            });
        }
    },
};

/* ---------- старт ---------- */
document.body.classList.add("js-ready");
fillIcons();
$("year").textContent = new Date().getFullYear();
$("card-number").textContent = SUPPORT_CARD;
restore();
syncControls();
applyTheme();
applyAnim();
bindEvents();
makeRail($("hours-strip"));
Viewport.initObservers();
Viewport.setHeadHeight();
Viewport.lastWidth = $("hours-panel").clientWidth;
UI.setPlaceholder("Загружаем прогноз…");
loadWeather(placeFromUrl() || state.place || DEFAULT_PLACE);

setInterval(function () {
    UI.renderUpdated(state.fetchedAt);
}, 60000);
setInterval(
    function () {
        if (state.place && document.visibilityState === "visible")
            loadWeather(state.place);
    },
    15 * 60 * 1000,
);
