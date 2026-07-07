from flask import Blueprint, request, jsonify
from backend.services.weather_service import get_current_weather, get_forecast, get_uv_index
from backend.services.air_quality_service import get_air_quality

weather_bp = Blueprint("weather", __name__)


@weather_bp.route("/api/weather-data")
def weather_data():
    """Return current weather, forecast, UV index, and AQI for a lat/lon."""
    try:
        lat = float(request.args.get("lat"))
        lon = float(request.args.get("lon"))
    except (TypeError, ValueError):
        return jsonify({"error": "Valid lat and lon parameters are required"}), 400

    try:
        current = get_current_weather(lat, lon)
        forecast = get_forecast(lat, lon)
        aqi = get_air_quality(lat, lon)

        # UV index - gracefully fall back if endpoint fails
        try:
            uv = get_uv_index(lat, lon)
            uv_value = uv.get("value", 0)
        except Exception:
            uv_value = 0

        # Build a clean daily forecast (next 5 days, one entry per day)
        daily = {}
        for item in forecast.get("list", []):
            date = item["dt_txt"].split(" ")[0]
            if date not in daily:
                daily[date] = {
                    "date": date,
                    "temp_max": item["main"]["temp_max"],
                    "temp_min": item["main"]["temp_min"],
                    "icon": item["weather"][0]["icon"],
                    "description": item["weather"][0]["description"],
                }
            else:
                daily[date]["temp_max"] = max(daily[date]["temp_max"], item["main"]["temp_max"])
                daily[date]["temp_min"] = min(daily[date]["temp_min"], item["main"]["temp_min"])

        # Hourly forecast for the next 24 hours (8 entries × 3h)
        hourly = [
            {
                "time": item["dt_txt"],
                "temp": item["main"]["temp"],
                "icon": item["weather"][0]["icon"],
                "description": item["weather"][0]["description"],
                "wind_speed": item["wind"]["speed"],
                "humidity": item["main"]["humidity"],
                "pop": item.get("pop", 0),  # probability of precipitation
            }
            for item in forecast.get("list", [])[:8]
        ]

        aqi_data = aqi.get("list", [{}])[0]
        components = aqi_data.get("components", {})

        return jsonify({
            "current": {
                "city": current.get("name"),
                "country": current["sys"].get("country"),
                "temp": current["main"]["temp"],
                "feels_like": current["main"]["feels_like"],
                "temp_min": current["main"]["temp_min"],
                "temp_max": current["main"]["temp_max"],
                "humidity": current["main"]["humidity"],
                "pressure": current["main"]["pressure"],
                "visibility": current.get("visibility", 0),
                "wind_speed": current["wind"]["speed"],
                "wind_deg": current["wind"].get("deg", 0),
                "description": current["weather"][0]["description"],
                "icon": current["weather"][0]["icon"],
                "sunrise": current["sys"]["sunrise"],
                "sunset": current["sys"]["sunset"],
                "clouds": current["clouds"]["all"],
                "uv_index": uv_value,
            },
            "hourly": hourly,
            "daily": list(daily.values())[:7],
            "air_quality": {
                "aqi": aqi_data.get("main", {}).get("aqi", 1),
                "co": components.get("co", 0),
                "no2": components.get("no2", 0),
                "o3": components.get("o3", 0),
                "pm2_5": components.get("pm2_5", 0),
                "pm10": components.get("pm10", 0),
            },
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 502
