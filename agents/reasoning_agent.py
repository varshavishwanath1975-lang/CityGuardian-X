class ReasoningAgent:

    def generate(self, area, area_data, risk):

        timeline = []

        timeline.append(
            f"09:00 AM | Monitoring Agent detected traffic level of {area_data['traffic_level']}%."
        )

        timeline.append(
            f"09:01 AM | Rainfall reached {area_data['rainfall_mm']} mm."
        )

        timeline.append(
            f"09:02 AM | Water level measured at {area_data['water_level_cm']} cm."
        )

        timeline.append(
            f"09:03 AM | Prediction Agent classified emergency risk as {risk}."
        )

        timeline.append(
            f"09:04 AM | Resource Agent calculated optimal deployment."
        )

        timeline.append(
            f"09:05 AM | Supervisor Agent approved emergency response."
        )

        return timeline