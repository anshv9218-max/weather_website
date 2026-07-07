import requests
from flask import Blueprint, request, jsonify
from backend.config import OPENWEATHER_API_KEY, BASE_URL

geocode_bp = Blueprint("geocode", __name__)


@geocode_bp.route("/api/geocode")
def geocode():
    """Convert a city name to lat/lon using OpenWeatherMap Geocoding API."""
    city = request.args.get("city", "").strip()
    if not city:
        return jsonify({"error": "city parameter is required"}), 400

    url = f"{BASE_URL}/geo/1.0/direct"
    params = {
        "q": city,
        "limit": 5,
        "appid": OPENWEATHER_API_KEY,
    }
    try:
        resp = requests.get(url, params=params, timeout=10)
        resp.raise_for_status()
        data = resp.json()
        if not data:
            return jsonify({"error": "City not found"}), 404
        results = [
            {
                "name": item.get("name"),
                "country": item.get("country"),
                "state": item.get("state", ""),
                "lat": item.get("lat"),
                "lon": item.get("lon"),
            }
            for item in data
        ]
        return jsonify(results)
    except requests.RequestException as e:
        return jsonify({"error": str(e)}), 502
