import json
import math

from flask import (
    Flask,
    jsonify,
    render_template,
    request,
    send_from_directory
)

import osmnx as ox

from routing import DATA, calculate_route

app = Flask(__name__)

G = ox.io.load_graphml(
    DATA / "yol_agi.graphml"
)


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/data/<name>")
def data(name):

    if name not in (
        "yollar.geojson",
        "toplanma_alanlari.geojson"
    ):
        return jsonify(
            error="Dosya bulunamadı"
        ), 404

    return send_from_directory(DATA, name)


@app.post("/api/route")
def route():

    try:

        body = request.get_json()

        lat = float(body["lat"])
        lon = float(body["lon"])

        if (
            not math.isfinite(lat)
            or not math.isfinite(lon)
            or not (-90 <= lat <= 90)
            or not (-180 <= lon <= 180)
        ):
            raise ValueError(
                "Geçersiz koordinat."
            )

        closed = body.get("closed", [])

        if not isinstance(closed, list) or not all(
            isinstance(x, str) for x in closed
        ):
            raise ValueError(
                "Geçersiz kapalı yol listesi."
            )

        # Secilen toplanma alani
        target_index = body.get("target_index")

        areas = json.loads(
            (DATA / "toplanma_alanlari.geojson")
            .read_text(encoding="utf-8")
        )

        # Hedef bilgisini kontrol et
        if target_index is not None:

            if (
                type(target_index) is not int
                or target_index < 0
                or target_index >= len(areas["features"])
            ):
                raise ValueError(
                    "Geçersiz toplanma alanı."
                )

        result = calculate_route(
            G,
            areas,
            lat,
            lon,
            set(closed),
            target_index
        )

        return jsonify(result)

    except (ValueError, KeyError, TypeError) as e:

        return jsonify(
            error=str(e)
        ), 400


if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )