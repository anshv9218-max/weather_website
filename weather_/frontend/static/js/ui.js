/**
 * ui.js — DOM rendering functions
 */

import {
  formatTemp, formatTime, formatVisibility,
  aqiLabel, uvDescriptor, windDirection,
  sunProgress, owmIconUrl, dateToDayName, parseForecastHour,
  beaufortDesc, clamp,
} from './utils.js';

let useFahrenheit = false;

export function setUnit(fahrenheit) {
  useFahrenheit = fahrenheit;
}

/* ---- Helpers ---- */
const $ = id => document.getElementById(id);

function tempStr(c) {
  return formatTemp(c, useFahrenheit);
}

/* ---- Current Weather ---- */
export function renderCurrent(data) {
  const { current } = data;

  $('city-name').textContent = `${current.city}, ${current.country}`;
  $('weather-desc').textContent = current.description;
  $('temp-main').textContent = tempStr(current.temp);
  $('temp-range').textContent = `H: ${tempStr(current.temp_max)}  ·  L: ${tempStr(current.temp_min)}`;
  $('feels-like').textContent = `Feels like ${tempStr(current.feels_like)}`;

  const iconEl = $('weather-icon');
  iconEl.src = owmIconUrl(current.icon, '4x');
  iconEl.alt = current.description;

  // Stats
  $('stat-humidity').textContent = `${current.humidity}%`;
  $('stat-wind').textContent = `${current.wind_speed} m/s ${windDirection(current.wind_deg)}`;
  $('stat-pressure').textContent = `${current.pressure} hPa`;
  $('stat-visibility').textContent = formatVisibility(current.visibility);
  $('stat-clouds').textContent = `${current.clouds}%`;
  $('stat-wind-desc').textContent = beaufortDesc(current.wind_speed);

  // Wind compass
  const needle = document.querySelector('.wind-compass__needle');
  if (needle) needle.style.transform = `rotate(${current.wind_deg}deg)`;

  // Sunrise / Sunset
  const rise = formatTime(current.sunrise);
  const set  = formatTime(current.sunset);
  $('sunrise-time').textContent = rise;
  $('sunset-time').textContent  = set;
  const pct = sunProgress(current.sunrise, current.sunset);
  const sunBarFill = document.querySelector('.sun-bar__progress');
  if (sunBarFill) sunBarFill.style.width = `${pct}%`;

  // UV Index
  const uv = current.uv_index;
  const uvDesc = uvDescriptor(uv);
  $('uv-value').textContent = `${uv.toFixed(1)} — ${uvDesc.label}`;
  const uvIndicator = document.querySelector('.uv-gauge__indicator');
  if (uvIndicator) {
    const uvPct = clamp((uv / 11) * 100, 0, 100);
    uvIndicator.style.left = `${uvPct}%`;
    uvIndicator.style.borderColor = uvDesc.color;
  }
}

/* ---- Hourly Forecast ---- */
export function renderHourly(hourly) {
  const container = $('hourly-scroll');
  if (!container) return;
  container.innerHTML = '';
  hourly.forEach(h => {
    const pop = Math.round(h.pop * 100);
    const div = document.createElement('div');
    div.className = 'hourly-item';
    div.innerHTML = `
      <span class="hourly-item__time">${parseForecastHour(h.time)}</span>
      <img class="hourly-item__icon" src="${owmIconUrl(h.icon)}" alt="${h.description}" loading="lazy">
      <span class="hourly-item__temp">${tempStr(h.temp)}</span>
      ${pop > 5 ? `<span class="hourly-item__pop">💧${pop}%</span>` : ''}
    `;
    container.appendChild(div);
  });
}

/* ---- Daily Forecast ---- */
export function renderDaily(daily) {
  const container = $('daily-list');
  if (!container) return;
  container.innerHTML = '';
  daily.forEach(d => {
    const div = document.createElement('div');
    div.className = 'daily-item';
    div.innerHTML = `
      <span class="daily-item__day">${dateToDayName(d.date)}</span>
      <img class="daily-item__icon" src="${owmIconUrl(d.icon)}" alt="${d.description}" loading="lazy">
      <span class="daily-item__desc">${d.description}</span>
      <span class="daily-item__range">
        <span class="daily-item__max">${tempStr(d.temp_max)}</span>
        <span class="daily-item__min">${tempStr(d.temp_min)}</span>
      </span>
    `;
    container.appendChild(div);
  });
}

/* ---- Air Quality ---- */
export function renderAirQuality(aq) {
  const badge = $('aqi-badge');
  if (badge) {
    badge.className = `aqi-badge aqi-${aq.aqi}`;
    badge.textContent = `AQI ${aq.aqi} — ${aqiLabel(aq.aqi)}`;
  }

  const pollutants = [
    { id: 'poll-co',   label: 'CO',     value: aq.co.toFixed(1) },
    { id: 'poll-no2',  label: 'NO₂',    value: aq.no2.toFixed(1) },
    { id: 'poll-o3',   label: 'O₃',     value: aq.o3.toFixed(1) },
    { id: 'poll-pm25', label: 'PM2.5',  value: aq.pm2_5.toFixed(1) },
    { id: 'poll-pm10', label: 'PM10',   value: aq.pm10.toFixed(1) },
  ];

  pollutants.forEach(({ id, label, value }) => {
    const el = $(id);
    if (el) {
      el.querySelector('.pollutant-item__name').textContent = label;
      el.querySelector('.pollutant-item__value').textContent = `${value} µg/m³`;
    }
  });
}

/* ---- Autocomplete dropdown ---- */
export function renderAutocomplete(results, onSelect) {
  const dropdown = $('autocomplete-dropdown');
  if (!dropdown) return;

  if (!results || results.length === 0) {
    dropdown.classList.remove('visible');
    return;
  }

  dropdown.innerHTML = '';
  results.forEach(r => {
    const item = document.createElement('div');
    item.className = 'autocomplete-item';
    item.innerHTML = `
      <span class="autocomplete-item__name">${r.name}${r.state ? `, ${r.state}` : ''}</span>
      <span class="autocomplete-item__meta">${r.country}</span>
    `;
    item.addEventListener('click', () => {
      dropdown.classList.remove('visible');
      onSelect(r);
    });
    dropdown.appendChild(item);
  });

  dropdown.classList.add('visible');
}

export function hideAutocomplete() {
  const dropdown = $('autocomplete-dropdown');
  if (dropdown) dropdown.classList.remove('visible');
}

/* ---- Loading / Error states ---- */
export function showLoader() {
  $('loader').classList.add('visible');
  $('content').classList.remove('visible');
  $('error-banner').classList.remove('visible');
}

export function hideLoader() {
  $('loader').classList.remove('visible');
}

export function showContent() {
  $('content').classList.add('visible');
}

export function showError(message) {
  hideLoader();
  const el = $('error-banner');
  el.textContent = `⚠️  ${message}`;
  el.classList.add('visible');
  setTimeout(() => el.classList.remove('visible'), 6000);
}

/* ---- Update document title ---- */
export function updateTitle(city, temp) {
  document.title = `${temp} · ${city} — SkyWatch`;
}

/* ---- Last updated timestamp ---- */
export function updateLastUpdated() {
  const el = $('last-updated');
  if (el) {
    el.textContent = `Updated ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  }
}
