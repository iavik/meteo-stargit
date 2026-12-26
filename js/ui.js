/* Отрисовка интерфейса. Главное значение везде — температура воздуха. */

const $ = function (id) {
    return document.getElementById(id);
};

const UI = {
    units: { temp: "C", wind: "ms" },

    esc(text) {
        return String(text).replace(/[&<>"]/g, function (ch) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
            }[ch];
        });
    },
    tempNum(c) {
        if (c === null || c === undefined) return null;
        return this.units.temp === "F" ? (c * 9) / 5 + 32 : c;
    },
    temp(c) {
        const v = this.tempNum(c);
        return v === null ? "—" : Math.round(v) + "°";
    },
    tempFull(c) {
        return this.temp(c) + this.units.temp;
    },
    windUnit() {
        return this.units.wind === "ms" ? "м/с" : "км/ч";
    },
    windNum(ms) {
        if (ms === null || ms === undefined) return null;
        return this.units.wind === "ms" ? ms : ms * 3.6;
    },
    wind(ms) {
        const v = this.windNum(ms);
        return v === null ? "—" : Math.round(v) + " " + this.windUnit();
    },
    dir(deg) {
        const names = ["С", "СВ", "В", "ЮВ", "Ю", "ЮЗ", "З", "СЗ"];
        return names[Math.round(((deg || 0) % 360) / 45) % 8];
    },
    mm(hpa) {
        return Math.round((hpa || 0) * 0.750062);
    },
    visibility(m) {
        return m === null || m === undefined
            ? "—"
            : (m / 1000).toFixed(1) + " км";
    },
    visLabel(m) {
        if (m === null || m === undefined) return "нет данных";
        if (m >= 10000) return "отличная";
        if (m >= 4000) return "хорошая";
        if (m >= 1000) return "ограничена";
        return "плохая";
    },
    uvLabel(v) {
        if (v === null || v === undefined) return "—";
        if (v < 3) return "низкий";
        if (v < 6) return "умеренный";
        if (v < 8) return "высокий";
        if (v < 11) return "очень высокий";
        return "экстремальный";
    },
    num(v, d) {
        return v === null || v === undefined ? "—" : v.toFixed(d || 0);
    },
    hhmm(iso) {
        return iso ? iso.slice(11, 16) : "—";
    },
    dateObj(isoDate) {
        const p = isoDate.split("-").map(Number);
        return new Date(p[0], p[1] - 1, p[2]);
    },
    dayName(isoDate, index) {
        if (index === 0) return "Сегодня";
        if (index === 1) return "Завтра";
        const s = this.dateObj(isoDate).toLocaleDateString("ru-RU", {
            weekday: "short",
        });
        return s.charAt(0).toUpperCase() + s.slice(1).replace(".", "");
    },
    dateShort(isoDate) {
        return this.dateObj(isoDate)
            .toLocaleDateString("ru-RU", { day: "numeric", month: "short" })
            .replace(".", "");
    },
    duration(sec) {
        const h = Math.floor((sec || 0) / 3600),
            m = Math.round(((sec || 0) % 3600) / 60);
        return h + " ч " + m + " мин";
    },
    humanDuration(ms) {
        const totalMin = Math.round(ms / 60000);
        const h = Math.floor(totalMin / 60);
        const m = totalMin % 60;
        if (h === 0) return m + " мин";
        return h + " ч " + m + " мин";
    },
    localMs(iso) {
        if (!iso) return NaN;
        const clean = iso.length === 16 ? iso + ":00" : iso;
        const m = clean.match(
            /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/,
        );
        if (!m) return Date.parse(clean);
        return Date.UTC(
            Number(m[1]),
            Number(m[2]) - 1,
            Number(m[3]),
            Number(m[4]),
            Number(m[5]),
            Number(m[6] || 0),
        );
    },
    windArrow(deg, cls) {
        const rot = ((deg || 0) + 180) % 360;
        return (
            '<svg class="' +
            (cls || "arrow") +
            '" style="transform:rotate(' +
            rot +
            'deg)" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 L18 20 L12 16 L6 20 Z"/></svg>'
        );
    },
    spanLabel(hours) {
        const days = Math.round(hours / 24);
        if (days === 1) return "1 сутки";
        return days + " суток";
    },
    cleanPrecip(code, rain, snow, precip, prob, tempC) {
        const r = Number(rain) || 0;
        const s = Number(snow) || 0;
        const pr = Number(precip) || 0;
        const pProb = Number(prob) || 0;
        const hasMeasurable = r >= 0.1 || s >= 0.1 || pr >= 0.1;

        if (!hasMeasurable && pProb < 40) {
            return { word: "Без осадков", tone: "none", show: false };
        }

        let base = precipKind(code, r, s);
        if (
            base.tone === "rain" &&
            typeof tempC === "number" &&
            tempC <= 0 &&
            r < 0.2
        ) {
            base = { word: "Снег", tone: "snow" };
        }
        return {
            word: base.word,
            tone: base.tone,
            show: hasMeasurable || pProb >= 50,
        };
    },

    widthOf(el, fallback) {
        const w = el ? el.clientWidth : 0;
        return w > 140 ? w : fallback || 320;
    },

    nowIndex(data) {
        const key = data.current.time.slice(0, 13);
        const i = data.hourly.time.findIndex(function (t) {
            return t.slice(0, 13) === key;
        });
        return i < 0 ? 0 : i;
    },
    forwardWindow(data, hours) {
        const h = data.hourly,
            start = this.nowIndex(data);
        const end = Math.min(h.time.length, start + Math.max(2, hours));
        const out = [];
        for (let i = start; i < end; i++) out.push(i);
        return out;
    },
    calendarIndexes(h, date) {
        const out = [];
        for (let i = 0; i < h.time.length; i++)
            if (h.time[i].indexOf(date) === 0) out.push(i);
        return out;
    },
    dayWindow(data, dayIdx, span) {
        if (dayIdx === 0) return this.forwardWindow(data, span);
        return this.calendarIndexes(data.hourly, data.daily.time[dayIdx]);
    },
    dayHours(data, dayIdx, span) {
        const h = data.hourly;
        const all = this.calendarIndexes(h, data.daily.time[dayIdx]);
        if (dayIdx !== 0) return all;
        const nowKey = data.current.time.slice(0, 13) + ":00";
        const future = all.filter(function (i) {
            return h.time[i] >= nowKey;
        });
        return future.length >= 2 ? future : this.forwardWindow(data, span);
    },
    stepIndexes(idxs, h, step) {
        const out = idxs.filter(function (i, k) {
            return k === 0 || Number(h.time[i].slice(11, 13)) % step === 0;
        });
        return out.length ? out : idxs.slice(0, 1);
    },
    extremes(idxs, h, field) {
        const arr = h[field] || [];
        const vals = idxs
            .map(function (i) {
                return arr[i];
            })
            .filter(function (v) {
                return v !== null && v !== undefined;
            });
        if (!vals.length) return null;
        return {
            min: Math.min.apply(null, vals),
            max: Math.max.apply(null, vals),
        };
    },

    renderAll(state) {
        this.renderFavorites(state);
        if (!state.data) return;
        const fav =
            typeof isFavorite === "function"
                ? isFavorite(state.place)
                : state.favorites.some(function (p) {
                      return (
                          Math.abs(p.latitude - state.place.latitude) < 0.01 &&
                          Math.abs(p.longitude - state.place.longitude) < 0.01
                      );
                  });

        this.renderNow(state.place, state.data, fav);
        this.renderAdvice(state.data);
        this.renderTiles(state.data);
        this.renderAir(state.data);
        this.renderSun(state.data);
        this.renderHours(state.data, state.step);
        this.renderDays(state.data, state);
        this.renderUpdated(state.fetchedAt);
        $("today-hint").textContent = "далее " + this.spanLabel(state.span);

        $("air-hint").textContent =
            state.data.current.relative_humidity_2m +
            "% · " +
            this.mm(state.data.current.pressure_msl) +
            " мм";
        ["air", "sun", "today"].forEach(function (key) {
            const disc = document.querySelector('[data-disc="' + key + '"]');
            if (!disc) return;
            const open = state.openDiscs.has(key);
            disc.classList.toggle("open", open);
            disc.querySelector(".disc-head").setAttribute(
                "aria-expanded",
                String(open),
            );
        });
    },

    renderUpdated(ts) {
        if (!ts) {
            $("updated-time").textContent = "";
            return;
        }
        const min = Math.round((Date.now() - ts) / 60000);
        $("updated-time").textContent =
            min < 1
                ? "Обновлено только что"
                : "Обновлено " + min + " мин назад";
    },

    renderNow(place, data, isFav) {
        const c = data.current;
        const win = this.forwardWindow(data, 24);
        const air = this.extremes(win, data.hourly, "temperature_2m") || {
            min: c.temperature_2m,
            max: c.temperature_2m,
        };
        document.body.dataset.sky = skyGroup(c.weather_code);
        $("city-name").textContent = place.name;
        const region = [place.admin1, place.country].filter(Boolean).join(", ");
        $("place-meta").textContent =
            (region ? region + " · " : "") +
            this.hhmm(c.time) +
            " местное время";
        $("now-icon").innerHTML = Icons.weather(c.weather_code, c.is_day);
        $("now-temp").textContent = this.temp(c.temperature_2m);
        $("now-unit").textContent = "°" + this.units.temp;
        $("now-desc").textContent = WEATHER_TEXT[c.weather_code] || "—";
        $("now-feels").innerHTML =
            "<span>По ощущениям</span><b>" +
            this.tempFull(c.apparent_temperature) +
            "</b>";
        $("now-range").innerHTML =
            '<span class="hi">▲ ' +
            this.temp(air.max) +
            '</span><span class="lo">▼ ' +
            this.temp(air.min) +
            "</span>";
        if ($("now-wind")) {
            $("now-wind").innerHTML =
                this.windArrow(c.wind_direction_10m, "arrow") +
                "<span>" +
                this.dir(c.wind_direction_10m) +
                " · ветер " +
                this.wind(c.wind_speed_10m) +
                " · порывы " +
                this.wind(c.wind_gusts_10m) +
                "</span>";
        }
        const btn = $("fav-btn");

        btn.classList.toggle("on", !!isFav);
        btn.innerHTML = Icons.ui(isFav ? "star" : "star-line");
        btn.title = isFav ? "Убрать из избранного" : "Добавить в избранное";
    },

    renderAdvice(data) {
        const c = data.current,
            h = data.hourly,
            d = data.daily;
        const win = this.forwardWindow(data, 12);
        const tips = [];
        let wet = -1;
        for (let k = 0; k < win.length; k++) {
            const i = win[k];
            if (
                (h.precipitation_probability[i] || 0) >= 50 ||
                (h.precipitation[i] || 0) >= 0.2
            ) {
                wet = i;
                break;
            }
        }
        if (wet >= 0) {
            const p = precipKind(
                h.weather_code[wet],
                h.rain[wet],
                h.snowfall[wet],
            );
            tips.push([
                precipIcon(p.tone),
                p.word +
                    " с " +
                    this.hhmm(h.time[wet]) +
                    " · " +
                    (h.precipitation_probability[wet] || 0) +
                    "%",
            ]);
        }
        if (
            c.temperature_2m > -3 &&
            c.temperature_2m < 3 &&
            (d.precipitation_sum[0] || 0) > 0.3
        )
            tips.push(["ice", "Возможен гололёд"]);
        if (
            (this.windNum(c.wind_gusts_10m) || 0) >=
            (this.units.wind === "ms" ? 12 : 43)
        )
            tips.push(["gust", "Порывы до " + this.wind(c.wind_gusts_10m)]);
        const diff = Math.round(c.temperature_2m - c.apparent_temperature);
        if (diff >= 4) tips.push(["thermo", "Ветер холодит на " + diff + "°"]);
        if ((c.uv_index || 0) >= 5)
            tips.push([
                "solar",
                "УФ " +
                    this.num(c.uv_index, 1) +
                    " — " +
                    this.uvLabel(c.uv_index),
            ]);
        if (
            (c.visibility === null || c.visibility === undefined
                ? 99999
                : c.visibility) < 2000
        )
            tips.push(["eye", "Видимость " + this.visibility(c.visibility)]);
        if (!tips.length) tips.push(["check", "12 часов без осадков"]);
        $("advice").innerHTML = tips
            .slice(0, 2)
            .map(function (t) {
                return '<span class="tip">' + Icons.ui(t[0]) + t[1] + "</span>";
            })
            .join("");
    },

    renderTiles(data) {
        const c = data.current,
            d = data.daily;
        const p = precipKind(
            c.weather_code,
            c.precipitation,
            d.snowfall_sum[0],
        );
        const arrow =
            '<svg class="arrow" style="transform:rotate(' +
            ((c.wind_direction_10m || 0) + 180) +
            'deg)" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 L18 20 L12 16 L6 20 Z"/></svg>';
        const tiles = [
            {
                ico: "thermo",
                label: "Воздух сейчас",
                value: this.tempFull(c.temperature_2m),
                sub: "ощущается " + this.temp(c.apparent_temperature),
            },
            {
                ico: "wind",
                label: "Ветер · порывы",
                value: this.wind(c.wind_gusts_10m),
                sub:
                    arrow +
                    this.dir(c.wind_direction_10m) +
                    " · ровно " +
                    this.wind(c.wind_speed_10m),
            },
            {
                ico: precipIcon(p.tone),
                label: "Осадки сегодня",
                value: p.word,
                sub:
                    "за сутки " +
                    this.num(d.precipitation_sum[0], 1) +
                    " мм · до " +
                    (d.precipitation_probability_max[0] || 0) +
                    "%",
            },
            {
                ico: "eye",
                label: "Видимость",
                value: this.visibility(c.visibility),
                sub:
                    this.visLabel(c.visibility) +
                    " · УФ " +
                    this.num(c.uv_index, 1),
            },
        ];
        $("tiles").innerHTML = tiles
            .map(function (t) {
                return (
                    '<div class="tile"><span class="tile-ico">' +
                    Icons.ui(t.ico) +
                    '</span><span class="tile-body">' +
                    '<span class="tile-label">' +
                    t.label +
                    '</span><span class="tile-value">' +
                    t.value +
                    '</span><span class="tile-sub">' +
                    t.sub +
                    "</span></span></div>"
                );
            })
            .join("");
    },

    mini(ico, label, value) {
        return (
            '<div class="mini-card"><span class="mini-ico">' +
            Icons.ui(ico) +
            "</span><span>" +
            '<span class="mini-label">' +
            label +
            '</span><span class="mini-value">' +
            value +
            "</span></span></div>"
        );
    },

    renderAir(data) {
        const c = data.current,
            h = data.hourly,
            i = this.nowIndex(data);
        const prev = h.pressure_msl[Math.max(0, i - 3)];
        const delta = (c.pressure_msl - prev) * 0.750062;
        const trend =
            Math.abs(delta) < 0.5
                ? "стабильно"
                : (delta > 0 ? "↑ +" : "↓ ") + delta.toFixed(1) + " мм";
        $("air-grid").innerHTML =
            this.mini("humidity", "Влажность", c.relative_humidity_2m + "%") +
            this.mini("drop", "Точка росы", this.tempFull(c.dew_point_2m)) +
            this.mini("pressure", "Давление", this.mm(c.pressure_msl) + " мм") +
            this.mini("compass", "За 3 часа", trend);
    },

    renderSun(data) {
        const c = data.current,
            d = data.daily;
        const sunriseIso = d.sunrise && d.sunrise[0];
        const sunsetIso = d.sunset && d.sunset[0];
        const daySec = d.daylight_duration ? d.daylight_duration[0] : null;
        const hasSunTimes = Boolean(
            sunriseIso && sunsetIso && sunriseIso !== sunsetIso,
        );

        let pos = 0;
        let polarMode = "normal";
        let note = "";

        if (!hasSunTimes || daySec === 0) {
            const isPolarDay =
                Number(c.is_day) === 1 || (c.uv_index || 0) > 0.5;
            polarMode = isPolarDay ? "day" : "night";
            pos = isPolarDay ? 1 : 0;

            const nextRiseIso = (d.sunrise || []).find(function (iso, idx) {
                return idx > 0 && Boolean(iso);
            });
            if (polarMode === "night") {
                note = nextRiseIso
                    ? "Полярная ночь · ближайший восход " +
                      this.dateShort(nextRiseIso.slice(0, 10)) +
                      " в " +
                      this.hhmm(nextRiseIso)
                    : "Полярная ночь · солнце не поднимается над горизонтом";
            } else {
                note = "Полярный день · солнце не заходит за горизонт";
            }
        } else {
            const now = this.localMs(c.time),
                rise = this.localMs(sunriseIso),
                set = this.localMs(sunsetIso);
            pos = Math.max(0, Math.min(1, (now - rise) / (set - rise)));

            if (now < rise) {
                note = "До восхода осталось " + this.humanDuration(rise - now);
            } else if (now >= rise && now < set) {
                note = "До заката осталось " + this.humanDuration(set - now);
            } else {
                const nextRiseIso = (d.sunrise || []).find(function (iso, idx) {
                    return idx > 0 && Boolean(iso);
                });
                if (nextRiseIso) {
                    const nextRise = this.localMs(nextRiseIso);
                    note =
                        "Солнце село в " +
                        this.hhmm(sunsetIso) +
                        ". До восхода (" +
                        this.hhmm(nextRiseIso) +
                        ") осталось " +
                        this.humanDuration(Math.max(0, nextRise - now));
                } else {
                    note = "Солнце село в " + this.hhmm(sunsetIso);
                }
            }
        }

        $("sun-grid").innerHTML =
            this.mini(
                "sunrise",
                "Восход",
                polarMode === "night" ? "Полярная ночь" : this.hhmm(sunriseIso),
            ) +
            this.mini(
                "sunset",
                "Закат",
                polarMode === "night" ? "Полярная ночь" : this.hhmm(sunsetIso),
            ) +
            this.mini(
                "clock",
                "Световой день",
                daySec === 0 ? "0 ч 0 мин" : this.duration(daySec),
            ) +
            this.mini(
                "cloud",
                "Облачность",
                c.cloud_cover === null || c.cloud_cover === undefined
                    ? "—"
                    : c.cloud_cover + "%",
            );

        const track = $("sun-track");
        track.dataset.polar = polarMode;
        track.style.setProperty("--pos", (pos * 100).toFixed(1) + "%");
        if ($("sun-hint")) {
            $("sun-hint").textContent =
                polarMode === "night"
                    ? "полярная ночь"
                    : polarMode === "day"
                      ? "полярный день"
                      : this.hhmm(sunriseIso) + " → " + this.hhmm(sunsetIso);
        }
        $("sun-note").textContent = note;
    },

    renderHours(data, step) {
        const h = data.hourly,
            c = data.current,
            d = data.daily;
        const start = this.nowIndex(data);
        const nowDate = c.time ? this.dateShort(c.time.slice(0, 10)) : "";
        const nowSnow =
            c.precipitation > 0 && d && d.snowfall_sum
                ? d.snowfall_sum[0] || 0
                : 0;
        const cp = this.cleanPrecip(
            c.weather_code,
            c.precipitation,
            nowSnow,
            c.precipitation,
            h.precipitation_probability
                ? h.precipitation_probability[start] || 0
                : 0,
            c.temperature_2m,
        );

        let html =
            '<div class="hour now">' +
            '<span class="hour-date">' +
            this.esc(nowDate) +
            "</span>" +
            '<span class="hour-time">Сейчас</span>' +
            '<span class="hour-icon">' +
            Icons.weather(c.weather_code, c.is_day) +
            '</span><span class="hour-temp">' +
            this.temp(c.temperature_2m) +
            '</span><span class="hour-feels">ощущ. ' +
            this.temp(c.apparent_temperature) +
            '</span><span class="hour-prec">' +
            (cp.show ? Icons.ui(precipIcon(cp.tone)) + cp.word : "") +
            '</span><span class="hour-wind">' +
            Icons.ui("wind") +
            this.windArrow(c.wind_direction_10m, "hour-arrow") +
            this.dir(c.wind_direction_10m) +
            " " +
            this.wind(c.wind_speed_10m) +
            " · пор. " +
            this.wind(c.wind_gusts_10m) +
            "</span></div>";

        let count = 0;
        for (let i = start + 1; i < h.time.length && count < 24; i++) {
            if (Number(h.time[i].slice(11, 13)) % step !== 0) continue;
            count++;
            const prob = h.precipitation_probability[i] || 0;
            const p = this.cleanPrecip(
                h.weather_code[i],
                h.rain[i],
                h.snowfall[i],
                h.precipitation[i],
                prob,
                h.temperature_2m[i],
            );
            html +=
                '<div class="hour">' +
                '<span class="hour-date">' +
                this.esc(this.dateShort(h.time[i].slice(0, 10))) +
                "</span>" +
                '<span class="hour-time">' +
                this.hhmm(h.time[i]) +
                '</span><span class="hour-icon">' +
                Icons.weather(h.weather_code[i], h.is_day[i]) +
                '</span><span class="hour-temp">' +
                this.temp(h.temperature_2m[i]) +
                '</span><span class="hour-feels">ощущ. ' +
                this.temp(h.apparent_temperature[i]) +
                '</span><span class="hour-prec">' +
                (p.show
                    ? Icons.ui(precipIcon(p.tone)) +
                      p.word +
                      (prob >= 20 ? " " + prob + "%" : "")
                    : "") +
                '</span><span class="hour-wind">' +
                Icons.ui("wind") +
                this.windArrow(h.wind_direction_10m[i], "hour-arrow") +
                this.dir(h.wind_direction_10m[i]) +
                " " +
                this.wind(h.wind_speed_10m[i]) +
                " · пор. " +
                this.wind(h.wind_gusts_10m[i]) +
                "</span></div>";
        }
        $("hours-strip").innerHTML = html;
    },

    chartHtml(key, state) {
        const data = state.data,
            h = data.hourly;
        const series = (state && state.series) || { temp: true, wind: true };
        const showTemp = series.temp !== false;
        const showWind = series.wind !== false;
        const idxs =
            key === "today"
                ? this.forwardWindow(data, state.span)
                : this.dayWindow(data, Number(key), state.span);
        const host = document.querySelector('[data-chart-host="' + key + '"]');
        const w = this.widthOf(host, 320);
        const startsNow = idxs.length > 1 && idxs[0] === this.nowIndex(data);
        const opt = { width: w, step: state.step, startsWithNow: startsNow };
        let html = "";
        if (showTemp || (!showTemp && !showWind)) {
            html +=
                '<div class="chart-block"><div class="chart-head"><span class="chart-name">' +
                Icons.ui("chart-temp") +
                "Температура, °" +
                this.units.temp +
                "</span>" +
                '<span class="chart-key"><i class="key-line"></i>воздух<i class="key-dash"></i>ощущ.</span></div>' +
                '<div class="chart-scroll">' +
                Charts.temperature(idxs, h, opt) +
                "</div></div>";
        }
        if (showWind) {
            html +=
                '<div class="chart-block"><div class="chart-head"><span class="chart-name">' +
                Icons.ui("chart-wind") +
                "Ветер, " +
                this.windUnit() +
                "</span>" +
                '<span class="chart-key"><i class="key-bar"></i>порывы<i class="key-dash"></i>ветер</span></div>' +
                '<div class="chart-scroll">' +
                Charts.wind(idxs, h, opt) +
                "</div></div>";
        }
        return html;
    },

    renderDays(data, state) {
        const d = data.daily,
            h = data.hourly,
            self = this;
        const days = Math.min(7, d.time.length);
        const stats = [];
        for (let i = 0; i < days; i++) {
            const win = this.dayHours(data, i, state.span);
            const air = this.extremes(win, h, "temperature_2m") || {
                min: d.temperature_2m_min[i],
                max: d.temperature_2m_max[i],
            };
            const feels = this.extremes(win, h, "apparent_temperature") || {
                min: d.apparent_temperature_min[i],
                max: d.apparent_temperature_max[i],
            };
            stats.push({ air: air, feels: feels });
        }
        let weekMin = Infinity,
            weekMax = -Infinity;
        stats.forEach(function (s) {
            weekMin = Math.min(weekMin, s.air.min);
            weekMax = Math.max(weekMax, s.air.max);
        });
        const span = weekMax - weekMin || 1;

        let html = "";
        for (let idx = 0; idx < days; idx++) {
            const date = d.time[idx];
            const win = this.dayHours(data, idx, state.span);
            const chartWin = this.dayWindow(data, idx, state.span);
            const rowsIdx = this.stepIndexes(win, h, state.step);
            const tmin = stats[idx].air.min,
                tmax = stats[idx].air.max;
            const width = Math.max(8, ((tmax - tmin) / span) * 100);
            const left = Math.min(((tmin - weekMin) / span) * 100, 100 - width);
            const prob = d.precipitation_probability_max[idx] || 0;
            const p = precipKind(
                d.weather_code[idx],
                d.rain_sum[idx],
                d.snowfall_sum[idx],
            );
            const open = state.openDays.has(idx);
            const chartsOpen = state.openDiscs.has("charts-" + idx);
            const startsNow =
                chartWin.length > 1 && chartWin[0] === this.nowIndex(data);

            const rows = rowsIdx
                .map(function (i, k) {
                    const hp = precipKind(
                        h.weather_code[i],
                        h.rain[i],
                        h.snowfall[i],
                    );
                    const prec = h.precipitation[i] || 0;
                    const pr = h.precipitation_probability[i] || 0;
                    const wet = prec > 0 || pr >= 20;
                    const isNow = i === self.nowIndex(data);
                    return (
                        '<div class="hrow' +
                        (isNow ? " is-now" : "") +
                        '" style="--i:' +
                        k +
                        '">' +
                        '<span class="c-time">' +
                        self.hhmm(h.time[i]) +
                        "</span>" +
                        '<span class="c-icon">' +
                        Icons.weather(h.weather_code[i], h.is_day[i]) +
                        "</span>" +
                        '<span class="c-desc">' +
                        (WEATHER_TEXT[h.weather_code[i]] || "—") +
                        "</span>" +
                        '<span class="c-air">' +
                        self.temp(h.temperature_2m[i]) +
                        "</span>" +
                        '<span class="c-feels">' +
                        self.temp(h.apparent_temperature[i]) +
                        "</span>" +
                        '<span class="c-gust">' +
                        Icons.ui("wind") +
                        self.wind(h.wind_gusts_10m[i]) +
                        "</span>" +
                        '<span class="c-wind">' +
                        self.wind(h.wind_speed_10m[i]) +
                        "</span>" +
                        '<span class="c-prec">' +
                        (wet
                            ? Icons.ui(precipIcon(hp.tone)) +
                              "<span>" +
                              pr +
                              "%</span>"
                            : "—") +
                        "</span>" +
                        '<span class="c-mm">' +
                        (prec > 0 ? prec.toFixed(1) + " мм" : "—") +
                        "</span>" +
                        '<span class="c-pop">' +
                        pr +
                        "%</span>" +
                        '<span class="c-hum">' +
                        (h.relative_humidity_2m[i] || 0) +
                        "%</span>" +
                        '<span class="c-pres">' +
                        self.mm(h.pressure_msl[i]) +
                        " мм</span>" +
                        "</div>"
                    );
                })
                .join("");

            const chips = [
                [
                    "thermo",
                    "ощущ. " +
                        self.temp(stats[idx].feels.min) +
                        "…" +
                        self.temp(stats[idx].feels.max),
                ],
                ["sunrise", self.hhmm(d.sunrise[idx])],
                ["sunset", self.hhmm(d.sunset[idx])],
                ["solar", "УФ " + self.num(d.uv_index_max[idx], 1)],
                ["gust", self.wind(d.wind_gusts_10m_max[idx])],
                ["compass", self.dir(d.wind_direction_10m_dominant[idx])],
                [
                    precipIcon(p.tone),
                    self.num(d.precipitation_sum[idx], 1) + " мм",
                ],
            ]
                .map(function (c2) {
                    return (
                        '<span class="mini">' +
                        Icons.ui(c2[0]) +
                        "<b>" +
                        c2[1] +
                        "</b></span>"
                    );
                })
                .join("");

            html +=
                '<article class="day' +
                (open ? " open" : "") +
                '" data-day="' +
                idx +
                '">' +
                '<button class="day-head" type="button" aria-expanded="' +
                open +
                '" aria-controls="day-body-' +
                idx +
                '">' +
                '<span class="day-icon">' +
                Icons.weather(d.weather_code[idx], 1) +
                "</span>" +
                '<span class="day-main">' +
                '<span class="day-name">' +
                self.dayName(date, idx) +
                "<small>" +
                self.dateShort(date) +
                "</small></span>" +
                '<span class="day-sub"><span class="day-cond">' +
                (WEATHER_TEXT[d.weather_code[idx]] || "—") +
                "</span>" +
                '<span class="day-prec">' +
                Icons.ui(precipIcon(p.tone)) +
                p.word +
                (prob > 0 ? " · " + prob + "%" : "") +
                "</span></span>" +
                "</span>" +
                '<span class="day-temps"><i class="tmin">' +
                self.temp(tmin) +
                "</i>" +
                '<i class="day-bar"><i class="fill" style="left:' +
                left.toFixed(1) +
                "%;width:" +
                width.toFixed(1) +
                '%"></i></i>' +
                '<i class="tmax">' +
                self.temp(tmax) +
                "</i></span>" +
                '<span class="chevron">' +
                Icons.ui("chevron") +
                "</span>" +
                "</button>" +
                '<div class="day-body" id="day-body-' +
                idx +
                '"><div class="day-inner">' +
                '<div class="disc disc-sm' +
                (chartsOpen ? " open" : "") +
                '" data-disc="charts-' +
                idx +
                '">' +
                '<button class="disc-head" type="button" aria-expanded="' +
                chartsOpen +
                '" aria-controls="panel-charts-' +
                idx +
                '">' +
                '<span class="disc-ico">' +
                Icons.ui("chart-temp") +
                "</span>" +
                '<span class="disc-title">Графики дня</span>' +
                '<span class="disc-hint">' +
                (startsNow
                    ? "далее " + self.spanLabel(state.span)
                    : chartWin.length + " ч") +
                "</span>" +
                '<span class="chevron">' +
                Icons.ui("chevron") +
                "</span>" +
                "</button>" +
                '<div class="disc-body" id="panel-charts-' +
                idx +
                '"><div class="disc-inner"><div class="disc-pad">' +
                '<div class="chart-host" data-chart-host="' +
                idx +
                '"></div>' +
                "</div></div></div>" +
                "</div>" +
                '<div class="table-wrap"><div class="htable">' +
                '<div class="hrow hhead">' +
                '<span class="c-time">Время</span>' +
                '<span class="c-icon"></span>' +
                '<span class="c-desc">Явления</span>' +
                '<span class="c-air">' +
                Icons.ui("thermo") +
                "</span>" +
                '<span class="c-feels">' +
                Icons.ui("feels") +
                "</span>" +
                '<span class="c-gust">' +
                Icons.ui("wind") +
                "</span>" +
                '<span class="c-wind">Ветер</span>' +
                '<span class="c-prec">' +
                Icons.ui("drop") +
                "</span>" +
                '<span class="c-mm">Мм</span>' +
                '<span class="c-pop">Вероятн.</span>' +
                '<span class="c-hum">Влажн.</span>' +
                '<span class="c-pres">Давл.</span>' +
                "</div>" +
                rows +
                "</div></div>" +
                '<div class="panel-foot"><div class="mini-row">' +
                chips +
                "</div>" +
                "</div>" +
                "</div></div></article>";
        }
        $("days-list").innerHTML = html;
    },

    renderFavorites(state) {
        const box = $("favorites");
        box.innerHTML = state.favorites
            .map(function (p, i) {
                return (
                    '<span class="chip"><button type="button" class="chip-name" data-fav="' +
                    i +
                    '">' +
                    UI.esc(p.name) +
                    '</button><button type="button" class="chip-x" data-remove="' +
                    i +
                    '" title="Убрать">×</button></span>'
                );
            })
            .join("");
        box.hidden = state.favorites.length === 0;
    },

    setPlaceholder(text) {
        $("hours-strip").innerHTML = '<p class="chart-empty">' + text + "</p>";
        $("days-list").innerHTML = '<p class="chart-empty">' + text + "</p>";
    },

    setLoading(on) {
        $("load-bar").hidden = !on;
    },

    toast(text) {
        const t = $("toast");
        t.textContent = text;
        t.classList.add("show");
        clearTimeout(this._toastTimer);
        this._toastTimer = setTimeout(function () {
            t.classList.remove("show");
        }, 3200);
    },
};
