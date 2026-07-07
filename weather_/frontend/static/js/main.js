/**
 * main.js — App entry point: wires together API, UI, and background engine
 */

import { geocodeCity, fetchWeatherData } from './api.js';
import {
  renderCurrent, renderHourly, renderDaily, renderAirQuality,
  renderAutocomplete, hideAutocomplete,
  showLoader, hideLoader, showContent, showError,
  setUnit, updateTitle, updateLastUpdated,
} from './ui.js';
import { updateBackground, startBgEngine } from './bg-engine.js';
import { debounce, formatTemp } from './utils.js';

/* ---- State ---- */
let currentCoords = null;
let useFahrenheit = false;
let lastData = null;

/* ---- DOM refs ---- */
const searchInput   = document.getElementById('search-input');
const searchForm    = document.getElementById('search-form');
const locateBtn     = document.getElementById('locate-btn');
const unitToggle    = document.getElementById('unit-toggle');

/* ---- Boot ---- */
startBgEngine();

/* ---- Unit toggle ---- */
if (unitToggle) {
  unitToggle.addEventListener('change', () => {
    useFahrenheit = unitToggle.checked;
    setUnit(useFahrenheit);
    if (lastData) {
      renderCurrent(lastData);
      renderHourly(lastData.hourly);
      renderDaily(lastData.daily);
      updateTitle(
        `${lastData.current.city}`,
        formatTemp(lastData.current.temp, useFahrenheit)
      );
    }
  });
}

/* ---- Load weather by coordinates ---- */
async function loadWeather(lat, lon) {
  showLoader();
  try {
    const data = await fetchWeatherData(lat, lon);
    lastData = data;
    currentCoords = { lat, lon };

    setUnit(useFahrenheit);
    renderCurrent(data);
    renderHourly(data.hourly);
    renderDaily(data.daily);
    renderAirQuality(data.air_quality);
    updateBackground(data.current.icon, data.current.description);
    updateTitle(data.current.city, formatTemp(data.current.temp, useFahrenheit));
    updateLastUpdated();

    hideLoader();
    showContent();
  } catch (err) {
    showError(err.message || 'Failed to load weather data.');
  }
}

/* ---- Search ---- */
async function handleSearch(query) {
  const city = (query || searchInput.value).trim();
  if (!city) return;

  hideAutocomplete();
  showLoader();

  try {
    const results = await geocodeCity(city);
    if (!results || results.length === 0) throw new Error('City not found. Try a different name.');
    const { lat, lon } = results[0];
    searchInput.value = results[0].name + (results[0].country ? `, ${results[0].country}` : '');
    await loadWeather(lat, lon);
  } catch (err) {
    showError(err.message);
  }
}

if (searchForm) {
  searchForm.addEventListener('submit', e => {
    e.preventDefault();
    handleSearch();
  });
}

/* ---- Autocomplete ---- */
const fetchSuggestions = debounce(async (query) => {
  if (!query || query.length < 2) {
    hideAutocomplete();
    return;
  }
  try {
    const results = await geocodeCity(query);
    renderAutocomplete(results, (selected) => {
      searchInput.value = selected.name + (selected.country ? `, ${selected.country}` : '');
      loadWeather(selected.lat, selected.lon);
    });
  } catch {
    hideAutocomplete();
  }
}, 350);

if (searchInput) {
  searchInput.addEventListener('input', (e) => {
    fetchSuggestions(e.target.value);
  });

  // Hide autocomplete on outside click
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#search-form')) {
      hideAutocomplete();
    }
  });

  // Keyboard navigation for autocomplete
  searchInput.addEventListener('keydown', (e) => {
    const dropdown = document.getElementById('autocomplete-dropdown');
    if (!dropdown || !dropdown.classList.contains('visible')) return;
    const items = dropdown.querySelectorAll('.autocomplete-item');
    const focused = dropdown.querySelector('.autocomplete-item:focus');
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!focused) items[0]?.focus();
      else {
        const idx = Array.from(items).indexOf(focused);
        items[idx + 1]?.focus();
      }
    }
    if (e.key === 'Escape') hideAutocomplete();
  });
}

/* ---- Geolocation ---- */
if (locateBtn) {
  locateBtn.addEventListener('click', () => {
    if (!navigator.geolocation) {
      showError('Geolocation is not supported by your browser.');
      return;
    }
    locateBtn.style.animation = 'spin 1s linear infinite';
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        locateBtn.style.animation = '';
        loadWeather(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        locateBtn.style.animation = '';
        showError(`Location error: ${err.message}`);
      },
      { timeout: 10000 }
    );
  });
}

/* ---- Auto-refresh every 10 minutes ---- */
setInterval(() => {
  if (currentCoords) {
    loadWeather(currentCoords.lat, currentCoords.lon);
  }
}, 10 * 60 * 1000);

/* ---- Persist coords + city name after every successful load ---- */
function saveLocation(lat, lon, name) {
  try {
    localStorage.setItem('skywatch_last_city', JSON.stringify({ lat, lon, name }));
  } catch { /* ignore */ }
}

/* ---- Enhanced loadWeather — saves location after success ---- */
const _origLoadWeather = loadWeather;
async function loadWeatherAndSave(lat, lon, cityName) {
  await loadWeather(lat, lon);
  // After load, persist whatever the API returned as city name (or fallback)
  if (lastData) {
    const name = cityName || `${lastData.current.city}, ${lastData.current.country}`;
    if (searchInput && !searchInput.value) searchInput.value = name;
    saveLocation(lat, lon, name);
  }
}

/* ---- Auto-load on page open ---- */
function autoLoad() {
  if (!navigator.geolocation) {
    // No geolocation — fall back to saved city
    loadFromStorage();
    return;
  }

  // Show a subtle loading state while waiting for permission
  showLoader();

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      // Permission granted — load by GPS coords
      const { latitude: lat, longitude: lon } = pos.coords;
      loadWeather(lat, lon).then(() => {
        if (lastData) {
          const name = `${lastData.current.city}, ${lastData.current.country}`;
          searchInput.value = name;
          saveLocation(lat, lon, name);
        }
      });
    },
    () => {
      // Permission denied or error — silently fall back to saved city
      loadFromStorage();
    },
    { timeout: 8000, maximumAge: 5 * 60 * 1000 } // accept a cached fix up to 5 min old
  );
}

function loadFromStorage() {
  const savedCity = localStorage.getItem('skywatch_last_city');
  if (savedCity) {
    try {
      const { lat, lon, name } = JSON.parse(savedCity);
      searchInput.value = name;
      loadWeather(lat, lon);
      return;
    } catch { /* ignore */ }
  }
  // Nothing saved — just hide loader, let user search manually
  hideLoader();
}

// Kick off auto-load when the page opens
autoLoad();
