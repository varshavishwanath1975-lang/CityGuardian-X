class PredictionAgent:

    def predict(self, row):

        score = (
            row["traffic_level"] * 0.3 +
            row["rainfall_mm"] * 0.2 +
            row["water_level_cm"] * 0.3 +
            row["complaints"] * 0.2
        )

        if score > 80:
            return "HIGH"

        elif score > 50:
            return "MEDIUM"

        return "LOW"