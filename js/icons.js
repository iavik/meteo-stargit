/* Анимированные иконки: погода 64×64, интерфейс 24×24 */

const Icons = {
    ui(name) {
        return (
            '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' +
            this.shape(name) +
            "</svg>"
        );
    },
    weather(code, isDay) {
        return (
            '<svg class="wicon" viewBox="0 0 64 64" aria-hidden="true">' +
            this.scene(code, isDay) +
            "</svg>"
        );
    },

    shape(name) {
        if (name === "search")
            return '<circle class="i-breathe" cx="10.5" cy="10.5" r="6.6" fill="none" stroke="url(#paint-wind)" stroke-width="2.1"/><line x1="15.4" y1="15.4" x2="21" y2="21" stroke="url(#paint-wind)" stroke-width="2.4" stroke-linecap="round"/>';
        if (name === "pin")
            return '<g class="i-bob"><path d="M12 22 C12 22 5 13.6 5 9.2 a7 7 0 0 1 14 0 C19 13.6 12 22 12 22 Z" fill="url(#paint-drop)"/><circle cx="12" cy="9.2" r="2.5" fill="#fff"/></g>';
        if (name === "sun")
            return '<g class="i-spin-slow" style="transform-origin:12px 12px" stroke="url(#paint-solar)" stroke-width="1.9" stroke-linecap="round"><line x1="12" y1="1.6" x2="12" y2="4"/><line x1="12" y1="20" x2="12" y2="22.4"/><line x1="1.6" y1="12" x2="4" y2="12"/><line x1="20" y1="12" x2="22.4" y2="12"/><line x1="4.6" y1="4.6" x2="6.4" y2="6.4"/><line x1="17.6" y1="17.6" x2="19.4" y2="19.4"/><line x1="4.6" y1="19.4" x2="6.4" y2="17.6"/><line x1="17.6" y1="6.4" x2="19.4" y2="4.6"/></g><circle cx="12" cy="12" r="5" fill="url(#paint-solar)"/>';
        if (name === "moon")
            return '<path d="M20 14.6 A9 9 0 1 1 9.4 4 A7.4 7.4 0 0 0 20 14.6 Z" fill="url(#paint-night)"/><circle class="i-twinkle" cx="18.4" cy="5" r="1.2" fill="#C08A2A"/>';
        if (name === "auto")
            return '<circle cx="12" cy="12" r="8.4" fill="none" stroke="url(#paint-wind)" stroke-width="1.9"/><path class="i-tilt" d="M12 3.6 a8.4 8.4 0 0 1 0 16.8 Z" fill="url(#paint-night)"/>';
        if (name === "refresh")
            return '<path d="M20 12 a8 8 0 1 1 -2.34 -5.66" fill="none" stroke="url(#paint-wind)" stroke-width="2.2" stroke-linecap="round"/><polyline points="20,4 20.2,8.4 15.8,8.2" fill="none" stroke="url(#paint-wind)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
        if (name === "reset")
            return '<g class="i-swing" style="transform-origin:12px 12px"><path d="M4 12 a8 8 0 1 0 2.7 -6" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><polyline points="4.4,2.6 3.8,7 8.2,7.2" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></g>';
        if (name === "star")
            return '<path class="i-twinkle" d="M12 2.6 L14.6 8.9 L21.4 9.4 L16.2 13.8 L17.8 20.4 L12 16.8 L6.2 20.4 L7.8 13.8 L2.6 9.4 L9.4 8.9 Z" fill="url(#paint-solar)"/>';
        if (name === "star-line")
            return '<path class="i-breathe" d="M12 2.6 L14.6 8.9 L21.4 9.4 L16.2 13.8 L17.8 20.4 L12 16.8 L6.2 20.4 L7.8 13.8 L2.6 9.4 L9.4 8.9 Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>';
        if (name === "link")
            return '<g class="i-swing" style="transform-origin:12px 12px" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14 a4.6 4.6 0 0 1 0 -6.5 l2.6 -2.6 a4.6 4.6 0 0 1 6.5 6.5 l-1.3 1.3"/><path d="M14 10 a4.6 4.6 0 0 1 0 6.5 l-2.6 2.6 a4.6 4.6 0 0 1 -6.5 -6.5 l1.3 -1.3"/></g>';
        if (name === "chevron")
            return '<polyline points="6,9.5 12,15.5 18,9.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
        if (name === "left")
            return '<polyline class="i-bob" points="14.5,5 8,12 14.5,19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
        if (name === "right")
            return '<polyline class="i-bob" points="9.5,5 16,12 9.5,19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
        if (name === "up")
            return '<g class="i-bob"><line x1="12" y1="20" x2="12" y2="6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><polyline points="6.5,11 12,5.5 17.5,11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>';
        if (name === "wind")
            return '<g fill="none" stroke="url(#paint-wind)" stroke-width="2.1" stroke-linecap="round"><path class="i-flow" d="M2 8 h11 a3 3 0 1 0 -3 -3"/><path class="i-flow" style="animation-delay:.6s" d="M2 13 h14.5 a3 3 0 1 1 -3 3"/><path class="i-flow" style="animation-delay:1.2s" d="M2 18 h8.5"/></g>';
        if (name === "gust")
            return '<g class="i-spin-slow" style="transform-origin:12px 12px" fill="none" stroke="url(#paint-gauge)" stroke-width="2.1" stroke-linecap="round"><path d="M12 3 a9 9 0 1 1 -8.6 6.3"/><path d="M12 7.4 a4.6 4.6 0 1 0 4.4 3.2"/></g>';
        if (name === "humidity")
            return '<path d="M12 2.4 C12 2.4 4.4 11 4.4 15.2 a7.6 7.6 0 0 0 15.2 0 C19.6 11 12 2.4 12 2.4 Z" fill="url(#paint-hum)"/><ellipse class="i-wave" cx="9.4" cy="14.4" rx="2.1" ry="2.9" fill="#fff" opacity=".4"/>';
        if (name === "pressure")
            return '<circle cx="12" cy="12" r="9" fill="none" stroke="url(#paint-gauge)" stroke-width="2.1"/><g class="i-needle" style="transform-origin:12px 12px"><line x1="12" y1="12" x2="16.6" y2="7.4" stroke="url(#paint-gauge)" stroke-width="2.4" stroke-linecap="round"/></g><circle cx="12" cy="12" r="1.8" fill="url(#paint-gauge)"/>';
        if (name === "eye")
            return '<path d="M2 12 C5 6.4 9 4.4 12 4.4 s7 2 10 7.6 c-3 5.6 -7 7.6 -10 7.6 s-7 -2 -10 -7.6 Z" fill="none" stroke="url(#paint-vision)" stroke-width="1.9"/><circle class="i-blink" cx="12" cy="12" r="3.2" fill="url(#paint-vision)"/>';
        if (name === "solar")
            return '<g class="i-spin-slow" style="transform-origin:12px 12px" stroke="url(#paint-solar)" stroke-width="1.9" stroke-linecap="round"><line x1="12" y1="1.8" x2="12" y2="4.2"/><line x1="12" y1="19.8" x2="12" y2="22.2"/><line x1="1.8" y1="12" x2="4.2" y2="12"/><line x1="19.8" y1="12" x2="22.2" y2="12"/></g><circle class="i-breathe" cx="12" cy="12" r="4.8" fill="url(#paint-solar)"/>';
        if (name === "thermo")
            return '<path d="M10 4.6 a2.5 2.5 0 0 1 5 0 v9.2 a4.6 4.6 0 1 1 -5 0 Z" fill="none" stroke="url(#paint-thermo)" stroke-width="1.9"/><rect class="i-rise" x="11.2" y="8" width="2.6" height="8.4" rx="1.3" fill="url(#paint-thermo)"/><circle cx="12.5" cy="17.6" r="2.6" fill="url(#paint-thermo)"/>';
        if (name === "cloud")
            return '<g class="i-float" fill="url(#paint-cloud-ui)"><circle cx="9" cy="12" r="4.8"/><circle cx="14.6" cy="10.4" r="5.8"/><rect x="4.4" y="12.4" width="14.4" height="6.2" rx="3.1"/></g>';
        if (name === "sunrise")
            return '<line x1="2.6" y1="19.4" x2="21.4" y2="19.4" stroke="url(#paint-solar)" stroke-width="2.1" stroke-linecap="round"/><path class="i-rise-sun" d="M6.4 16.6 a5.6 5.6 0 0 1 11.2 0 Z" fill="url(#paint-solar)"/><g class="i-bob" stroke="url(#paint-solar)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none"><line x1="12" y1="8.4" x2="12" y2="2.8"/><polyline points="9.6,5.2 12,2.8 14.4,5.2"/></g>';
        if (name === "sunset")
            return '<line x1="2.6" y1="19.4" x2="21.4" y2="19.4" stroke="url(#paint-gauge)" stroke-width="2.1" stroke-linecap="round"/><path class="i-rise-sun" d="M6.4 16.6 a5.6 5.6 0 0 1 11.2 0 Z" fill="url(#paint-gauge)"/><g class="i-bob" stroke="url(#paint-gauge)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none"><line x1="12" y1="2.8" x2="12" y2="8.4"/><polyline points="9.6,6 12,8.4 14.4,6"/></g>';
        if (name === "drop")
            return '<path class="i-breathe" d="M12 2.6 C12 2.6 5 11 5 15 a7 7 0 0 0 14 0 C19 11 12 2.6 12 2.6 Z" fill="url(#paint-drop)"/><ellipse class="i-wave" cx="9.6" cy="14.2" rx="1.9" ry="2.7" fill="#fff" opacity=".4"/>';
        if (name === "snow")
            return '<g class="i-spin-slow" style="transform-origin:12px 12px" stroke="url(#paint-hum)" stroke-width="2" stroke-linecap="round"><line x1="12" y1="2.4" x2="12" y2="21.6"/><line x1="3.7" y1="7.2" x2="20.3" y2="16.8"/><line x1="3.7" y1="16.8" x2="20.3" y2="7.2"/></g>';
        if (name === "ice")
            return '<g class="i-twinkle" stroke="url(#paint-hum)" stroke-width="1.9" stroke-linecap="round" fill="none"><path d="M12 2.6 L18.5 12 L12 21.4 L5.5 12 Z"/><line x1="12" y1="2.6" x2="12" y2="21.4"/></g>';
        if (name === "bolt")
            return '<path class="i-bolt" d="M13.6 2.4 L5.6 13.4 L11 13.4 L9.4 21.6 L18.4 10.2 L12.8 10.2 Z" fill="url(#paint-solar)"/>';
        if (name === "compass")
            return '<circle cx="12" cy="12" r="9" fill="none" stroke="url(#paint-wind)" stroke-width="1.9"/><g class="i-needle" style="transform-origin:12px 12px"><path d="M12 5.4 L14.7 12 L12 18.6 L9.3 12 Z" fill="url(#paint-gauge)"/></g>';
        if (name === "clock")
            return '<circle cx="12" cy="12" r="9" fill="none" stroke="url(#paint-wind)" stroke-width="1.9"/><g class="i-spin-slow" style="transform-origin:12px 12px"><line x1="12" y1="12" x2="12" y2="6.6" stroke="url(#paint-wind)" stroke-width="2.1" stroke-linecap="round"/></g><line x1="12" y1="12" x2="16" y2="14" stroke="url(#paint-wind)" stroke-width="2.1" stroke-linecap="round"/>';
        if (name === "check")
            return '<polyline class="i-draw" points="4,12.6 9.6,18.2 20,6.2" fill="none" stroke="url(#paint-vision)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>';
        if (name === "feels")
            return '<path d="M10 4.6 a2.5 2.5 0 0 1 5 0 v9.2 a4.6 4.6 0 1 1 -5 0 Z" fill="none" stroke="url(#paint-thermo)" stroke-width="1.9"/><rect class="i-rise" x="11.2" y="8" width="2.6" height="8.4" rx="1.3" fill="url(#paint-thermo)"/><circle cx="12.5" cy="17.6" r="2.6" fill="url(#paint-thermo)"/><path class="i-wave" d="M2 16 Q4 14 6 16 T10 16" fill="none" stroke="url(#paint-wind)" stroke-width="1.5" stroke-linecap="round"/>';
        if (name === "chart-temp")
            return '<polyline class="i-flow" points="2.6,17 8,10.4 13,13.6 21.4,5" fill="none" stroke="url(#paint-thermo)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
        if (name === "chart-wind")
            return '<g class="i-breathe" fill="url(#paint-wind)"><rect x="3" y="12" width="3.6" height="8" rx="1.8"/><rect x="10.2" y="7" width="3.6" height="13" rx="1.8"/><rect x="17.4" y="14" width="3.6" height="6" rx="1.8"/></g>';
        if (name === "mail")
            return '<rect x="2.5" y="5" width="19" height="14" rx="3.2" fill="none" stroke="url(#paint-wind)" stroke-width="1.9"/><polyline class="i-bob" points="3.8,7.2 12,13 20.2,7.2" fill="none" stroke="url(#paint-wind)" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>';
        if (name === "card")
            return '<rect x="2" y="5" width="20" height="14" rx="3.2" fill="none" stroke="currentColor" stroke-width="1.9"/><line x1="2" y1="9.6" x2="22" y2="9.6" stroke="currentColor" stroke-width="1.9"/><rect class="i-breathe" x="5" y="13" width="6.5" height="2.6" rx="1.3" fill="currentColor"/>';
        if (name === "copy")
            return '<rect x="9" y="9" width="11.5" height="11.5" rx="2.8" fill="none" stroke="currentColor" stroke-width="1.9"/><path class="i-bob" d="M15.4 6.4 V5.6 A2.6 2.6 0 0 0 12.8 3 H5.6 A2.6 2.6 0 0 0 3 5.6 v7.2 A2.6 2.6 0 0 0 5.6 15.4 h0.8" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>';
        if (name === "heart")
            return '<path class="i-breathe" d="M12 20.4 C12 20.4 3.4 14.6 3.4 9.1 A4.5 4.5 0 0 1 12 6.7 A4.5 4.5 0 0 1 20.6 9.1 C20.6 14.6 12 20.4 12 20.4 Z" fill="url(#paint-gauge)"/>';
        return '<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.9"/>';
    },

    sun(cx, cy, r) {
        let rays = "";
        for (let i = 0; i < 8; i++) {
            const a = (Math.PI / 4) * i;
            const x1 = cx + Math.cos(a) * (r + 4),
                y1 = cy + Math.sin(a) * (r + 4);
            const x2 = cx + Math.cos(a) * (r + 9),
                y2 = cy + Math.sin(a) * (r + 9);
            rays +=
                '<line x1="' +
                x1.toFixed(1) +
                '" y1="' +
                y1.toFixed(1) +
                '" x2="' +
                x2.toFixed(1) +
                '" y2="' +
                y2.toFixed(1) +
                '"/>';
        }
        return (
            '<g class="i-spin" style="transform-origin:' +
            cx +
            "px " +
            cy +
            'px" stroke="url(#paint-sun)" stroke-width="3.6" stroke-linecap="round">' +
            rays +
            "</g>" +
            '<circle cx="' +
            cx +
            '" cy="' +
            cy +
            '" r="' +
            r +
            '" fill="url(#paint-sun)"/>' +
            '<circle cx="' +
            (cx - r * 0.3).toFixed(1) +
            '" cy="' +
            (cy - r * 0.34).toFixed(1) +
            '" r="' +
            (r * 0.38).toFixed(1) +
            '" fill="#fff" opacity=".3"/>'
        );
    },

    moon(cx, cy, s) {
        s = s || 1;
        const tx = (cx - 32 * s).toFixed(1),
            ty = (cy - 30 * s).toFixed(1);
        return (
            '<g transform="translate(' +
            tx +
            "," +
            ty +
            ") scale(" +
            s +
            ')">' +
            '<circle cx="32" cy="30" r="16" fill="url(#paint-moon)" mask="url(#mask-moon)"/>' +
            '<circle class="i-twinkle" cx="10" cy="14" r="1.9" fill="#C08A2A"/>' +
            '<circle class="i-twinkle" style="animation-delay:1.1s" cx="18" cy="5" r="1.4" fill="#C08A2A"/>' +
            '<circle class="i-twinkle" style="animation-delay:2.2s" cx="55" cy="12" r="1.6" fill="#C08A2A"/>' +
            "</g>"
        );
    },

    cloud(shiftY, fill, scale, shiftX) {
        shiftY = shiftY || 0;
        shiftX = shiftX || 0;
        scale = scale || 1;
        fill = fill || "url(#paint-cloud)";
        return (
            '<g transform="translate(' +
            shiftX +
            "," +
            shiftY +
            ") scale(" +
            scale +
            ')">' +
            '<g class="i-float" fill="' +
            fill +
            '">' +
            '<circle cx="23" cy="32" r="12"/><circle cx="38" cy="28" r="14"/><circle cx="48" cy="37" r="10"/>' +
            '<rect x="11" y="35" width="38" height="14" rx="7"/>' +
            '<ellipse cx="33" cy="23" rx="9" ry="4.2" fill="#fff" opacity=".3"/>' +
            "</g></g>"
        );
    },

    drops(count, long) {
        let s = "";
        for (let i = 0; i < count; i++) {
            const x = 21 + i * 8;
            s +=
                '<line class="i-drop" style="animation-delay:' +
                (i * 0.3).toFixed(2) +
                's" x1="' +
                x +
                '" y1="44" x2="' +
                (x - 2) +
                '" y2="' +
                (long ? 55 : 50) +
                '" stroke="url(#paint-rain)" stroke-width="3.6" stroke-linecap="round"/>';
        }
        return s;
    },

    flakes(count) {
        let s = "";
        for (let i = 0; i < count; i++) {
            const x = 20 + i * 8,
                y = 48;
            s +=
                '<g class="i-flake" style="transform-origin:' +
                x +
                "px " +
                y +
                "px;animation-delay:" +
                (i * 0.5).toFixed(2) +
                's" stroke="url(#paint-snow)" stroke-width="2.1" stroke-linecap="round">' +
                '<line x1="' +
                x +
                '" y1="' +
                (y - 4) +
                '" x2="' +
                x +
                '" y2="' +
                (y + 4) +
                '"/>' +
                '<line x1="' +
                (x - 3.5) +
                '" y1="' +
                (y - 2) +
                '" x2="' +
                (x + 3.5) +
                '" y2="' +
                (y + 2) +
                '"/>' +
                '<line x1="' +
                (x - 3.5) +
                '" y1="' +
                (y + 2) +
                '" x2="' +
                (x + 3.5) +
                '" y2="' +
                (y - 2) +
                '"/></g>';
        }
        return s;
    },

    hail(count) {
        let s = "";
        for (let i = 0; i < count; i++) {
            const x = 24 + i * 9;
            s +=
                '<circle class="i-flake" style="transform-origin:' +
                x +
                "px 49px;animation-delay:" +
                (i * 0.45).toFixed(2) +
                's" cx="' +
                x +
                '" cy="49" r="2.8" fill="#fff" stroke="url(#paint-rain)" stroke-width="1.5"/>';
        }
        return s;
    },

    bolt() {
        return '<path class="i-bolt" d="M36 36 L24 56 L32 56 L27 64 L44 47 L35 47 Z" fill="url(#paint-bolt)"/>';
    },

    fog() {
        return (
            '<g stroke="url(#paint-cloud-dark)" stroke-width="4.2" stroke-linecap="round">' +
            '<line class="i-fog" x1="14" y1="45" x2="46" y2="45"/>' +
            '<line class="i-fog" style="animation-delay:1s" x1="20" y1="54" x2="52" y2="54"/>' +
            '<line class="i-fog" style="animation-delay:2s" x1="12" y1="61" x2="38" y2="61"/></g>'
        );
    },

    scene(code, isDay) {
        const kind = weatherKind(code);
        const day = Number(isDay) === 1;
        const light = day ? this.sun(23, 20, 11) : this.moon(23, 20, 0.76);
        if (kind === "clear")
            return day ? this.sun(32, 30, 15) : this.moon(32, 30, 1.05);
        if (kind === "few")
            return (
                (day ? this.sun(25, 22, 13) : this.moon(25, 22, 0.9)) +
                this.cloud(15, "url(#paint-cloud)", 0.68, 15)
            );
        if (kind === "partly") return light + this.cloud(5);
        if (kind === "overcast")
            return (
                this.cloud(-3, "url(#paint-cloud-dark)", 0.8, 11) +
                this.cloud(3)
            );
        if (kind === "fog") return this.cloud(-10) + this.fog();
        if (kind === "drizzle") return this.cloud(-7) + this.drops(3, false);
        if (kind === "rain") return this.cloud(-7) + this.drops(3, true);
        if (kind === "heavy-rain")
            return (
                this.cloud(-7, "url(#paint-cloud-dark)") + this.drops(4, true)
            );
        if (kind === "freezing")
            return this.cloud(-7) + this.drops(2, true) + this.hail(2);
        if (kind === "snow") return this.cloud(-7) + this.flakes(3);
        if (kind === "heavy-snow")
            return this.cloud(-7, "url(#paint-cloud-dark)") + this.flakes(4);
        if (kind === "showers")
            return (
                light +
                this.cloud(-2, "url(#paint-cloud)", 0.9, 3) +
                this.drops(3, false)
            );
        if (kind === "thunder")
            return (
                this.cloud(-9, "url(#paint-cloud-dark)") +
                this.bolt() +
                (code === 96 || code === 99 ? this.hail(2) : "")
            );
        return this.cloud(0);
    },
};
