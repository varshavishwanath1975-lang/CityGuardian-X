class ConversationAgent:

    def generate_conversation(self, area, risk, allocation, alert, decision):

        conversation = [
            f"🛰 Monitoring Agent: Data collected for {area}.",
            f"📊 Prediction Agent: Risk level predicted as {risk}.",
            f"🚑 Resource Agent: Recommended {allocation['ambulances']} ambulances, {allocation['police']} police teams, and {allocation['rescue_teams']} rescue teams.",
            f"📢 Communication Agent: {alert}",
            f"🧠 Supervisor Agent: {decision}"
        ]

        return conversation