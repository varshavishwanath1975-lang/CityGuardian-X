class CommunicationAgent:

    def generate_alert(self, area, risk):

        if risk == "HIGH":
            return (
                f"🚨 EMERGENCY ALERT: "
                f"{area} has HIGH risk. "
                f"Authorities notified."
            )

        elif risk == "MEDIUM":
            return (
                f"⚠ WARNING: "
                f"{area} has MEDIUM risk."
            )

        return (
            f"✅ {area} is currently safe."
        )