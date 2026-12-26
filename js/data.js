/* Данные Open-Meteo и справочник явлений */

const Api = {
    GEO_URL: "https://geocoding-api.open-meteo.com/v1/search",
    FORECAST_URL: "https://api.open-meteo.com/v1/forecast",

    async findCities(query) {
        const params = new URLSearchParams({
            name: query,
            count: 8,
            language: "ru",
            format: "json",
        });
        const data = await this._request(this.GEO_URL + "?" + params);
        return (data.results || []).map(function (c) {
            return {
                id: c.id,
                name: c.name,
                admin1: c.admin1 || "",
                country: c.country || "",
                latitude: c.latitude,
                longitude: c.longitude,
            };
        });
    },

    async forecast(latitude, longitude) {
        const params = new URLSearchParams({
            latitude: latitude,
            longitude: longitude,
            current:
                "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,dew_point_2m,visibility,uv_index",
            hourly: "temperature_2m,apparent_temperature,weather_code,precipitation_probability,precipitation,rain,snowfall,wind_speed_10m,wind_gusts_10m,wind_direction_10m,relative_humidity_2m,pressure_msl,is_day",
            daily: "weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,rain_sum,snowfall_sum,wind_speed_10m_max,wind_gusts_10m_max,wind_direction_10m_dominant,daylight_duration",
            timezone: "auto",
            forecast_days: 8,
            wind_speed_unit: "ms",
        });
        return this._request(this.FORECAST_URL + "?" + params);
    },

    async _request(url, timeoutMs) {
        const limit = typeof timeoutMs === "number" ? timeoutMs : 12000;
        const controller = new AbortController();
        const timer = setTimeout(function () {
            controller.abort();
        }, limit);
        try {
            const response = await fetch(url, { signal: controller.signal });
            const data = await response.json().catch(function () {
                return null;
            });
            if (!response.ok || !data || data.error) {
                throw new Error(
                    (data && data.reason) ||
                        "Сервер ответил ошибкой " + response.status,
                );
            }
            return data;
        } catch (err) {
            if (err && err.name === "AbortError") {
                throw new Error(
                    "Сервер отвечает слишком долго. Попробуйте ещё раз.",
                );
            }
            throw err;
        } finally {
            clearTimeout(timer);
        }
    },
};

const WEATHER_TEXT = {
    0: "Ясно",
    1: "Малооблачно",
    2: "Переменная облачность",
    3: "Пасмурно",
    45: "Туман",
    48: "Изморозь",
    51: "Слабая морось",
    53: "Морось",
    55: "Сильная морось",
    56: "Ледяная морось",
    57: "Сильная ледяная морось",
    61: "Небольшой дождь",
    63: "Дождь",
    65: "Сильный дождь",
    66: "Ледяной дождь",
    67: "Сильный ледяной дождь",
    71: "Небольшой снег",
    73: "Снег",
    75: "Сильный снег",
    77: "Снежная крупа",
    80: "Небольшой ливень",
    81: "Ливень",
    82: "Сильный ливень",
    85: "Снегопад",
    86: "Сильный снегопад",
    95: "Гроза",
    96: "Гроза с градом",
    97: "Сильная гроза",
    99: "Гроза с сильным градом",
};

function weatherKind(code) {
    if (code === 0) return "clear";
    if (code === 1) return "few";
    if (code === 2) return "partly";
    if (code === 3) return "overcast";
    if (code === 45 || code === 48) return "fog";
    if (code >= 51 && code <= 57) return "drizzle";
    if (code === 61 || code === 63) return "rain";
    if (code === 65 || code === 82) return "heavy-rain";
    if (code === 66 || code === 67) return "freezing";
    if (code === 71 || code === 73 || code === 77 || code === 85) return "snow";
    if (code === 75 || code === 86) return "heavy-snow";
    if (code === 80 || code === 81) return "showers";
    if (code >= 95) return "thunder";
    return "overcast";
}

function skyGroup(code) {
    const kind = weatherKind(code);
    if (kind === "clear" || kind === "few") return "clear";
    if (kind === "fog") return "fog";
    if (kind === "snow" || kind === "heavy-snow") return "snow";
    if (kind === "thunder") return "thunder";
    if (
        kind === "rain" ||
        kind === "heavy-rain" ||
        kind === "drizzle" ||
        kind === "showers" ||
        kind === "freezing"
    )
        return "rain";
    return "cloudy";
}

function precipKind(code, rain, snow) {
    const kind = weatherKind(code);
    if ((snow || 0) > 0 && (rain || 0) > 0)
        return { word: "Мокрый снег", tone: "mix" };
    if ((snow || 0) > 0) return { word: "Снег", tone: "snow" };
    if ((rain || 0) > 0) return { word: "Дождь", tone: "rain" };
    if (kind === "snow" || kind === "heavy-snow")
        return { word: "Снег", tone: "snow" };
    if (kind === "freezing") return { word: "Ледяной дождь", tone: "mix" };
    if (kind === "drizzle") return { word: "Морось", tone: "rain" };
    if (kind === "showers") return { word: "Ливень", tone: "rain" };
    if (kind === "thunder") return { word: "Гроза", tone: "storm" };
    if (kind === "rain" || kind === "heavy-rain")
        return { word: "Дождь", tone: "rain" };
    return { word: "Без осадков", tone: "none" };
}

function precipIcon(tone) {
    if (tone === "snow") return "snow";
    if (tone === "mix") return "ice";
    if (tone === "storm") return "bolt";
    return "drop";
}
