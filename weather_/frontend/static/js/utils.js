/**
 * utils.js — Shared utility functions
 */

/**
 * Convert Celsius to Fahrenheit.
 * @param {number} c
 * @returns {number}
 */
export function celsiusToFahrenheit(c) {
  return (c * 9) / 5 + 32;
}

/**
 * Format a temperature value to the currently selected unit.
 * @param {number} celsius
 * @param {boolean} useFahrenheit
 * @returns {string}
 */
export function formatTemp(celsius, useFahrenheit) {
  if (useFahrenheit) {
    return `${Math.round(celsiusToFahrenheit(celsius))}°F`;
  }
  return `${Math.round(celsius)}°C`;
}

/**
 * Convert a UNIX timestamp to a human-readable time string.
 * @param {number} ts  - UNIX seconds
 * @param {string} [timezone] - optional IANA timezone
 * @returns {string}
 */
export function formatTime(ts, timezone) {
  const date = new Date(ts * 1000);
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: timezone,
  });
}

/**
 * Convert a UNIX timestamp to a short day name (Mon, Tue, ...).
 * @param {number} ts
 * @returns {string}
 */
export function formatDay(ts) {
  const date = new Date(ts * 1000);
  return date.toLocaleDateString([], { weekday: 'short' });
}

/**
 * Convert an ISO date string (YYYY-MM-DD) to a short day name.
 * @param {string} dateStr
 * @returns {string}
 */
export function dateToDayName(dateStr) {
  const d = new Date(dateStr + 'T12:00:00'); // noon to avoid DST issues
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return d.toLocaleDateString([], { weekday: 'long' });
}

/**
 * Parse the hour from "YYYY-MM-DD HH:MM:SS" dt_txt string.
 * @param {string} dtTxt
 * @returns {string}  e.g. "3 PM"
 */
export function parseForecastHour(dtTxt) {
  const parts = dtTxt.split(' ');
  const [h] = parts[1].split(':');
  const hour = parseInt(h, 10);
  if (hour === 0) return '12 AM';
  if (hour < 12) return `${hour} AM`;
  if (hour === 12) return '12 PM';
  return `${hour - 12} PM`;
}

/**
 * Map OpenWeatherMap AQI index (1-5) to a text label.
 * @param {number} aqi
 * @returns {string}
 */
export function aqiLabel(aqi) {
  const labels = ['Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
  return labels[(aqi - 1)] || 'Unknown';
}

/**
 * Map UV index value to a descriptor.
 * @param {number} uv
 * @returns {{ label: string, color: string }}
 */
export function uvDescriptor(uv) {
  if (uv < 3)  return { label: 'Low',       color: '#22c55e' };
  if (uv < 6)  return { label: 'Moderate',  color: '#a3e635' };
  if (uv < 8)  return { label: 'High',      color: '#f59e0b' };
  if (uv < 11) return { label: 'Very High', color: '#f97316' };
  return            { label: 'Extreme',    color: '#ef4444' };
}

/**
 * Convert wind speed (m/s) to Beaufort scale description.
 * @param {number} speed
 * @returns {string}
 */
export function beaufortDesc(speed) {
  if (speed < 0.5)  return 'Calm';
  if (speed < 1.6)  return 'Light air';
  if (speed < 3.4)  return 'Light breeze';
  if (speed < 5.5)  return 'Gentle breeze';
  if (speed < 8.0)  return 'Moderate breeze';
  if (speed < 10.8) return 'Fresh breeze';
  if (speed < 13.9) return 'Strong breeze';
  if (speed < 17.2) return 'Near gale';
  if (speed < 20.8) return 'Gale';
  if (speed < 24.5) return 'Strong gale';
  if (speed < 28.5) return 'Storm';
  return 'Violent storm';
}

/**
 * Convert a wind degree to a compass direction string.
 * @param {number} deg
 * @returns {string}
 */
export function windDirection(deg) {
  const dirs = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  return dirs[Math.round(deg / 22.5) % 16];
}

/**
 * Format visibility (meters) to human-readable string.
 * @param {number} meters
 * @returns {string}
 */
export function formatVisibility(meters) {
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`;
  return `${meters} m`;
}

/**
 * Debounce a function call.
 * @param {Function} fn
 * @param {number} delay
 * @returns {Function}
 */
export function debounce(fn, delay) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Clamp a number between min and max.
 * @param {number} val
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
export function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

/**
 * Calculate the sun progress percentage (0–100).
 * @param {number} sunrise - UNIX seconds
 * @param {number} sunset  - UNIX seconds
 * @returns {number}
 */
export function sunProgress(sunrise, sunset) {
  const now = Date.now() / 1000;
  if (now <= sunrise) return 0;
  if (now >= sunset)  return 100;
  return Math.round(((now - sunrise) / (sunset - sunrise)) * 100);
}

/**
 * Get OpenWeatherMap icon URL from icon code.
 * @param {string} code
 * @param {'1x'|'2x'|'4x'} [size='2x']
 * @returns {string}
 */
export function owmIconUrl(code, size = '2x') {
  return `https://openweathermap.org/img/wn/${code}@${size}.png`;
}
