class SupervisorAgent:

    def decide(self, risk):

        if risk == "HIGH":
            return "APPROVED: Immediate action required"

        elif risk == "MEDIUM":
            return "MONITOR CLOSELY"

        return "NO ACTION REQUIRED"