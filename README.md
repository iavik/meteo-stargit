<div align="center">

# 🌤️ Meteo Star\*

**Погодный информер без рекламы, cookies и сборщика.**\
Чистые HTML, CSS и JavaScript. Главное значение — **реальная температура воздуха**, рядом — **по ощущениям**.\
Все графики и ленты строятся **вперёд от текущего момента**.

[![Version](https://img.shields.io/badge/version-7.2.0-2C6FB5?style=flat-square)](https://github.com/iavik/meteo-stargit/releases) [![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)](#%D0%BB%D0%B8%D1%86%D0%B5%D0%BD%D0%B7%D0%B8%D1%8F) [![Data](https://img.shields.io/badge/data-Open--Meteo-orange?style=flat-square)](https://open-meteo.com/) [![Vanilla JS](https://img.shields.io/badge/JS-vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/ru/docs/Web/JavaScript) [![No cookies](https://img.shields.io/badge/cookies-none-lightgrey?style=flat-square)](#%D0%BF%D1%80%D0%B8%D0%B2%D0%B0%D1%82%D0%BD%D0%BE%D1%81%D1%82%D1%8C)

[Основной сайт](https://meteostar.tuqo.app) · [GitHub Pages](https://iavik.github.io/meteo-stargit/) · [Исходный код](https://github.com/iavik/meteo-stargit)

</div>

---

## ✨ Возможности

* **Текущая погода:** температура воздуха крупно, «по ощущениям» отдельной плашкой, направление и порывы ветра, мин/макс на 24 ч вперёд и умные подсказки (осадки, гололёд, порывы, УФ).
* **Ближайшие часы:** шаг прогноза (`1` / `3` / `6` ч) и горизонт от `1` до `7` суток (`24–168` ч).
* **Графики (SVG):** температура (воздух + по ощущениям + вероятность осадков) и ветер (порывы + ровный ветер + направление). Строятся лениво при раскрытии блока.
* **Прогноз на 7 дней:** раскрывающиеся карточки с таблицей по часам, графиками дня и сводкой.
* **Удобства:** темы (светлая / тёмная / авто), избранное до 8 городов, шаринг ссылкой (`?lat=…&lon=…&name=…`), анимированные иконки.
* **Мобильная версия:** липкая шапка с компактной полосой текущей погоды при прокрутке, учёт безопасных зон (safe-area) и тач-прокрутка лент.

---

## 🚀 Быстрый старт

Сборка и зависимости не нужны — это статический сайт.

1. Клонируйте репозиторий:

   ```bash
   git clone https://github.com/iavik/meteo-stargit.git
   ```
2. Откройте `index.html` в браузере (или запустите любой локальный сервер, например Live Server в VS Code).

---

## 📁 Структура проекта

```text
├── index.html          # Разметка и SVG-градиенты
├── manifest.json       # Настройки веб-приложения (PWA)
├── css/
│   ├── style.css       # Основные стили, темы и анимации иконок
│   └── mobile.css      # Мобильные правки и safe-area
└── js/
    ├── data.js         # API Open-Meteo (с таймаутом запроса) и справочники погоды
    ├── icons.js        # Анимированные SVG-иконки погоды и интерфейса
    ├── charts.js       # Отрисовка графиков температуры и ветра
    ├── ui.js           # Рендер интерфейса и работа с данными
    └── app.js          # Состояние, события, поиск, избранное и localStorage
```

---

## 🔒 Приватность

Сайт **не использует cookies**, не показывает рекламу и не собирает персональные данные.\
Настройки и избранные города хранятся локально в `localStorage`. Запросы погоды идут напрямую в [Open-Meteo](https://open-meteo.com/).

---

## 👤 Автор и поддержка

Разработчик: **Nikolay Budnik** · Почта: [i_vec@mail.ru](mailto:i_vec@mail.ru)\
Если проект оказался полезным, вы можете поставить ⭐ репозиторию на GitHub.

---

## 📄 Лицензия

Код распространяется по лицензии **MIT**.\
Данные о погоде предоставлены [Open-Meteo](https://open-meteo.com/) (CC BY 4.0).