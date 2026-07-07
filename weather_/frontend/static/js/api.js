/**
 * api.js — All fetch calls to the Flask backend
 */

const BASE = '';  // Same-origin Flask server

/**
 * Geocode a city name to coordinates.
 * @param {string} city
 * @returns {Promise<Array>}
 */
export async function geocodeCity(city) {
  const res = await fetch(`${BASE}/api/geocode?city=${encodeURIComponent(city)}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Geocode failed (${res.status})`);
  }
  return res.json();
}

/**
 * Fetch full weather data for a coordinate pair.
 * @param {number} lat
 * @param {number} lon
 * @returns {Promise<Object>}
 */
export async function fetchWeatherData(lat, lon) {
  const res = await fetch(`${BASE}/api/weather-data?lat=${lat}&lon=${lon}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Weather fetch failed (${res.status})`);
  }
  return res.json();
}
