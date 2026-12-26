/* Графики в реальных пикселях, окно начинается с текущего часа.
   Температура: сплошная — воздух, пунктир — по ощущениям. Без всплывающих подсказок. */

const Charts = {
    uid: 0,

    tempColor(v) {
        if (v <= -15) return "#4C5FA8";
        if (v <= -5) return "#2C6FB5";
        if (v <= 0) return "#3E8E9C";
        if (v <= 10) return "#3F7D5C";
        if (v <= 20) return "#B08A2E";
        if (v <= 28) return "#C0662F";
        return "#A83A32";
    },
    gustColor(v) {
        if (v < 3) return "#6FA8B8";
        if (v < 6) return "#3F7D5C";
        if (v < 9) return "#2C6FB5";
        if (v < 12) return "#B08A2E";
        if (v < 16) return "#C0662F";
        if (v < 20) return "#A83A32";
        return "#7A2A24";
    },

    labelEvery(width, step, count) {
        const plot = Math.max(60, width - 48);
        const per = plot / Math.max(1, count - 1);
        const base = Math.max(1, step);
        let every = base,
            guard = 0;
        while (per * every < 44 && every < count && guard < 60) {
            every += base;
            guard++;
        }
        return every;
    },

    smooth(pts) {
        if (pts.length < 2) return "";
        let d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
        for (let i = 0; i < pts.length - 1; i++) {
            const p0 = pts[i - 1] || pts[i],
                p1 = pts[i],
                p2 = pts[i + 1],
                p3 = pts[i + 2] || p2;
            const c1x = p1[0] + (p2[0] - p0[0]) / 6,
                c1y = p1[1] + (p2[1] - p0[1]) / 6;
            const c2x = p2[0] - (p3[0] - p1[0]) / 6,
                c2y = p2[1] - (p3[1] - p1[1]) / 6;
            d +=
                " C" +
                c1x.toFixed(1) +
                " " +
                c1y.toFixed(1) +
                "," +
                c2x.toFixed(1) +
                " " +
                c2y.toFixed(1) +
                "," +
                p2[0].toFixed(1) +
                " " +
                p2[1].toFixed(1);
        }
        return d;
    },

    frame(inner, W, H, marks, label) {
        this.uid++;
        return (
            '<div class="chart-canvas" tabindex="0" role="img" aria-label="' +
            label +
            "\" data-marks='" +
            JSON.stringify(marks) +
            "'>" +
            '<svg class="chart" width="' +
            W +
            '" height="' +
            H +
            '" viewBox="0 0 ' +
            W +
            " " +
            H +
            '">' +
            inner +
            "</svg>" +
            "</div>"
        );
    },

    temperature(idxs, h, opt) {
        const self = this;
        if (!idxs || idxs.length < 2)
            return '<p class="chart-empty">Недостаточно данных для графика</p>';
        const air = idxs.map(function (i) {
            const v = UI.tempNum(h.temperature_2m[i]);
            return v === null ? 0 : v;
        });
        const feels = idxs.map(function (i) {
            const v = UI.tempNum(h.apparent_temperature[i]);
            return v === null ? 0 : v;
        });
        const all = air.concat(feels);
        const minPerPoint = idxs.length > 72 ? 18 : idxs.length > 48 ? 22 : 0;
        const W = Math.max(
            260,
            Math.round(opt.width),
            minPerPoint ? idxs.length * minPerPoint : 0,
        );

        const H = W < 430 ? 156 : 182;
        const L = 34,
            R = 16,
            T = 26,
            B = 24;
        const every = this.labelEvery(W, opt.step, air.length);
        let min = Math.min.apply(null, all),
            max = Math.max.apply(null, all);
        if (min === max) {
            min -= 1;
            max += 1;
        }
        const pad = (max - min) * 0.22;
        min -= pad;
        max += pad;
        const x = function (k) {
            return L + (k * (W - L - R)) / (air.length - 1);
        };
        const y = function (v) {
            return T + (1 - (v - min) / (max - min)) * (H - T - B);
        };
        const ptsAir = air.map(function (v, k) {
            return [x(k), y(v)];
        });
        const ptsFeels = feels.map(function (v, k) {
            return [x(k), y(v)];
        });

        let probPath = "M" + L + " " + (H - B);
        idxs.forEach(function (i, k) {
            const p = h.precipitation_probability[i] || 0;
            probPath +=
                " L" +
                x(k).toFixed(1) +
                " " +
                (H - B - (p / 100) * 30).toFixed(1);
        });
        probPath += " L" + (W - R) + " " + (H - B) + " Z";

        const gid = "line-grad-" + this.uid;

        let stops = "";
        air.forEach(function (v, k) {
            stops +=
                '<stop offset="' +
                (k / (air.length - 1)).toFixed(3) +
                '" stop-color="' +
                self.tempColor(v) +
                '"/>';
        });
        const curveAir = this.smooth(ptsAir);
        const area =
            "M" +
            L +
            " " +
            (H - B) +
            " L" +
            curveAir.slice(1) +
            " L" +
            (W - R) +
            " " +
            (H - B) +
            " Z";

        let inner =
            '<defs><linearGradient id="' +
            gid +
            '" gradientUnits="userSpaceOnUse" x1="' +
            L +
            '" y1="0" x2="' +
            (W - R) +
            '" y2="0">' +
            stops +
            "</linearGradient></defs>";
        inner += '<path d="' + probPath + '" fill="url(#paint-prob)"/>';
        inner +=
            '<line class="chart-grid" x1="' +
            L +
            '" y1="' +
            (H - B) +
            '" x2="' +
            (W - R) +
            '" y2="' +
            (H - B) +
            '"/>';
        if (min < 0 && max > 0) {
            inner +=
                '<line class="chart-zero" x1="' +
                L +
                '" y1="' +
                y(0).toFixed(1) +
                '" x2="' +
                (W - R) +
                '" y2="' +
                y(0).toFixed(1) +
                '"/>' +
                '<text class="chart-axis" x="4" y="' +
                (y(0) + 3.5).toFixed(1) +
                '">0°</text>';
        }
        inner += '<path d="' + area + '" fill="url(#paint-area)"/>';
        inner +=
            '<path class="chart-feels" d="' + this.smooth(ptsFeels) + '"/>';
        inner +=
            '<path d="' +
            curveAir +
            '" fill="none" stroke="url(#' +
            gid +
            ')" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>';

        const marks = [];
        let lastLabel = -1e9;
        idxs.forEach(function (i, k) {
            const hour = Number(h.time[i].slice(11, 13));
            const isNow = k === 0 && opt.startsWithNow;
            const want = isNow || hour % every === 0 || k === idxs.length - 1;
            if (want && (isNow || x(k) - lastLabel >= 36)) {
                lastLabel = x(k);
                inner +=
                    '<circle cx="' +
                    x(k).toFixed(1) +
                    '" cy="' +
                    y(air[k]).toFixed(1) +
                    '" r="' +
                    (isNow ? 4.4 : 3.2) +
                    '" fill="' +
                    self.tempColor(air[k]) +
                    '"' +
                    (isNow ? ' stroke="#fff" stroke-width="1.6"' : "") +
                    "/>" +
                    '<text class="chart-value" x="' +
                    x(k).toFixed(1) +
                    '" y="' +
                    (y(air[k]) - 10).toFixed(1) +
                    '" fill="' +
                    self.tempColor(air[k]) +
                    '">' +
                    UI.temp(h.temperature_2m[i]) +
                    "</text>" +
                    '<text class="' +
                    (isNow ? "chart-hour-now" : "chart-hour") +
                    '" x="' +
                    x(k).toFixed(1) +
                    '" y="' +
                    (H - 8) +
                    '">' +
                    (isNow ? "сейчас" : h.time[i].slice(11, 16)) +
                    "</text>";
            }
            marks.push(Number(((x(k) / W) * 100).toFixed(2)));
        });
        return this.frame(
            inner,
            W,
            H,
            marks,
            "Температура воздуха и по ощущениям вперёд от текущего часа",
        );
    },

    wind(idxs, h, opt) {
        const self = this;
        if (!idxs || idxs.length < 2)
            return '<p class="chart-empty">Недостаточно данных для графика</p>';
        const gusts = idxs.map(function (i) {
            return UI.windNum(h.wind_gusts_10m[i]) || 0;
        });
        const speeds = idxs.map(function (i) {
            return UI.windNum(h.wind_speed_10m[i]) || 0;
        });
        const minPerPoint = idxs.length > 72 ? 18 : idxs.length > 48 ? 22 : 0;
        const W = Math.max(
            260,
            Math.round(opt.width),
            minPerPoint ? idxs.length * minPerPoint : 0,
        );

        const H = W < 430 ? 156 : 182;
        const L = 34,
            R = 16,
            T = 26,
            B = 24;
        const every = this.labelEvery(W, opt.step, gusts.length);
        const max = Math.max(4, Math.ceil(Math.max.apply(null, gusts) * 1.2));
        const x = function (k) {
            return L + (k * (W - L - R)) / (gusts.length - 1);
        };
        const y = function (v) {
            return T + (1 - v / max) * (H - T - B);
        };
        const bw = Math.max(
            4,
            Math.min(14, ((W - L - R) / gusts.length) * 0.56),
        );

        let inner = "";
        [0, max / 2, max].forEach(function (v) {
            inner +=
                '<line class="chart-grid" x1="' +
                L +
                '" y1="' +
                y(v).toFixed(1) +
                '" x2="' +
                (W - R) +
                '" y2="' +
                y(v).toFixed(1) +
                '"/>' +
                '<text class="chart-axis" x="4" y="' +
                (y(v) + 3.5).toFixed(1) +
                '">' +
                Math.round(v) +
                "</text>";
        });
        gusts.forEach(function (v, k) {
            const top = y(v);
            inner +=
                '<rect x="' +
                (x(k) - bw / 2).toFixed(1) +
                '" y="' +
                top.toFixed(1) +
                '" width="' +
                bw.toFixed(1) +
                '" height="' +
                Math.max(1, H - B - top).toFixed(1) +
                '" rx="' +
                Math.min(3, bw / 2).toFixed(1) +
                '" fill="' +
                self.gustColor(v) +
                '" opacity=".85"/>';
        });
        const pts = speeds.map(function (v, k) {
            return [x(k), y(v)];
        });
        inner += '<path class="chart-calm" d="' + this.smooth(pts) + '"/>';

        const marks = [];
        let lastLabel = -1e9;
        idxs.forEach(function (i, k) {
            const hour = Number(h.time[i].slice(11, 13));
            const isNow = k === 0 && opt.startsWithNow;
            const want = isNow || hour % every === 0 || k === idxs.length - 1;
            if (want && (isNow || x(k) - lastLabel >= 36)) {
                lastLabel = x(k);
                const dir = (h.wind_direction_10m[i] || 0) + 180;
                inner +=
                    '<g transform="translate(' +
                    x(k).toFixed(1) +
                    ",12) rotate(" +
                    dir +
                    ')"><path d="M0 -5 L3.8 4 L0 2 L-3.8 4 Z" fill="' +
                    self.gustColor(gusts[k]) +
                    '"/></g>' +
                    '<text class="chart-value" x="' +
                    x(k).toFixed(1) +
                    '" y="' +
                    (y(gusts[k]) - 7).toFixed(1) +
                    '" fill="' +
                    self.gustColor(gusts[k]) +
                    '">' +
                    Math.round(gusts[k]) +
                    "</text>" +
                    '<text class="' +
                    (isNow ? "chart-hour-now" : "chart-hour") +
                    '" x="' +
                    x(k).toFixed(1) +
                    '" y="' +
                    (H - 8) +
                    '">' +
                    (isNow ? "сейчас" : h.time[i].slice(11, 16)) +
                    "</text>";
            }
            marks.push(Number(((x(k) / W) * 100).toFixed(2)));
        });
        return this.frame(
            inner,
            W,
            H,
            marks,
            "Порывы ветра вперёд от текущего часа",
        );
    },

    bind(root) {
        /* интерактивность графиков отключена */
    },
};
