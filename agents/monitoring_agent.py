import pandas as pd

class MonitoringAgent:
    def analyze(self, df):
        alerts = []

        for _, row in df.iterrows():
            if row["traffic_level"] > 80:
                alerts.append(
                    f"{row['area']}: Heavy Traffic ({row['traffic_level']}%)"
                )

            if row["rainfall_mm"] > 50:
                alerts.append(
                    f"{row['area']}: Heavy Rain ({row['rainfall_mm']} mm)"
                )

            if row["water_level_cm"] > 60:
                alerts.append(
                    f"{row['area']}: Flood Risk"
                )

        return alerts