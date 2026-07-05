from flask import Flask, render_template, jsonify, request
import random
import requests
from utils.data_loader import load_data

from agents.prediction_agent import PredictionAgent
from agents.resource_agent import ResourceAgent
from agents.communication_agent import CommunicationAgent
from agents.supervisor_agent import SupervisorAgent
from agents.conversation_agent import ConversationAgent
from agents.explanation_agent import ExplanationAgent
from agents.reasoning_agent import ReasoningAgent

app = Flask(__name__)


def get_live_weather(lat, lon):
    try:
        url = (
            "https://api.open-meteo.com/v1/forecast"
            f"?latitude={lat}&longitude={lon}"
            "&current=temperature_2m,precipitation,rain,relative_humidity_2m,wind_speed_10m"
        )
        response = requests.get(url, timeout=5)
        data = response.json()
        current = data.get("current", {})

        return {
            "temperature": float(current.get("temperature_2m", 25)),
            "rainfall_mm": float(current.get("rain", current.get("precipitation", 0))),
            "humidity": float(current.get("relative_humidity_2m", 60)),
            "wind_speed": float(current.get("wind_speed_10m", 5))
        }
    except Exception:
        return {
            "temperature": 25,
            "rainfall_mm": 0,
            "humidity": 60,
            "wind_speed": 5
        }


def build_analysis(row):
    predictor = PredictionAgent()
    resource = ResourceAgent()
    communicator = CommunicationAgent()
    supervisor = SupervisorAgent()
    conversation_agent = ConversationAgent()
    explanation_agent = ExplanationAgent()
    reasoning_agent = ReasoningAgent()

    risk = predictor.predict(row)
    allocation = resource.allocate(risk)
    alert = communicator.generate_alert(row["area"], risk)
    decision = supervisor.decide(risk)

    return {
        "area": row["area"],
        "lat": row.get("lat"),
        "lon": row.get("lon"),
        "risk": risk,
        "allocation": allocation,
        "alert": alert,
        "decision": decision,
        "traffic_level": int(row["traffic_level"]),
        "rainfall_mm": float(row["rainfall_mm"]),
        "water_level_cm": int(row["water_level_cm"]),
        "complaints": int(row["complaints"]),
        "temperature": float(row.get("temperature", 25)),
        "humidity": float(row.get("humidity", 60)),
        "wind_speed": float(row.get("wind_speed", 5)),
        "conversation": conversation_agent.generate_conversation(
            row["area"], risk, allocation, alert, decision
        ),
        "explanation": explanation_agent.explain(row["area"], risk, allocation, row),
        "timeline": reasoning_agent.generate(row["area"], row, risk)
    }


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/data")
def get_data():
    df = load_data()
    return jsonify(df.to_dict(orient="records"))


@app.route("/api/realtime")
def realtime():
    rows = load_data().to_dict(orient="records")
    live_rows = []

    for row in rows:
        weather = get_live_weather(row["lat"], row["lon"])

        row["rainfall_mm"] = weather["rainfall_mm"]
        row["temperature"] = weather["temperature"]
        row["humidity"] = weather["humidity"]
        row["wind_speed"] = weather["wind_speed"]

        row["traffic_level"] = random.randint(45, 100)
        row["water_level_cm"] = int(weather["rainfall_mm"] * 8 + random.randint(10, 45))
        row["complaints"] = random.randint(20, 150)

        row["emergency_score"] = int(
            row["traffic_level"] * 0.3
            + row["rainfall_mm"] * 8
            + row["water_level_cm"] * 0.3
            + row["complaints"] * 0.2
        )

        live_rows.append(row)

    return jsonify(live_rows)


@app.route("/api/analyze_location", methods=["POST"])
def analyze_location():
    data = request.json
    lat = float(data["lat"])
    lon = float(data["lon"])

    weather = get_live_weather(lat, lon)

    row = {
        "area": "Clicked Location",
        "lat": lat,
        "lon": lon,
        "traffic_level": random.randint(40, 100),
        "rainfall_mm": weather["rainfall_mm"],
        "water_level_cm": int(weather["rainfall_mm"] * 8 + random.randint(10, 50)),
        "complaints": random.randint(10, 160),
        "hospital_beds": random.randint(5, 40),
        "ambulances_available": random.randint(1, 10),
        "population_density": random.randint(5000, 16000),
        "temperature": weather["temperature"],
        "humidity": weather["humidity"],
        "wind_speed": weather["wind_speed"]
    }

    return jsonify(build_analysis(row))


@app.route("/api/decision/<area>")
def decision(area):
    df = load_data()
    row = df[df["area"] == area].iloc[0].copy().to_dict()

    weather = get_live_weather(row["lat"], row["lon"])

    row["rainfall_mm"] = weather["rainfall_mm"]
    row["temperature"] = weather["temperature"]
    row["humidity"] = weather["humidity"]
    row["wind_speed"] = weather["wind_speed"]
    row["water_level_cm"] = int(weather["rainfall_mm"] * 8 + row["water_level_cm"])

    return jsonify(build_analysis(row))


if __name__ == "__main__":
    app.run(debug=True)