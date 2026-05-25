const patients = [
  {
    id: "p1",
    name: "Nadia El Amrani",
    age: 62,
    conditions: ["diabete type 2", "hypertension", "insuffisance cardiaque"],
    allergies: ["AINS"],
    meds: ["Metformine", "Bisoprolol", "Furosemide"],
    renal: 48,
    vitals: {
      glycemie: 1.92,
      tension: 151,
      spo2: 94,
      rythme: 104,
      poids: 82.4,
      sommeil: 5.2,
      activite: 3100,
      temperature: 37.2
    },
    history: [58, 61, 63, 66, 70, 72, 76, 79, 82, 80, 77, 74]
  },
  {
    id: "p2",
    name: "Youssef Benali",
    age: 47,
    conditions: ["asthme", "obesite", "apnee du sommeil"],
    allergies: ["penicilline"],
    meds: ["Salbutamol", "CPAP"],
    renal: 82,
    vitals: {
      glycemie: 1.08,
      tension: 134,
      spo2: 91,
      rythme: 96,
      poids: 97.8,
      sommeil: 4.7,
      activite: 4200,
      temperature: 36.9
    },
    history: [36, 39, 42, 45, 49, 51, 55, 52, 50, 48, 47, 46]
  },
  {
    id: "p3",
    name: "Amina Idrissi",
    age: 71,
    conditions: ["fibrillation auriculaire", "insuffisance renale chronique"],
    allergies: ["iode"],
    meds: ["Warfarine", "Ramipril"],
    renal: 34,
    vitals: {
      glycemie: 1.22,
      tension: 143,
      spo2: 96,
      rythme: 118,
      poids: 68.2,
      sommeil: 6.1,
      activite: 2600,
      temperature: 36.8
    },
    history: [64, 68, 72, 75, 78, 84, 88, 86, 83, 81, 79, 77]
  },
  {
    id: "p4",
    name: "Karim Mansouri",
    age: 39,
    conditions: ["diabete type 1"],
    allergies: [],
    meds: ["Insuline rapide", "Insuline basale"],
    renal: 94,
    vitals: {
      glycemie: 0.62,
      tension: 121,
      spo2: 98,
      rythme: 78,
      poids: 74.1,
      sommeil: 7.3,
      activite: 8700,
      temperature: 36.7
    },
    history: [24, 25, 28, 34, 31, 29, 26, 23, 20, 18, 22, 27]
  }
];

const state = {
  selectedId: "p1",
  alerts: [],
  events: [
    "ECG portable synchronise avec le dossier medical.",
    "Pharmacie robotisee: 18 doses preparees sans anomalie.",
    "Laboratoire: potassium disponible pour Nadia El Amrani.",
    "Teleconsultation confirmee pour Youssef Benali."
  ],
  timeline: [
    ["08:30", "Controle glycemie et tension a domicile", "Patient"],
    ["10:00", "Synthese IA envoyee au cardiologue", "IA"],
    ["14:15", "Teleconsultation priorisee", "Medecin"],
    ["18:00", "Verification observance et effets indesirables", "Suivi"]
  ],
  tasks: [
    ["Transport prelevements vers laboratoire", "Robot L-04", 82],
    ["Livraison medicaments unite cardiologie", "Robot P-11", 91],
    ["Assistance mobilite chambre 304", "Cobot A-02", 67],
    ["Inventaire pharmacie automatisee", "Robot S-08", 54]
  ],
  interop: [
    ["Objets connectes", "FHIR + passerelle IoT", 96],
    ["Laboratoires", "Resultats biologiques normalises", 89],
    ["Pharmacies", "Prescription et stock synchronises", 84],
    ["Hopitaux", "Dossier patient partage", 78]
  ]
};

const $ = (selector) => document.querySelector(selector);

function getPatient() {
  return patients.find((patient) => patient.id === state.selectedId);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function riskFor(patient) {
  const v = patient.vitals;
  let risk = 12;
  risk += (patient.age - 35) * 0.45;
  risk += patient.conditions.length * 8;
  risk += v.glycemie > 1.8 ? 16 : v.glycemie < 0.7 ? 20 : 3;
  risk += v.tension > 145 ? 12 : v.tension > 130 ? 6 : 0;
  risk += v.spo2 < 93 ? 15 : v.spo2 < 95 ? 7 : 0;
  risk += v.rythme > 110 ? 17 : v.rythme > 95 ? 8 : 0;
  risk += v.sommeil < 5.5 ? 7 : 0;
  risk += v.activite < 3500 ? 7 : 0;
  risk += patient.renal < 45 ? 10 : patient.renal < 60 ? 5 : 0;
  return Math.round(clamp(risk, 4, 96));
}

function riskColor(score) {
  if (score >= 75) return "var(--red)";
  if (score >= 50) return "var(--amber)";
  return "var(--green)";
}

function levelFor(score) {
  if (score >= 75) return ["Critique", "danger"];
  if (score >= 50) return ["Eleve", "warn"];
  return ["Controle", ""];
}

function init() {
  $("#patientSelect").innerHTML = patients
    .map((patient) => `<option value="${patient.id}">${patient.name}</option>`)
    .join("");
  $("#patientSelect").value = state.selectedId;

  $("#navList").addEventListener("click", (event) => {
    const button = event.target.closest(".nav-item");
    if (!button) return;
    showView(button.dataset.view);
  });

  $("#patientSelect").addEventListener("change", (event) => {
    state.selectedId = event.target.value;
    toast(`Patient actif: ${getPatient().name}`);
    render();
  });

  $("#simulateBtn").addEventListener("click", simulateMeasurement);
  $("#intensifyBtn").addEventListener("click", () => {
    const patient = getPatient();
    state.events.unshift(`Surveillance renforcee activee pour ${patient.name}: frequence capteurs x2.`);
    toast("Surveillance renforcee activee");
    render();
  });
  $("#analyzeSymptomsBtn").addEventListener("click", analyzeSymptoms);
  $("#triageForm").addEventListener("submit", evaluateTriage);
  $("#scheduleBtn").addEventListener("click", scheduleTelemed);
  $("#medForm").addEventListener("submit", verifyMedication);
  $("#exportBtn").addEventListener("click", () => {
    renderClinicalSummary(true);
    toast("Synthese clinique generee");
  });

  render();
}

function showView(id) {
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === id));
  document.querySelectorAll(".view").forEach((view) => view.classList.toggle("active", view.id === id));
  if (id === "patient") drawTrend();
}

function render() {
  updateAlerts();
  renderOverview();
  renderPatient();
  renderAI();
  renderTelemed();
  renderHospital();
  renderSecurity();
  renderRecords();
  drawTrend();
}

function updateAlerts() {
  state.alerts = patients
    .map((patient) => {
      const score = riskFor(patient);
      const [label, kind] = levelFor(score);
      let message = "Patient stable sous suivi continu.";
      if (patient.vitals.glycemie > 1.8) message = "Hyperglycemie persistante detectee.";
      if (patient.vitals.glycemie < 0.7) message = "Risque d'hypoglycemie immediate.";
      if (patient.vitals.rythme > 110) message = "Arythmie ou tachycardie probable.";
      if (patient.vitals.spo2 < 93) message = "Desaturation a surveiller en priorite.";
      return { patient, score, label, kind, message };
    })
    .filter((alert) => alert.score >= 48)
    .sort((a, b) => b.score - a.score);

  $("#alertStrip").innerHTML = state.alerts.slice(0, 2).map((alert) => `
    <article class="alert-card ${alert.kind === "danger" ? "high" : ""}">
      <span class="alert-dot" aria-hidden="true"></span>
      <div>
        <strong>${alert.patient.name}: ${alert.message}</strong>
        <p>Score IA ${alert.score}% - niveau ${alert.label}. Validation medicale requise.</p>
      </div>
      <span class="tag ${alert.kind}">${alert.label}</span>
    </article>
  `).join("");
}

function renderOverview() {
  const risks = patients.map(riskFor);
  const avg = Math.round(risks.reduce((sum, value) => sum + value, 0) / risks.length);
  $("#patientsCount").textContent = patients.length;
  $("#avgRisk").textContent = `${avg}%`;
  $("#openAlerts").textContent = state.alerts.length;
  $("#automationScore").textContent = "87%";
  $("#healthMeter").style.width = `${100 - Math.max(0, state.alerts.length - 1) * 8}%`;
  $("#systemHealth").textContent = state.alerts.some((alert) => alert.score > 80) ? "Sous tension" : "Operationnel";

  $("#priorityList").innerHTML = [...patients]
    .sort((a, b) => riskFor(b) - riskFor(a))
    .map((patient) => {
      const score = riskFor(patient);
      const [label, kind] = levelFor(score);
      return `
        <div class="priority-item">
          <div>
            <strong>${patient.name}</strong>
            <p>${patient.conditions.join(", ")}</p>
          </div>
          <span class="tag ${kind}">${score}%</span>
        </div>
      `;
    })
    .join("");

  $("#eventFeed").innerHTML = state.events.slice(0, 6).map((event) => `
    <div class="event-item">
      <strong>${new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</strong>
      <p>${event}</p>
    </div>
  `).join("");
}

function renderPatient() {
  const patient = getPatient();
  const score = riskFor(patient);
  $("#patientName").textContent = `${patient.name}, ${patient.age} ans`;
  $("#patientSummary").textContent = `${patient.conditions.join(", ")}. Traitements: ${patient.meds.join(", ")}.`;
  $("#riskScore").textContent = `${score}%`;
  const gauge = document.querySelector(".risk-gauge");
  gauge.style.setProperty("--risk", score);
  gauge.style.setProperty("--risk-color", riskColor(score));

  const vitals = [
    ["Glycemie", `${patient.vitals.glycemie.toFixed(2)} g/L`, patient.vitals.glycemie > 1.8 || patient.vitals.glycemie < 0.7 ? "Hors cible" : "Cible"],
    ["Tension", `${patient.vitals.tension} mmHg`, patient.vitals.tension > 145 ? "Elevee" : "Controlee"],
    ["SpO2", `${patient.vitals.spo2}%`, patient.vitals.spo2 < 93 ? "Alerte" : "Stable"],
    ["Rythme", `${patient.vitals.rythme} bpm`, patient.vitals.rythme > 110 ? "Rapide" : "Normal"],
    ["Poids", `${patient.vitals.poids.toFixed(1)} kg`, "Balance connectee"],
    ["Sommeil", `${patient.vitals.sommeil.toFixed(1)} h`, patient.vitals.sommeil < 5.5 ? "Insuffisant" : "Correct"],
    ["Activite", `${patient.vitals.activite} pas`, patient.vitals.activite < 3500 ? "Faible" : "Active"],
    ["Temperature", `${patient.vitals.temperature.toFixed(1)} C`, "Normale"]
  ];
  $("#vitalsGrid").innerHTML = vitals.map(([label, value, status]) => `
    <div class="vital-card">
      <span class="eyebrow">${label}</span>
      <strong>${value}</strong>
      <small>${status}</small>
    </div>
  `).join("");
}

function renderAI() {
  const patient = getPatient();
  const score = riskFor(patient);
  const rows = [
    ["Risque cardiovasculaire 72h", score, riskColor(score)],
    ["Risque therapeutique", medicationRisk(patient), riskColor(medicationRisk(patient))],
    ["Observance probable", clamp(100 - Math.abs(patient.vitals.activite - 6500) / 140, 28, 92), "var(--blue)"],
    ["Risque metabolique", clamp(patient.vitals.glycemie * 38, 20, 92), "var(--violet)"]
  ];
  $("#riskBreakdown").innerHTML = rows.map(([label, value, color]) => `
    <div class="risk-row">
      <header><span>${label}</span><span>${Math.round(value)}%</span></header>
      <div class="bar"><span style="width:${Math.round(value)}%; --bar-color:${color}"></span></div>
    </div>
  `).join("");

  const plan = buildCarePlan(patient);
  $("#carePlan").innerHTML = plan.map((item) => `
    <div class="plan-item">
      <strong>${item.title}</strong>
      <p>${item.text}</p>
    </div>
  `).join("");
}

function medicationRisk(patient) {
  let risk = 20 + patient.meds.length * 6;
  if (patient.renal < 45) risk += 22;
  if (patient.allergies.length) risk += 10;
  if (patient.meds.includes("Warfarine")) risk += 12;
  return clamp(risk, 10, 94);
}

function buildCarePlan(patient) {
  const plan = [
    { title: "Decision humaine conservee", text: "Les recommandations restent a valider par le medecin superviseur." },
    { title: "Synthese automatique", text: `Priorites: ${patient.conditions.join(", ")}; fonction renale ${patient.renal} ml/min.` }
  ];
  if (patient.vitals.glycemie > 1.8) plan.push({ title: "Diabete", text: "Revoir alimentation, observance et dose selon protocole local." });
  if (patient.vitals.glycemie < 0.7) plan.push({ title: "Hypoglycemie", text: "Alerte immediate, resucrage selon protocole et verification du schema insulinique." });
  if (patient.vitals.tension > 145) plan.push({ title: "Hypertension", text: "Controle tensionnel rapproche et recherche d'interactions ou de surcharge hydrosodee." });
  if (patient.vitals.rythme > 110) plan.push({ title: "Rythme cardiaque", text: "ECG recommande et triage cardiologique si symptomes associes." });
  if (patient.vitals.spo2 < 93) plan.push({ title: "Respiration", text: "Teleconsultation prioritaire et controle saturation dans les 30 minutes." });
  return plan;
}

function analyzeSymptoms() {
  const text = $("#symptomInput").value.trim().toLowerCase();
  const patient = getPatient();
  let urgency = "moderee";
  const flags = [];
  if (text.includes("douleur") || text.includes("thorac") || text.includes("essoufflement")) flags.push("signes cardio-respiratoires");
  if (text.includes("palpitation") || text.includes("tachy")) flags.push("rythme potentiellement instable");
  if (text.includes("fatigue") || text.includes("oedeme") || text.includes("poids")) flags.push("suspicion de decompensation");
  if (flags.length >= 2 || riskFor(patient) > 75) urgency = "elevee";
  if (!text) {
    $("#aiOutput").innerHTML = "<strong>Aucune donnee saisie.</strong><p>Ajoute des symptomes pour produire une synthese de pre-consultation.</p>";
    return;
  }
  $("#aiOutput").innerHTML = `
    <strong>Priorite ${urgency}</strong>
    <p>Hypotheses a discuter: ${flags.length ? flags.join(", ") : "evolution non specifique a contextualiser avec le dossier"}.</p>
    <p>Resume IA: patient ${patient.age} ans, ${patient.conditions.join(", ")}, risque actuel ${riskFor(patient)}%.</p>
    <p>Action: preparer teleconsultation, verifier constantes recentes et laisser la decision finale au clinicien.</p>
  `;
}

function renderTelemed() {
  $("#telemedTimeline").innerHTML = state.timeline.map(([time, action, owner]) => `
    <div class="timeline-item">
      <span class="time-dot"></span>
      <div><strong>${time} - ${action}</strong><p>${owner}</p></div>
      <span class="tag">${owner}</span>
    </div>
  `).join("");
  if (!$("#triageResult").innerHTML.trim()) {
    $("#triageResult").innerHTML = "<strong>Triage pret.</strong><p>Choisis un motif, l'intensite et le message patient pour estimer la priorite.</p>";
  }
}

function evaluateTriage(event) {
  event.preventDefault();
  const reason = $("#triageReason").value;
  const intensity = Number($("#triageIntensity").value);
  const patient = getPatient();
  const score = clamp(riskFor(patient) * 0.55 + intensity * 6, 10, 98);
  const urgent = score >= 72 || reason === "Douleur thoracique";
  $("#triageResult").innerHTML = `
    <strong>${urgent ? "Priorite urgente" : "Priorite programmee"} - ${Math.round(score)}%</strong>
    <p>Motif: ${reason}. Le systeme prepare une synthese du dossier, les constantes recentes et les interactions medicamenteuses.</p>
    <p>Orientation: ${urgent ? "teleconsultation rapide avec alerte medecin" : "consultation distante planifiee avec suivi IoT"}.</p>
  `;
  state.events.unshift(`Triage IA realise pour ${patient.name}: ${Math.round(score)}% de priorite.`);
  renderOverview();
}

function scheduleTelemed() {
  const patient = getPatient();
  state.timeline.unshift(["Maintenant", `Teleconsultation creee pour ${patient.name}`, "Coordination"]);
  state.events.unshift(`Nouvelle teleconsultation programmee pour ${patient.name}.`);
  toast("Teleconsultation ajoutee au planning");
  render();
}

function renderHospital() {
  $("#robotTasks").innerHTML = state.tasks.map(([task, robot, priority]) => `
    <div class="task-item">
      <span class="task-dot" style="background:${priority > 85 ? "var(--red)" : priority > 70 ? "var(--amber)" : "var(--green)"}"></span>
      <div><strong>${task}</strong><p>${robot}</p></div>
      <span class="tag ${priority > 85 ? "danger" : priority > 70 ? "warn" : ""}">${priority}%</span>
    </div>
  `).join("");

  $("#interopGrid").innerHTML = state.interop.map(([name, desc, score]) => `
    <div class="interop-item">
      <strong>${name}</strong>
      <p>${desc}</p>
      <div class="bar"><span style="width:${score}%; --bar-color:${score > 85 ? "var(--green)" : "var(--blue)"}"></span></div>
    </div>
  `).join("");
}

function renderSecurity() {
  if (!$("#medVerdict").innerHTML.trim()) {
    $("#medVerdict").innerHTML = "<strong>En attente de prescription.</strong><p>Selectionne un medicament pour verifier allergies, interactions, rein et dose.</p>";
  }
  const checks = [
    ["Allergies", "Comparaison avec le dossier patient"],
    ["Interactions", "Croisement avec les traitements actifs"],
    ["Fonction renale", "Adaptation selon clairance estimee"],
    ["Surdosage", "Controle dose, frequence et cumul"],
    ["Observance", "Detection des oublis et doublons"],
    ["Validation", "Decision finale par le medecin"]
  ];
  $("#safetyChecks").innerHTML = checks.map(([title, text]) => `
    <div class="safety-item">
      <strong>${title}</strong>
      <p>${text}</p>
    </div>
  `).join("");
}

function verifyMedication(event) {
  event.preventDefault();
  const med = $("#medSelect").value;
  const dose = Number($("#doseInput").value);
  const patient = getPatient();
  const issues = [];

  if (patient.allergies.includes("AINS") && med === "Ibuprofene") issues.push("allergie ou intolerance AINS connue");
  if (patient.renal < 45 && ["Metformine", "Spironolactone", "Ibuprofene"].includes(med)) issues.push("fonction renale fragile");
  if (patient.meds.includes("Warfarine") && ["Ibuprofene", "Spironolactone"].includes(med)) issues.push("interaction avec anticoagulant");
  if (med === "Furosemide" && dose > 80) issues.push("dose elevee: surveiller potassium et rein");
  if (med === "Warfarine" && patient.meds.includes("Warfarine")) issues.push("doublon anticoagulant");

  const safe = issues.length === 0;
  $("#medVerdict").innerHTML = `
    <strong>${safe ? "Prescription compatible sous controle" : "Blocage avant validation"}</strong>
    <p>${med} ${dose} mg/j pour ${patient.name}.</p>
    <p>${safe ? "Aucune alerte majeure detectee. Validation medicale toujours requise." : `Anomalies: ${issues.join(", ")}.`}</p>
  `;
  state.events.unshift(`Controle medicamenteux: ${med} pour ${patient.name} - ${safe ? "compatible" : "bloque"}.`);
  renderOverview();
}

function renderRecords() {
  const patient = getPatient();
  const records = [
    ["C", `Consultations: cardiologie, diabetologie, medecine generale pour ${patient.name}.`],
    ["B", `Biologie: fonction renale ${patient.renal} ml/min, electrolytes surveilles.`],
    ["P", `Prescriptions: ${patient.meds.join(", ")}.`],
    ["M", `Monitoring: risque IA ${riskFor(patient)}%, donnees capteurs disponibles 24h/24.`],
    ["A", `Allergies: ${patient.allergies.length ? patient.allergies.join(", ") : "aucune connue"}.`]
  ];
  $("#recordStack").innerHTML = records.map(([type, text]) => `
    <div class="record-item">
      <span class="record-type">${type}</span>
      <p>${text}</p>
    </div>
  `).join("");
  renderClinicalSummary(false);
}

function renderClinicalSummary(force) {
  const patient = getPatient();
  const risk = riskFor(patient);
  const alerts = state.alerts.filter((alert) => alert.patient.id === patient.id);
  $("#clinicalSummary").innerHTML = `
    <strong>Synthese ${force ? "generee" : "automatique"} - ${patient.name}</strong>
    <p>Patient de ${patient.age} ans suivi pour ${patient.conditions.join(", ")}. Score IA actuel ${risk}%.</p>
    <p>Points critiques: ${alerts.length ? alerts.map((alert) => alert.message).join(" ") : "aucune alerte critique active."}</p>
    <p>Prochaine action conseillee: ${risk > 75 ? "contact medical rapide et controle biologique cible." : risk > 50 ? "teleconsultation programmee et monitoring rapproche." : "maintien du suivi preventif."}</p>
  `;
}

function simulateMeasurement() {
  const patient = getPatient();
  patient.vitals.glycemie = clamp(patient.vitals.glycemie + randomDelta(0.18), 0.48, 2.6);
  patient.vitals.tension = Math.round(clamp(patient.vitals.tension + randomDelta(8), 95, 178));
  patient.vitals.spo2 = Math.round(clamp(patient.vitals.spo2 + randomDelta(2), 88, 99));
  patient.vitals.rythme = Math.round(clamp(patient.vitals.rythme + randomDelta(10), 55, 135));
  patient.vitals.poids = clamp(patient.vitals.poids + randomDelta(0.5), 45, 125);
  patient.vitals.sommeil = clamp(patient.vitals.sommeil + randomDelta(0.3), 3, 9);
  patient.vitals.activite = Math.round(clamp(patient.vitals.activite + randomDelta(900), 800, 12500));
  patient.history.push(riskFor(patient));
  patient.history = patient.history.slice(-12);
  state.events.unshift(`Nouvelle mesure recue pour ${patient.name}: risque ${riskFor(patient)}%.`);
  toast("Nouvelle mesure integree par l'IA");
  render();
}

function randomDelta(scale) {
  return (Math.random() - 0.5) * 2 * scale;
}

function drawTrend() {
  const canvas = $("#trendCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const patient = getPatient();
  const values = patient.history;
  const width = canvas.width;
  const height = canvas.height;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#f8fbfc";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "#dce5eb";
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i += 1) {
    const y = 36 + i * 62;
    ctx.beginPath();
    ctx.moveTo(44, y);
    ctx.lineTo(width - 24, y);
    ctx.stroke();
  }

  const points = values.map((value, index) => {
    const x = 48 + index * ((width - 92) / (values.length - 1));
    const y = height - 42 - (value / 100) * (height - 78);
    return [x, y, value];
  });

  const gradient = ctx.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0, "#117c7a");
  gradient.addColorStop(0.55, "#2864b4");
  gradient.addColorStop(1, "#c74343");

  ctx.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();

  points.forEach(([x, y, value]) => {
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = riskColor(value).replace("var(--red)", "#c74343").replace("var(--amber)", "#b76b12").replace("var(--green)", "#2d9462");
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.stroke();
  });

  ctx.fillStyle = "#64717d";
  ctx.font = "700 18px system-ui";
  ctx.fillText("Score IA 24h", 48, 30);
}

function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => el.classList.remove("show"), 2400);
}

init();
