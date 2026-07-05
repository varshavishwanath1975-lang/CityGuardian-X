class ResourceAgent:

    def allocate(self, risk):

        if risk == "HIGH":
            return {
                "ambulances": 4,
                "police": 6,
                "rescue_teams": 3
            }

        elif risk == "MEDIUM":
            return {
                "ambulances": 2,
                "police": 3,
                "rescue_teams": 1
            }

        return {
            "ambulances": 1,
            "police": 1,
            "rescue_teams": 0
        }