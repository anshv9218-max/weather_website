import sys
import os

# Ensure the project root is on the path so "backend.*" imports resolve
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from flask import Flask, render_template
from backend.routes.weather import weather_bp
from backend.routes.geocode import geocode_bp

def create_app():
    app = Flask(
        __name__,
        template_folder="../frontend/templates",
        static_folder="../frontend/static",
    )

    # Register blueprints
    app.register_blueprint(weather_bp)
    app.register_blueprint(geocode_bp)

    @app.route("/")
    def index():
        return render_template("index.html")

    return app


if __name__ == "__main__":
    application = create_app()
    application.run(debug=True, port=3000)
