import requests
from backend.config import OPENWEATHER_API_KEY, BASE_URL


def get_current_weather(lat, lon):
    """Fetch current weather data for given coordinates."""
    url = f"{BASE_URL}/data/2.5/weather"
    params = {
        "lat": lat,
        "lon": lon,
        "appid": OPENWEATHER_API_KEY,
        "units": "metric",
    }
    resp = requests.get(url, params=params, timeout=10)
    resp.raise_for_status()
    return resp.json()


def get_forecast(lat, lon):
    """Fetch 5-day / 3-hour forecast data for given coordinates."""
    url = f"{BASE_URL}/data/2.5/forecast"
    params = {
        "lat": lat,
        "lon": lon,
        "appid": OPENWEATHER_API_KEY,
        "units": "metric",
    }
    resp = requests.get(url, params=params, timeout=10)
    resp.raise_for_status()
    return resp.json()


def get_uv_index(lat, lon):
    """Fetch current UV index for given coordinates."""
    url = f"{BASE_URL}/data/2.5/uvi"
    params = {
        "lat": lat,
        "lon": lon,
        "appid": OPENWEATHER_API_KEY,
    }
    resp = requests.get(url, params=params, timeout=10)
    resp.raise_for_status()
    return resp.json()
