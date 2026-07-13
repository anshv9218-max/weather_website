# 🌤 SkyWatch — Complete Project Documentation

> **Project**: SkyWatch Real-Time Weather App  
> **Stack**: Python (Flask) Backend + Vanilla JS Frontend  
> **External API**: OpenWeatherMap  
> **Author**: 1st Year B.Tech CSE Project

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Directory Structure](#2-directory-structure)
3. [Requirements & Dependencies](#3-requirements--dependencies)
4. [Architecture Overview](#4-architecture-overview)
5. [Backend Modules](#5-backend-modules)
   - [app.py — Entry Point](#51-apppy--entry-point)
   - [config.py — Configuration](#52-configpy--configuration)
   - [routes/weather.py — Weather Route](#53-routesweatherpy--weather-route)
   - [routes/geocode.py — Geocode Route](#54-routsgeocodepy--geocode-route)
   - [services/weather_service.py — Weather Service](#55-servicesweather_servicepy--weather-service)
   - [services/air_quality_service.py — AQI Service](#56-servicesair_quality_servicepy--aqi-service)
6. [Frontend Modules](#6-frontend-modules)
   - [index.html — Template](#61-indexhtml--template)
   - [main.js — App Entry Point](#62-mainjs--app-entry-point)
   - [api.js — API Client](#63-apijs--api-client)
   - [ui.js — DOM Rendering](#64-uijs--dom-rendering)
   - [utils.js — Utility Functions](#65-utilsjs--utility-functions)
   - [bg-engine.js — Animated Background](#66-bg-enginejs--animated-background)
7. [CSS Modules](#7-css-modules)
   - [main.css — Design System & Layout](#71-maincss--design-system--layout)
   - [components.css — UI Components](#72-componentscss--ui-components)
   - [animations.css — Animations](#73-animationscss--animations)
8. [Data Flow — End to End](#8-data-flow--end-to-end)
9. [API Endpoints Reference](#9-api-endpoints-reference)
10. [Module Dependency Map](#10-module-dependency-map)
11. [UI Sections & Features](#11-ui-sections--features)
12. [How to Run the App](#12-how-to-run-the-app)

---

## 1. Project Overview

**SkyWatch** is a full-stack weather web application that provides:

| Feature | Description |
|---|---|
| 🌡️ Current Weather | Temperature, feels-like, min/max, humidity, pressure, visibility |
| 🌬️ Wind Info | Speed, compass direction, Beaufort scale description |
| ☁️ Hourly Forecast | Next 24 hours in 3-hour intervals (8 slots) |
| 📅 7-Day Forecast | Daily temperature range and weather condition |
| 🌫️ Air Quality | AQI index (1–5) + pollutants: CO, NO₂, O₃, PM2.5, PM10 |
| ☀️ UV Index | Value + descriptive gauge (Low → Extreme) |
| 🌅 Sunrise/Sunset | Local times + animated day-progress bar |
| 🎨 Dynamic Background | Canvas-based animated background that changes with weather |
| 🔍 Search + Autocomplete | City name search with live suggestions |
| 📍 Geolocation | One-click "use my location" via browser GPS |
| 🔄 Auto-refresh | Refreshes weather data every 10 minutes |
| 💾 Persistence | Saves last city to `localStorage` |
| °C / °F Toggle | Live unit switching without re-fetching data |

---

## 2. Directory Structure

```
weather_/
├── .env                          ← API key (not committed)
├── requirements.txt              ← Python dependencies
├── README.md
│
├── backend/
│   ├── app.py                    ← Flask app factory + server entry point
│   ├── config.py                 ← Loads env vars (API key, base URL)
│   │
│   ├── routes/
│   │   ├── weather.py            ← GET /api/weather-data
│   │   └── geocode.py            ← GET /api/geocode
│   │
│   └── services/
│       ├── weather_service.py    ← Calls OWM: current, forecast, UV
│       └── air_quality_service.py← Calls OWM: air pollution
│
└── frontend/
    ├── templates/
    │   └── index.html            ← Jinja2 HTML template (served by Flask)
    │
    └── static/
        ├── css/
        │   ├── main.css          ← Design tokens, layout, cards, responsive
        │   ├── components.css    ← Specific component styles
        │   └── animations.css    ← Keyframe animations
        │
        └── js/
            ├── main.js           ← App orchestrator (entry point)
            ├── api.js            ← fetch() wrappers for backend endpoints
            ├── ui.js             ← DOM rendering functions
            ├── utils.js          ← Pure utility/helper functions
            └── bg-engine.js      ← Animated canvas background engine
```

---

## 3. Requirements & Dependencies

### Python (Backend)

| Package | Version | Purpose |
|---|---|---|
| `flask` | latest | Web framework, routing, template rendering |
| `requests` | latest | HTTP client for OpenWeatherMap API calls |
| `python-dotenv` | latest | Loads `.env` file into environment variables |

**Install:**
```bash
pip install -r requirements.txt
```

### Environment Variables (`.env`)

```env
OPENWEATHER_API_KEY=your_api_key_here
```

> [!IMPORTANT]
> The `.env` file must be in the **project root** (`weather_/`). Without the API key, all weather requests will fail with a 401 error.

### JavaScript (Frontend)

No npm packages. Pure **Vanilla JavaScript (ES Modules)**. Browser-native APIs used:
- `fetch()` — HTTP requests
- `navigator.geolocation` — GPS coordinates
- `localStorage` — City persistence
- `requestAnimationFrame` — Canvas animation loop
- `Canvas 2D API` — Background particle rendering
- `setInterval` — Auto-refresh timer

### External CDN Resources

| Resource | Purpose |
|---|---|
| Google Fonts (Inter, Outfit) | Typography |
| `openweathermap.org/img/wn/` | Weather icon images |

---

## 4. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        BROWSER (Client)                         │
│                                                                 │
│  ┌─────────────┐   ┌──────────┐   ┌────────────┐  ┌─────────┐ │
│  │   main.js   │──▶│  api.js  │   │   ui.js    │  │ bg-     │ │
│  │(orchestrator│   │(fetch    │   │(DOM render)│  │ engine  │ │
│  │            )│   │ wrappers)│   │            │  │ .js     │ │
│  └──────┬──────┘   └────┬─────┘   └────────────┘  └─────────┘ │
│         │               │                                       │
│         └───────────────┘                                       │
│              HTTP fetch to same-origin Flask server             │
└─────────────────────────────────────────────────────────────────┘
                            │  HTTP
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                     FLASK SERVER (Backend)                      │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  app.py  — Flask App Factory                             │  │
│  │   • Registers blueprints                                 │  │
│  │   • Serves index.html at /                               │  │
│  │   • Serves static files (CSS, JS)                        │  │
│  └──────────────────────┬───────────────────────────────────┘  │
│                         │                                       │
│         ┌───────────────┴───────────────────┐                  │
│         ▼                                   ▼                  │
│  ┌─────────────────┐               ┌────────────────────┐      │
│  │ routes/         │               │ routes/            │      │
│  │ weather.py      │               │ geocode.py         │      │
│  │ /api/weather-   │               │ /api/geocode       │      │
│  │   data          │               │                    │      │
│  └────────┬────────┘               └──────────┬─────────┘      │
│           │                                   │                 │
│    ┌──────┴──────────┐                        │                 │
│    ▼                 ▼                        │                 │
│  ┌──────────┐  ┌───────────┐                  │                 │
│  │weather_  │  │air_quality│                  │                 │
│  │service   │  │_service   │                  │                 │
│  └────┬─────┘  └─────┬─────┘                  │                 │
│       │              │                        │                 │
└───────┼──────────────┼────────────────────────┼─────────────────┘
        │              │                        │
        ▼              ▼                        ▼
┌─────────────────────────────────────────────────────────────────┐
│                   OpenWeatherMap API                            │
│                                                                 │
│  /data/2.5/weather     ← Current weather                        │
│  /data/2.5/forecast    ← 5-day / 3-hour forecast               │
│  /data/2.5/uvi         ← UV index                              │
│  /data/2.5/air_pollution← AQI + pollutants                     │
│  /geo/1.0/direct       ← City name → lat/lon                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 5. Backend Modules

### 5.1 `app.py` — Entry Point

**File:** [`backend/app.py`](file:///c:/Users/ramna/Desktop/btech%20CSE/projects/1st_year/weather_/weather_/backend/app.py)

The **Flask application factory**. Responsible for:

1. Adding the project root to `sys.path` so `backend.*` package imports work.
2. Creating the Flask app with custom template and static directories pointing to the `frontend/` folder.
3. Registering two **blueprints**: `weather_bp` and `geocode_bp`.
4. Defining the root `/` route that serves `index.html`.
5. Running on **port 3000** in debug mode when executed directly.

```python
# Key line: points Flask to the frontend folder
app = Flask(
    __name__,
    template_folder="../frontend/templates",
    static_folder="../frontend/static",
)
```

**Blueprint Registration:**

| Blueprint | Prefix | Module |
|---|---|---|
| `weather_bp` | (none) | `backend.routes.weather` |
| `geocode_bp` | (none) | `backend.routes.geocode` |

---

### 5.2 `config.py` — Configuration

**File:** [`backend/config.py`](file:///c:/Users/ramna/Desktop/btech%20CSE/projects/1st_year/weather_/weather_/backend/config.py)

Loads environment variables from `.env` using `python-dotenv`.

**Exports:**

| Variable | Source | Default | Purpose |
|---|---|---|---|
| `OPENWEATHER_API_KEY` | `.env` | `""` | Appended to all OWM API requests |
| `BASE_URL` | hardcoded | `https://api.openweathermap.org` | Root URL for all OWM endpoints |

Both `weather_service.py` and `air_quality_service.py` import these constants. The `geocode.py` route also imports them directly.

---

### 5.3 `routes/weather.py` — Weather Route

**File:** [`backend/routes/weather.py`](file:///c:/Users/ramna/Desktop/btech%20CSE/projects/1st_year/weather_/weather_/backend/routes/weather.py)

**Endpoint:** `GET /api/weather-data?lat=<float>&lon=<float>`

This is the **main aggregator** route. It orchestrates 3–4 parallel service calls and assembles a single clean JSON response for the frontend.

**Processing steps:**

1. **Validate** `lat` and `lon` query parameters (returns 400 on failure).
2. **Call** `get_current_weather(lat, lon)` → raw OWM current weather JSON.
3. **Call** `get_forecast(lat, lon)` → raw OWM 5-day/3-hour list.
4. **Call** `get_air_quality(lat, lon)` → raw OWM AQI JSON.
5. **Call** `get_uv_index(lat, lon)` → UV value (gracefully defaults to `0` on failure).
6. **Build `daily`**: Iterates forecast list, groups by date string, tracks `temp_max` and `temp_min` per day. Returns up to 7 days.
7. **Build `hourly`**: Takes first 8 entries of forecast list (= next 24 hours in 3h steps). Each entry includes: time, temp, icon, description, wind_speed, humidity, precipitation probability (`pop`).
8. **Returns** a unified JSON object:

```json
{
  "current": {
    "city", "country", "temp", "feels_like",
    "temp_min", "temp_max", "humidity", "pressure",
    "visibility", "wind_speed", "wind_deg",
    "description", "icon", "sunrise", "sunset",
    "clouds", "uv_index"
  },
  "hourly": [ { "time", "temp", "icon", "description", "wind_speed", "humidity", "pop" } ],
  "daily":  [ { "date", "temp_max", "temp_min", "icon", "description" } ],
  "air_quality": { "aqi", "co", "no2", "o3", "pm2_5", "pm10" }
}
```

**Error handling:**
- `400` — missing or invalid lat/lon
- `502` — any upstream OWM error

---

### 5.4 `routes/geocode.py` — Geocode Route

**File:** [`backend/routes/geocode.py`](file:///c:/Users/ramna/Desktop/btech%20CSE/projects/1st_year/weather_/weather_/backend/routes/geocode.py)

**Endpoint:** `GET /api/geocode?city=<string>`

Converts a **city name string** into geographic coordinates.

**Processing steps:**

1. Reads `city` query param (400 if empty).
2. Calls OWM Geocoding API: `GET /geo/1.0/direct?q={city}&limit=5`.
3. Returns up to **5 result objects**, each with:

```json
[
  { "name": "London", "country": "GB", "state": "England", "lat": 51.5, "lon": -0.12 },
  ...
]
```

4. Returns 404 if no city matched, 502 on network error.

This result powers the **autocomplete dropdown** in the search bar. The `main.js` picks `results[0]` for a direct search.

---

### 5.5 `services/weather_service.py` — Weather Service

**File:** [`backend/services/weather_service.py`](file:///c:/Users/ramna/Desktop/btech%20CSE/projects/1st_year/weather_/weather_/backend/services/weather_service.py)

Pure service layer — makes HTTP calls to OWM and returns raw JSON. No business logic.

**Functions:**

| Function | OWM Endpoint | Units |
|---|---|---|
| `get_current_weather(lat, lon)` | `/data/2.5/weather` | metric (°C, m/s) |
| `get_forecast(lat, lon)` | `/data/2.5/forecast` | metric |
| `get_uv_index(lat, lon)` | `/data/2.5/uvi` | — |

All use `requests.get(..., timeout=10)` and raise HTTP errors via `raise_for_status()`.

---

### 5.6 `services/air_quality_service.py` — AQI Service

**File:** [`backend/services/air_quality_service.py`](file:///c:/Users/ramna/Desktop/btech%20CSE/projects/1st_year/weather_/weather_/backend/services/air_quality_service.py)

Single function that calls the OWM Air Pollution API.

**Function:** `get_air_quality(lat, lon)` → calls `/data/2.5/air_pollution`

Returns OWM's response containing `list[0].main.aqi` (1–5 scale) and `list[0].components` with pollutant µg/m³ values.

---

## 6. Frontend Modules

All JS files use **ES Modules** (`type="module"` in HTML). Loaded as a module graph starting from `main.js`.

### 6.1 `index.html` — Template

**File:** [`frontend/templates/index.html`](file:///c:/Users/ramna/Desktop/btech%20CSE/projects/1st_year/weather_/weather_/frontend/templates/index.html)

A **Jinja2 template** served by Flask. Uses `{{ url_for('static', ...) }}` to reference CSS and JS files.

**Structure:**

```
<html>
  <head>
    Google Fonts preconnect
    main.css, animations.css, components.css
    emoji favicon
  </head>
  <body>
    <canvas id="bg-canvas">         ← animated background (bg-engine.js)
    <div id="app">
      <header class="hero">
        <h1> SkyWatch title
        Unit toggle checkbox (°C/°F)
        <form id="search-form">
          <input id="search-input">
          <button id="locate-btn">   ← GPS icon
          <button id="search-btn">   ← Search
          <div id="autocomplete-dropdown">
      <div id="error-banner">        ← error display
      <div id="loader">              ← loading spinner
      <main id="content">
        Row 1: .grid-2
          #current-card             ← city, temp, icon, desc, feels-like
          #stats-card               ← humidity, wind, pressure, visibility, clouds, wind compass
        Row 2:
          #hourly-card              ← scrollable 24-hour forecast
        Row 3: .grid-2
          #daily-card               ← 7-day list
          #aqi-card                 ← air quality badge + pollutants grid
        Row 4: .grid-2
          #sun-card                 ← sunrise/sunset + progress bar
          #uv-card                  ← UV gauge
      <footer>
    </div>
    <script type="module" src="main.js">
  </body>
</html>
```

**Key DOM IDs used by JavaScript:**

| ID | Module Updates It | Content |
|---|---|---|
| `city-name` | `ui.js` | "City, Country" |
| `temp-main` | `ui.js` | Temperature value |
| `weather-desc` | `ui.js` | Condition description |
| `temp-range` | `ui.js` | H: / L: temps |
| `feels-like` | `ui.js` | Feels like temp |
| `last-updated` | `ui.js` | Timestamp string |
| `weather-icon` | `ui.js` | OWM icon `<img>` |
| `stat-humidity` | `ui.js` | Humidity % |
| `stat-wind` | `ui.js` | m/s + direction |
| `stat-pressure` | `ui.js` | hPa value |
| `stat-visibility` | `ui.js` | km / m |
| `stat-clouds` | `ui.js` | % cloud cover |
| `stat-wind-desc` | `ui.js` | Beaufort description |
| `hourly-scroll` | `ui.js` | Hourly item cards |
| `daily-list` | `ui.js` | Daily forecast rows |
| `aqi-badge` | `ui.js` | AQI label + class |
| `poll-co/no2/o3/pm25/pm10` | `ui.js` | Pollutant values |
| `sunrise-time` / `sunset-time` | `ui.js` | Formatted times |
| `uv-value` | `ui.js` | UV number + label |
| `search-input` | `main.js` | City name input |
| `autocomplete-dropdown` | `ui.js` | Suggestion items |
| `loader` | `ui.js` | Show/hide spinner |
| `content` | `ui.js` | Show/hide results |
| `error-banner` | `ui.js` | Error messages |
| `unit-toggle` | `main.js` | °C/°F checkbox |
| `locate-btn` | `main.js` | GPS button |

---

### 6.2 `main.js` — App Entry Point

**File:** [`frontend/static/js/main.js`](file:///c:/Users/ramna/Desktop/btech%20CSE/projects/1st_year/weather_/weather_/frontend/static/js/main.js)

The **orchestrator**. Imports from all other JS modules and wires them together. This is the only script loaded by HTML.

**Imports:**
- `api.js` → `geocodeCity`, `fetchWeatherData`
- `ui.js` → all render/show/hide functions
- `bg-engine.js` → `updateBackground`, `startBgEngine`
- `utils.js` → `debounce`, `formatTemp`

**State variables:**

| Variable | Purpose |
|---|---|
| `currentCoords` | `{ lat, lon }` of currently displayed city |
| `useFahrenheit` | boolean — current unit selection |
| `lastData` | last fetched weather data object |

**Key functions:**

| Function | Trigger | Action |
|---|---|---|
| `startBgEngine()` | on module load | Start canvas animation loop |
| `autoLoad()` | on page open | GPS → storage → wait for user |
| `loadWeather(lat, lon)` | search/GPS/refresh | Fetch data, render all UI sections |
| `handleSearch(query)` | form submit | Geocode → loadWeather |
| `fetchSuggestions` | input event (debounced 350ms) | Geocode → show autocomplete |
| `loadFromStorage()` | GPS denied | Read localStorage, loadWeather |
| `saveLocation(lat, lon, name)` | after loadWeather | Write to localStorage |

**Event listeners:**

| Element | Event | Handler |
|---|---|---|
| `#search-form` | `submit` | `handleSearch()` |
| `#search-input` | `input` | `fetchSuggestions` (debounced) |
| `#search-input` | `keydown` | Arrow key / Escape navigation |
| `document` | `click` | Hide autocomplete on outside click |
| `#locate-btn` | `click` | `navigator.geolocation.getCurrentPosition` |
| `#unit-toggle` | `change` | `setUnit()` + re-render all from `lastData` |
| `setInterval` | 10 min | `loadWeather` with `currentCoords` |

---

### 6.3 `api.js` — API Client

**File:** [`frontend/static/js/api.js`](file:///c:/Users/ramna/Desktop/btech%20CSE/projects/1st_year/weather_/weather_/frontend/static/js/api.js)

Thin wrapper around `fetch()`. All requests go to the **same origin** (Flask server).

**Functions:**

| Function | URL | Returns |
|---|---|---|
| `geocodeCity(city)` | `GET /api/geocode?city=...` | `Promise<Array<{name,country,state,lat,lon}>>` |
| `fetchWeatherData(lat, lon)` | `GET /api/weather-data?lat=...&lon=...` | `Promise<{current, hourly, daily, air_quality}>` |

Both throw `Error` with message from server JSON or HTTP status on failure.

---

### 6.4 `ui.js` — DOM Rendering

**File:** [`frontend/static/js/ui.js`](file:///c:/Users/ramna/Desktop/btech%20CSE/projects/1st_year/weather_/weather_/frontend/static/js/ui.js)

All DOM manipulation lives here. Imports helpers from `utils.js`.

**State:** `useFahrenheit` (set via `setUnit()`)

**Exported functions:**

| Function | Renders To | What it does |
|---|---|---|
| `setUnit(bool)` | — | Sets local unit flag |
| `renderCurrent(data)` | `#current-card`, `#stats-card`, `#sun-card`, `#uv-card` | Fills all current-weather fields |
| `renderHourly(hourly[])` | `#hourly-scroll` | Creates `.hourly-item` divs dynamically |
| `renderDaily(daily[])` | `#daily-list` | Creates `.daily-item` divs dynamically |
| `renderAirQuality(aq)` | `#aqi-card` | Sets AQI badge class + pollutant values |
| `renderAutocomplete(results, onSelect)` | `#autocomplete-dropdown` | Shows suggestion list |
| `hideAutocomplete()` | `#autocomplete-dropdown` | Removes `.visible` class |
| `showLoader()` | `#loader` | Shows spinner, hides content & error |
| `hideLoader()` | `#loader` | Hides spinner |
| `showContent()` | `#content` | Adds `.visible` to show results |
| `showError(msg)` | `#error-banner` | Shows error for 6 seconds then auto-hides |
| `updateTitle(city, temp)` | `document.title` | `"22°C · London — SkyWatch"` |
| `updateLastUpdated()` | `#last-updated` | Prints current `HH:MM` |

**What `renderCurrent` does in detail:**

1. Sets city name, description, temperature, range, feels-like.
2. Sets weather icon `<img>` src using `owmIconUrl(icon, '4x')`.
3. Fills 6 stat items: humidity, wind (m/s + compass direction), pressure, visibility, cloud cover, Beaufort description.
4. Rotates `.wind-compass__needle` CSS transform by wind degree.
5. Sets sunrise/sunset times and animates the `.sun-bar__progress` width.
6. Sets UV value text and moves `.uv-gauge__indicator` position (0–100%) with color.

---

### 6.5 `utils.js` — Utility Functions

**File:** [`frontend/static/js/utils.js`](file:///c:/Users/ramna/Desktop/btech%20CSE/projects/1st_year/weather_/weather_/frontend/static/js/utils.js)

Pure functions — no DOM access, no side effects. Used by `ui.js` and `main.js`.

| Function | Input | Output | Usage |
|---|---|---|---|
| `celsiusToFahrenheit(c)` | number | number | Base conversion |
| `formatTemp(celsius, useFahrenheit)` | number, bool | `"22°C"` or `"72°F"` | All temperature displays |
| `formatTime(ts, timezone?)` | UNIX seconds | `"06:42 AM"` | Sunrise/sunset times |
| `formatDay(ts)` | UNIX seconds | `"Mon"` | — |
| `dateToDayName(dateStr)` | `"YYYY-MM-DD"` | `"Today"` / `"Tomorrow"` / `"Monday"` | Daily forecast rows |
| `parseForecastHour(dtTxt)` | `"2025-01-01 15:00:00"` | `"3 PM"` | Hourly forecast times |
| `aqiLabel(aqi)` | 1–5 | `"Good"` / `"Fair"` / etc. | AQI badge text |
| `uvDescriptor(uv)` | number | `{label, color}` | UV gauge color + label |
| `beaufortDesc(speed)` | m/s | `"Light breeze"` etc. | Wind type stat |
| `windDirection(deg)` | 0–360 | `"NNE"` etc. | Wind stat display |
| `formatVisibility(meters)` | number | `"10.0 km"` or `"500 m"` | Visibility stat |
| `debounce(fn, delay)` | function, ms | wrapped function | Autocomplete input |
| `clamp(val, min, max)` | numbers | clamped number | UV gauge position |
| `sunProgress(rise, set)` | UNIX, UNIX | 0–100 | Sun bar width % |
| `owmIconUrl(code, size)` | icon code | full URL string | All weather icons |

---

### 6.6 `bg-engine.js` — Animated Background

**File:** [`frontend/static/js/bg-engine.js`](file:///c:/Users/ramna/Desktop/btech%20CSE/projects/1st_year/weather_/weather_/frontend/static/js/bg-engine.js)

Drives the `<canvas id="bg-canvas">` which sits **behind all UI** (z-index 0) and fills the entire viewport.

**Internal state:**

| Variable | Type | Purpose |
|---|---|---|
| `animFrame` | id | `requestAnimationFrame` handle |
| `particles` | Array | Active particle objects |
| `currentCondition` | string | Current weather condition key |
| `lightningTimer` | number | Countdown until next lightning |
| `lightningOpacity` | number | Fading white flash opacity |

**Condition → Visual mapping:**

| OWM Description | Condition Key | Gradient Colors | Particles |
|---|---|---|---|
| clear (day) | `clear` | `#0b2545 → #0e4a7c` | none |
| clear (night) | `clear-night` | `#050d1a → #0b1530` | 150 twinkling stars |
| clouds | `clouds` | `#1a1f2e → #2d3748` | none |
| rain | `rain` | `#0f172a → #1e3a5f` | 120 rain drops |
| drizzle | `drizzle` | `#111827 → #1e3a5f` | 60 rain drops |
| thunderstorm | `thunderstorm` | `#0a0d1a → #1a0a2e` | 120 rain drops + lightning |
| snow/sleet | `snow` | `#1a2a3a → #2a3f55` | 80 snowflakes |
| mist/fog | `mist` | `#1f2937 → #374151` | none |
| haze | `haze` | `#1f1a0f → #3a2f10` | none |
| smoke | `smoke` | `#1a1512 → #2d2520` | none |
| dust/sand | `dust` | `#2a1f0a → #3d2e10` | none |

**Particle behaviors:**

- **Rain** — diagonal lines falling downward at speed 8–14, reset at bottom.
- **Snow** — circles drifting down with sinusoidal horizontal drift.
- **Stars** — fixed positions that twinkle by oscillating opacity.
- **Lightning** — random white full-screen flash overlay on `thunderstorm` every 80–280 frames.

**Exported functions:**

| Function | Called by | Action |
|---|---|---|
| `startBgEngine()` | `main.js` on load | Starts `requestAnimationFrame` draw loop |
| `updateBackground(icon, desc)` | `main.js` after data load | Recomputes condition, re-initializes particles |

---

## 7. CSS Modules

### 7.1 `main.css` — Design System & Layout

**File:** [`frontend/static/css/main.css`](file:///c:/Users/ramna/Desktop/btech%20CSE/projects/1st_year/weather_/weather_/frontend/static/css/main.css)

The foundation stylesheet. Loaded first.

**Design Tokens (CSS Custom Properties):**

| Token | Value | Usage |
|---|---|---|
| `--clr-bg-start` | `#0b0f1a` | Body background start |
| `--clr-bg-end` | `#151b2e` | Body background end |
| `--clr-surface` | `rgba(255,255,255,0.06)` | Glass card background |
| `--clr-primary` | `#60a5fa` | Blue accent, focus rings |
| `--clr-accent` | `#818cf8` | Purple accent, gradients |
| `--clr-text` | `#e2e8f0` | Main text |
| `--clr-text-secondary` | `#94a3b8` | Secondary labels |
| `--clr-text-muted` | `#64748b` | Muted labels |
| `--font-body` | `Inter` | Body text |
| `--font-display` | `Outfit` | Titles, temps |
| `--radius-lg` | `24px` | Card corners |
| `--shadow-card` | `0 4px 24px rgba(0,0,0,0.4)` | Card depth |
| `--transition-base` | `300ms ease` | Standard hover transitions |

**Layout sections defined:**

- `#bg-canvas` — fixed fullscreen, z-index 0, pointer-events none
- `#app` — flex column, centered, z-index 1
- `.hero` — centered search header, max-width 680px
- `.search-bar` — glassmorphism pill with blur backdrop
- `.content` — hidden by default, flex column, max-width 1200px
- `.grid-2 / .grid-3 / .grid-4` — responsive CSS Grid layouts
- `.card` — glassmorphism panel with blur, border, shadow, hover lift
- `.current-card` — gradient-tinted card with 2-column layout
- `.stats-grid` — auto-fit grid for stat items
- `.hourly-scroll` — horizontal flex with custom scrollbar
- `.daily-list` — vertical stack of day rows
- `.aqi-badge` — colored pill (5 color classes: `.aqi-1` through `.aqi-5`)
- `.sun-bar` — horizontal gradient progress bar
- `.error-banner` — red-tinted dismissible alert
- `.loader` — centered spinner + text

**Responsive breakpoints:**

| Breakpoint | Changes |
|---|---|
| `≤ 768px` | `.grid-2/3/4` → 1 column; `current-card__right` (icon) hidden |
| `≤ 480px` | Search bar wraps; button spans full width |

---

### 7.2 `components.css` — UI Components

**File:** [`frontend/static/css/components.css`](file:///c:/Users/ramna/Desktop/btech%20CSE/projects/1st_year/weather_/weather_/frontend/static/css/components.css)

Styles for specific interactive components:

- **Wind compass** — circular compass ring with rotating needle
- **UV gauge** — gradient color track with sliding indicator dot
- **Feels-like tag** — small pill badge
- **Divider** — subtle horizontal line
- **Footer** — bottom attribution link

---

### 7.3 `animations.css` — Animations

**File:** [`frontend/static/css/animations.css`](file:///c:/Users/ramna/Desktop/btech%20CSE/projects/1st_year/weather_/weather_/frontend/static/css/animations.css)

CSS `@keyframes` definitions:

| Animation | Used on | Effect |
|---|---|---|
| `fadeInUp` | `.content`, `.error-banner` | Slides up + fades in on reveal |
| `slideDown` | `.autocomplete-dropdown` | Slides down from search bar |
| `float` | `.current-card__icon` | Smooth vertical bobbing |
| `spin` | `.loader__spinner`, `#locate-btn` | Continuous rotation |
| `shimmer` | `.skeleton` | Left-to-right shimmer for loading skeletons |
| `card-enter` | `.card-enter` | Scale up + fade in for cards |

---

## 8. Data Flow — End to End

### User Types a City Name

```
User types "Lon..." in #search-input
    ↓  (input event, debounce 350ms)
main.js: fetchSuggestions("Lon...")
    ↓
api.js: geocodeCity("Lon...") → GET /api/geocode?city=Lon...
    ↓
backend/routes/geocode.py
    ↓
OWM /geo/1.0/direct?q=Lon...&limit=5
    ↓ (returns array of 5 cities)
ui.js: renderAutocomplete(results, onSelect)
    ↓
#autocomplete-dropdown shows up to 5 items
```

### User Selects a City

```
User clicks autocomplete item
    ↓
main.js: loadWeather(selected.lat, selected.lon)
    ↓
ui.js: showLoader()        ← spinner appears
api.js: fetchWeatherData(lat, lon) → GET /api/weather-data?lat=...&lon=...
    ↓
backend/routes/weather.py
    ↓ (parallel)
weather_service: get_current_weather() → OWM /data/2.5/weather
weather_service: get_forecast()        → OWM /data/2.5/forecast
weather_service: get_uv_index()        → OWM /data/2.5/uvi
air_quality_service: get_air_quality() → OWM /data/2.5/air_pollution
    ↓ (aggregated JSON returned)
main.js receives {current, hourly, daily, air_quality}
    ↓ (all render calls)
ui.js: renderCurrent(data)    → fills current card, stats, sun, UV
ui.js: renderHourly(hourly)   → builds hourly scroll
ui.js: renderDaily(daily)     → builds 7-day list
ui.js: renderAirQuality(aq)   → fills AQI card
bg-engine.js: updateBackground(icon, desc)  → changes canvas
main.js: updateTitle(city, temp)     → updates browser tab
main.js: updateLastUpdated()         → prints HH:MM timestamp
main.js: saveLocation(lat, lon, name) → localStorage
ui.js: showContent()                 → reveals #content
```

### Auto-refresh (every 10 minutes)

```
setInterval (10 min) fires in main.js
    ↓
if (currentCoords) loadWeather(lat, lon)
    ↓ (same full flow as above)
```

### Page Load (Auto-detect location)

```
Page opens → autoLoad() runs
    ↓
navigator.geolocation.getCurrentPosition()
  ├─ success → loadWeather(GPS lat/lon)
  └─ denied  → loadFromStorage()
                  ├─ found → loadWeather(stored lat/lon)
                  └─ none  → hideLoader() (wait for user)
```

---

## 9. API Endpoints Reference

### `GET /` — Serve Frontend

Returns the `index.html` page. No parameters.

---

### `GET /api/geocode`

| Parameter | Type | Required | Description |
|---|---|---|---|
| `city` | string | ✅ | City name to geocode |

**Success (200):**
```json
[
  { "name": "London", "country": "GB", "state": "England", "lat": 51.509865, "lon": -0.118092 }
]
```
**Errors:** `400` (missing city), `404` (city not found), `502` (OWM error)

---

### `GET /api/weather-data`

| Parameter | Type | Required | Description |
|---|---|---|---|
| `lat` | float | ✅ | Latitude |
| `lon` | float | ✅ | Longitude |

**Success (200):**
```json
{
  "current": {
    "city": "London", "country": "GB",
    "temp": 14.2, "feels_like": 12.8,
    "temp_min": 11.0, "temp_max": 16.5,
    "humidity": 72, "pressure": 1012,
    "visibility": 10000,
    "wind_speed": 4.1, "wind_deg": 230,
    "description": "light rain",
    "icon": "10d",
    "sunrise": 1735970400, "sunset": 1736003000,
    "clouds": 85, "uv_index": 1.2
  },
  "hourly": [
    { "time": "2025-01-04 12:00:00", "temp": 14.2, "icon": "10d",
      "description": "light rain", "wind_speed": 4.1, "humidity": 72, "pop": 0.6 }
  ],
  "daily": [
    { "date": "2025-01-04", "temp_max": 16.5, "temp_min": 11.0,
      "icon": "10d", "description": "light rain" }
  ],
  "air_quality": {
    "aqi": 2, "co": 203.1, "no2": 12.4, "o3": 80.5, "pm2_5": 8.3, "pm10": 11.1
  }
}
```
**Errors:** `400` (bad lat/lon), `502` (upstream error)

---

## 10. Module Dependency Map

```
index.html
  └── main.js (type="module")
        ├── api.js
        │     (no imports)
        ├── ui.js
        │     └── utils.js
        ├── bg-engine.js
        │     (no imports)
        └── utils.js
              (no imports)

backend/app.py
  ├── backend/routes/weather.py
  │     ├── backend/services/weather_service.py
  │     │     └── backend/config.py
  │     └── backend/services/air_quality_service.py
  │           └── backend/config.py
  └── backend/routes/geocode.py
        └── backend/config.py
```

---

## 11. UI Sections & Features

### Section 1 — Hero Search

- App title with gradient text effect
- °C / °F toggle checkbox (live re-render, no re-fetch)
- Search input with:
  - Autocomplete dropdown (debounced, keyboard navigable, closes on outside click)
  - GPS locate button (triggers browser geolocation prompt, spins while waiting)
  - Search button (geocodes and loads weather)

### Section 2 — Current Weather Card

- Location (city, country with pin icon)
- Giant temperature (font-size clamps 4rem–7rem)
- Weather description + icon (floating animation, 120×120, 4x resolution)
- High/Low temperature range
- Feels-like tag
- Last updated time

### Section 3 — Details Card

Stats grid (6 tiles):
- 💧 Humidity (%)
- 💨 Wind speed (m/s) + compass direction (NNE etc.)
- 🌡️ Pressure (hPa)
- 👁️ Visibility (km or m)
- ☁️ Cloud cover (%)
- 🍃 Beaufort wind description

Wind compass — rotating needle SVG pointing in wind direction.

### Section 4 — Hourly Forecast

- Horizontally scrollable strip of 8 cards (3h intervals = 24 hours)
- Each card: time, weather icon, temperature, precipitation chance (if >5%)

### Section 5 — 7-Day Forecast

- Vertical list of daily rows
- Each row: day name (Today/Tomorrow/weekday), icon, description, high/low temps

### Section 6 — Air Quality

- Colored AQI badge (1–5 scale, green → red)
- Grid of 5 pollutant tiles: CO, NO₂, O₃, PM2.5, PM10 (µg/m³)

### Section 7 — Sun Card

- Sunrise and sunset formatted times
- Animated progress bar showing how far through the day we are (%)

### Section 8 — UV Index

- Numeric value + descriptor (Low/Moderate/High/Very High/Extreme)
- Gradient gauge track with colored sliding indicator dot
- Info text: "Above 3, consider sunscreen"

### Animated Background (Canvas)

- Runs independently at all times
- Changes particle system when weather data updates
- Smooth gradient transitions per weather condition
- Responsive to window resize

---

## 12. How to Run the App

### Prerequisites

- Python 3.8+
- An OpenWeatherMap API key (free tier: [openweathermap.org](https://openweathermap.org/api))

### Steps

```bash
# 1. Navigate to project root
cd "weather_"

# 2. Install Python dependencies
pip install -r requirements.txt

# 3. Create .env file with your API key
echo OPENWEATHER_API_KEY=your_key_here > .env

# 4. Run the Flask server
python backend/app.py

# 5. Open in browser
# → http://localhost:3000
```

> [!TIP]
> The server runs on **port 3000** by default. Change `port=3000` in `app.py` if needed.

> [!NOTE]
> The free OWM API key has rate limits: 60 calls/minute, 1M calls/month. Each weather page load makes **4 API calls** (current, forecast, UV, air quality).

---

*Documentation generated for SkyWatch — 1st Year B.Tech CSE Project*
