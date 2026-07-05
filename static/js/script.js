let selectedArea = "";
let liveInterval = null;
let liveMarkers = [];

let map = L.map('map').setView([12.9716, 77.5946], 11);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap'
}).addTo(map);

function getColor(risk) {
    if (risk === "HIGH") return "red";
    if (risk === "MEDIUM") return "orange";
    return "green";
}

function scoreToRisk(score) {
    if (score > 80) return "HIGH";
    if (score > 50) return "MEDIUM";
    return "LOW";
}

function clearLiveMarkers() {
    liveMarkers.forEach(marker => map.removeLayer(marker));
    liveMarkers = [];
}

async function loadInitialMap() {
    const response = await fetch("/api/data");
    const data = await response.json();

    data.forEach(row => {
        const risk = scoreToRisk(row.emergency_score);
        const color = getColor(risk);

        const marker = L.circleMarker([row.lat, row.lon], {
            radius: 14,
            color: color,
            fillColor: color,
            fillOpacity: 0.9
        }).addTo(map);

        marker.bindPopup(`<b>${row.area}</b><br>${risk} Risk`);
        liveMarkers.push(marker);
    });
}

async function startLiveMode() {
    addAgentMessage("📡 REALTIME_ENGINE → Real-time monitoring activated");

    if (liveInterval) clearInterval(liveInterval);

    await updateLiveMap();
    liveInterval = setInterval(updateLiveMap, 10000);
}

async function updateLiveMap() {
    const response = await fetch("/api/realtime");
    const data = await response.json();

    clearLiveMarkers();

    data.forEach(row => {
        const risk = scoreToRisk(row.emergency_score);
        const color = getColor(risk);

        const marker = L.circleMarker([row.lat, row.lon], {
            radius: risk === "HIGH" ? 19 : 14,
            color: color,
            fillColor: color,
            fillOpacity: 0.9
        }).addTo(map);

        marker.bindPopup(`
            <b>${row.area}</b><br>
            ${risk} Risk<br>
            Rain: ${row.rainfall_mm} mm<br>
            Temp: ${row.temperature}°C<br>
            Humidity: ${row.humidity}%<br>
            Traffic: ${row.traffic_level}%
        `);

        liveMarkers.push(marker);
    });

    updateKPIs();
    updateGaugeAndConfidence();

    addAgentMessage("🌦 WEATHER_AGENT → Live weather updated");
    addAgentMessage("🧠 PREDICTION_AGENT → Risk scores recalculated");
}

map.on("click", async function(e) {
    const lat = e.latlng.lat.toFixed(5);
    const lon = e.latlng.lng.toFixed(5);

    const response = await fetch("/api/analyze_location", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({lat: lat, lon: lon})
    });

    const data = await response.json();
    renderDecision(data);

    const color = getColor(data.risk);

    const marker = L.circleMarker([lat, lon], {
        radius: 20,
        color: color,
        fillColor: color,
        fillOpacity: 0.95
    }).addTo(map);

    marker.bindPopup(`<b>Clicked Location</b><br>${data.risk} Risk`).openPopup();
    liveMarkers.push(marker);
});

async function getDecision() {
    const area = document.getElementById("areaSelect").value;

    const response = await fetch(`/api/decision/${area}`);
    const data = await response.json();

    renderDecision(data);

    const response2 = await fetch("/api/data");
    const cityData = await response2.json();
    const selected = cityData.find(x => x.area === area);

    if (selected) map.setView([selected.lat, selected.lon], 13);
}

function renderDecision(data) {
    selectedArea = data.area;

    let riskClass = "risk-low";
    if(data.risk === "HIGH") riskClass = "risk-high";
    if(data.risk === "MEDIUM") riskClass = "risk-medium";

    document.getElementById("decisionResult").innerHTML = `
        <h4>Area: ${data.area}</h4>
        <h2 class="${riskClass}">${data.risk} RISK</h2>

        <span class="weather-chip">🌧 Rain: ${data.rainfall_mm} mm</span>
        <span class="weather-chip">🌡 Temp: ${data.temperature}°C</span>
        <span class="weather-chip">💧 Humidity: ${data.humidity}%</span>
        <span class="weather-chip">🌬 Wind: ${data.wind_speed} km/h</span>

        <hr>

        <p><b>Traffic:</b> ${data.traffic_level}%</p>
        <p><b>Water Level:</b> ${data.water_level_cm} cm</p>
        <p><b>Complaints:</b> ${data.complaints}</p>
        <p><b>Decision:</b> ${data.decision}</p>
        <p><b>Alert:</b> ${data.alert}</p>

        <h5>🚑 Resource Deployment</h5>
        <p>Ambulances: ${data.allocation.ambulances}</p>
        <p>Police Teams: ${data.allocation.police}</p>
        <p>Rescue Teams: ${data.allocation.rescue_teams}</p>
    `;

    document.getElementById("timeline").innerHTML =
        data.timeline.map(step => `<p>${step}</p>`).join("");

    document.getElementById("explanation").innerHTML = `
        <h5>🤖 CITYGUARDIAN-X LIVE ANALYSIS</h5>
        <p>${data.explanation.replaceAll("\n", "<br>")}</p>
        <hr>
        <p><b>Weather Source:</b> Open-Meteo Live Weather API</p>
        <p><b>Expected Response Improvement:</b> 73%</p>
    `;

    updateGaugeByRisk(data.risk);

    addAgentMessage(`🛰 MONITORING_AGENT → Data collected for ${data.area}`);
    addAgentMessage(`🧠 PREDICTION_AGENT → Risk level predicted as ${data.risk}`);
    addAgentMessage(`🚑 RESOURCE_AGENT → ${data.allocation.ambulances} ambulances allocated`);
    addAgentMessage(`👨‍💼 SUPERVISOR_AGENT → ${data.decision}`);
}

function approveAction() {
    if(selectedArea === "") {
        document.getElementById("approval").innerHTML =
            `<p>Please analyze an area first.</p>`;
        return;
    }

    document.getElementById("approval").innerHTML =
        `<p>✅ Emergency action approved for ${selectedArea}. Response teams notified.</p>`;
}

const agentMessages = [
    "🌦 WEATHER_AGENT → Live weather updated",
    "🚦 TRAFFIC_AGENT → Congestion recalculated",
    "📢 CITIZEN_AGENT → Complaint signals analyzed",
    "🧠 PREDICTION_AGENT → Emergency risk updated",
    "🚑 RESOURCE_AGENT → Resource allocation optimized",
    "👨‍💼 SUPERVISOR_AGENT → Awaiting human approval",
    "📡 MONITOR_AGENT → City sensors synchronized"
];

function addAgentMessage(message) {
    const terminal = document.getElementById("agents");
    const now = new Date().toLocaleTimeString();

    const div = document.createElement("div");
    div.className = "live-agent";
    div.innerHTML = `<span class="timestamp">[${now}]</span> ${message} <span class="cursor">█</span>`;

    terminal.prepend(div);

    while(terminal.children.length > 12) {
        terminal.removeChild(terminal.lastChild);
    }
}

function simulateAgentConversation() {
    const random = agentMessages[Math.floor(Math.random() * agentMessages.length)];
    addAgentMessage(random);
}

function updateKPIs() {
    document.getElementById("kpiAlerts").innerText = Math.floor(Math.random() * 10) + 22;
    document.getElementById("kpiUnits").innerText = Math.floor(Math.random() * 10) + 52;
    document.getElementById("kpiCitizens").innerText = Math.floor(Math.random() * 200) + 1200;
    document.getElementById("kpiBoost").innerText = (Math.floor(Math.random() * 15) + 70) + "%";
}

function updateGaugeByRisk(risk) {
    let severity = 65;

    if (risk === "HIGH") severity = Math.floor(Math.random() * 10) + 88;
    else if (risk === "MEDIUM") severity = Math.floor(Math.random() * 10) + 72;
    else severity = Math.floor(Math.random() * 10) + 50;

    const confidence = Math.floor(Math.random() * 10) + 88;

    document.getElementById("severityValue").innerText = severity + "%";
    document.querySelector(".gauge").style.background =
        `conic-gradient(#38bdf8 ${severity}%, #020617 0)`;

    document.getElementById("confidenceValue").innerText = confidence + "%";

    const label = document.getElementById("severityLabel");

    if(severity > 85){
        label.innerText = "CRITICAL RISK";
        label.style.color = "#fb7185";
    }
    else if(severity > 70){
        label.innerText = "ELEVATED RISK";
        label.style.color = "#facc15";
    }
    else{
        label.innerText = "CONTROLLED RISK";
        label.style.color = "#22c55e";
    }
}

function updateGaugeAndConfidence(){
    const severity = Math.floor(Math.random() * 25) + 65;
    const confidence = Math.floor(Math.random() * 10) + 88;

    document.getElementById("severityValue").innerText = severity + "%";
    document.querySelector(".gauge").style.background =
        `conic-gradient(#38bdf8 ${severity}%, #020617 0)`;

    document.getElementById("confidenceValue").innerText = confidence + "%";

    const label = document.getElementById("severityLabel");

    if(severity > 85){
        label.innerText = "CRITICAL RISK";
        label.style.color = "#fb7185";
    }
    else if(severity > 70){
        label.innerText = "ELEVATED RISK";
        label.style.color = "#facc15";
    }
    else{
        label.innerText = "CONTROLLED RISK";
        label.style.color = "#22c55e";
    }
}

loadInitialMap();
simulateAgentConversation();
updateGaugeAndConfidence();

setInterval(simulateAgentConversation, 2500);
setInterval(updateKPIs, 4000);
setInterval(updateGaugeAndConfidence, 4000);