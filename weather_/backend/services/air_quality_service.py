import requests
from backend.config import OPENWEATHER_API_KEY, BASE_URL


def get_air_quality(lat, lon):
    """Fetch current air quality (AQI + pollutants) for given coordinates."""
    url = f"{BASE_URL}/data/2.5/air_pollution"
    params = {
        "lat": lat,
        "lon": lon,
        "appid": OPENWEATHER_API_KEY,
    }
    resp = requests.get(url, params=params, timeout=10)
    resp.raise_for_status()
    return resp.json()
