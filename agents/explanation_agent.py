import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GOOGLE_API_KEY")

if api_key:
    genai.configure(api_key=api_key)

model = genai.GenerativeModel("gemini-2.0-flash")


class ExplanationAgent:

    def explain(self, area, risk, allocation, area_data):

        fallback = f"""
CityGuardian AI Explanation for {area}

Risk Level: {risk}

Reason:
- Traffic level is {area_data['traffic_level']}%
- Rainfall is {area_data['rainfall_mm']} mm
- Water level is {area_data['water_level_cm']} cm
- Citizen complaints are {area_data['complaints']}

Recommended Action:
- Deploy {allocation['ambulances']} ambulances
- Deploy {allocation['police']} police teams
- Deploy {allocation['rescue_teams']} rescue teams

Authorities should monitor the area, prioritize emergency response, and approve deployment if conditions continue to worsen.
"""

        try:
            prompt = f"""
You are CityGuardian AI, an emergency decision intelligence assistant.
Explain why {area} has {risk} risk and why these resources are needed:
Traffic {area_data['traffic_level']}%, rainfall {area_data['rainfall_mm']} mm,
water level {area_data['water_level_cm']} cm, complaints {area_data['complaints']}.
Resources: {allocation}.
Keep it short and clear.
"""
            response = model.generate_content(prompt)
            return response.text

        except Exception:
            return fallback