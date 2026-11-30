// =========================================================================
// JUBONES ALERT · LÓGICA INTERACTIVA DE APRENDIZAJE
// =========================================================================

const $ = (id) => document.getElementById(id);

// -------------------------------------------------------------------------
// 1. NAVEGACIÓN ENTRE VISTAS
// -------------------------------------------------------------------------
document.querySelectorAll(".nav-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    const viewId = btn.dataset.view;
    document.querySelectorAll(".nav-tab").forEach((b) => b.classList.toggle("active", b === btn));
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${viewId}`));
    if (viewId !== "simulador") stopBuzzerTone();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

// -------------------------------------------------------------------------
// 2. SIMULADORES SEPARADOS DE LA MAQUETA REAL (RÍO/TANQUE + SOLAR)
// -------------------------------------------------------------------------
const sim = {
  riverLevel: 3.5,
  tankLevel: 0.0,
  reserveLevel: 0.0,
  temp: 24.0,
  turbidity: 18,
  light: "DIA",
  battery: 80,
  riverFault: false,
  tankFault: false,
  tempFault: false,
  gateOpen: false,
  pumpOn: false,
  autoFlow: true,
  audioEnabled: false,
  dbOpen: false
};

let audioCtx = null;
let oscNode = null;
let gainNode = null;

function stopBuzzerTone() {
  if (oscNode) {
    try { oscNode.stop(); } catch (_) {}
    oscNode.disconnect();
    oscNode = null;
  }
}

function updateBuzzerTone(freq) {
  if (!sim.audioEnabled || !freq) {
    stopBuzzerTone();
    return;
  }
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();

  if (oscNode && oscNode.frequency.value === freq) return;
  stopBuzzerTone();

  oscNode = audioCtx.createOscillator();
  gainNode = audioCtx.createGain();
  oscNode.type = "square";
  oscNode.frequency.value = freq;
  gainNode.gain.value = 0.03;
  oscNode.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  oscNode.start();
}

function formatEcuadorNow() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

function updateSolarSimulator() {
  const isNight = sim.light === "NOCHE";
  const hasPower = sim.battery > 0;
  const ledsLit = isNight && hasPower;

  $("valLight").textContent = isNight ? "🌙 NOCHE (HIGH)" : "☀️ DÍA (LOW)";
  $("valBattery").textContent = `${Math.round(sim.battery)}%`;

  const badge = $("solarStateBadge");
  if (ledsLit) {
    badge.textContent = "🌙 NOCHE · 6 LUCES ENCENDIDAS";
    badge.className = "badge-state precaucion";
  } else if (isNight && !hasPower) {
    badge.textContent = "🌙 NOCHE · SIN BATERÍA SOLAR";
    badge.className = "badge-state alerta";
  } else {
    badge.textContent = "☀️ DÍA · CARGANDO BATERÍA";
    badge.className = "badge-state";
  }

  $("svgSolarSky").setAttribute("fill", isNight ? "url(#skyNight2)" : "url(#skyDay2)");
  $("svgSun").setAttribute("opacity", isNight ? "0" : "1");
  $("svgMoon").setAttribute("opacity", isNight ? "1" : "0");

  // Solar charging indicator during day
  const isCharging = !isNight && sim.battery < 100;
  $("solarChargeWire").setAttribute("stroke", isNight ? "#334155" : "#fbbf24");
  $("batWire").setAttribute("stroke", isNight ? "#334155" : "#fbbf24");
  $("solarChargeWire").classList.toggle("wire-flow", isCharging);
  $("batWire").classList.toggle("wire-flow", isCharging);
  $("svgChargerText").textContent = isNight
    ? "Sin sol (espera)"
    : sim.battery >= 100
    ? "Carga completa"
    : "Cargando 18650";

  // Battery fill bar (max width 80)
  const batW = Math.max(0, Math.round((sim.battery / 100) * 80));
  $("svgBatFill").setAttribute("width", batW);
  $("svgBatFill").setAttribute("fill", sim.battery <= 20 ? "#ef4444" : sim.battery <= 50 ? "#eab308" : "#22c55e");
  $("svgBatText").textContent = `${Math.round(sim.battery)}%`;

  // LDR + Control signal to Relay
  $("svgLdrSignal").textContent = isNight ? "Salida DO: HIGH (NOCHE)" : "Salida DO: LOW (DÍA)";
  $("ctrlToRelayWire").setAttribute("stroke", isNight ? "#38e1f0" : "#64748b");
  $("ctrlToRelayWire").classList.toggle("wire-flow", isNight);
  $("svgRelayBox").setAttribute("stroke", isNight ? "#fbbf24" : "#38e1f0");
  $("svgRelayState").textContent = isNight ? "CERRADO (ON)" : "ABIERTO (OFF)";
  $("svgRelayState").setAttribute("fill", isNight ? "#fde047" : "#94a3b8");

  // Power to 6 LEDs
  $("relayInputWire").setAttribute("stroke", ledsLit ? "#22c55e" : "#475569");
  $("relayInputWire").classList.toggle("wire-flow", ledsLit);
  $("ledsPowerWire").setAttribute("stroke", ledsLit ? "#fbbf24" : "#64748b");
  $("ledsPowerWire").classList.toggle("wire-flow", ledsLit);
  $("svgLedsLabel").textContent = ledsLit ? "6 LEDs: ENCENDIDOS" : "6 LEDs: APAGADOS";
  $("svgLedsLabel").setAttribute("fill", ledsLit ? "#fde047" : "#94a3b8");

  document.querySelectorAll(".solar-led").forEach((led) => {
    led.setAttribute("fill", ledsLit ? "#fde047" : "#334155");
    led.setAttribute("filter", ledsLit ? "url(#glow)" : "");
  });

  // Solar Narrator
  if (!isNight) {
    $("solarNarratorText").textContent =
      sim.battery >= 100
        ? "Es de DÍA: la batería 18650 ya alcanzó 100 % de carga gracias al panel solar de 6 V y el módulo HW-736. El sensor LDR envía LOW y las 6 luces siguen apagadas."
        : `Es de DÍA: el panel solar de 6 V está cargando la batería 18650 (${Math.round(sim.battery)}%) a través del módulo HW-736. El sensor LDR envía LOW y el relé GPIO 22 mantiene las 6 luces apagadas.`;
  } else if (ledsLit) {
    $("solarNarratorText").textContent =
      `Es de NOCHE: el sensor HW-072 detecta oscuridad (HIGH) y el ESP32 activa el relé en GPIO 22. La batería 18650 (${Math.round(sim.battery)}%) se va descargando mientras alimenta las 6 luces LED sin tocar la energía del ESP32.`;
  } else {
    $("solarNarratorText").textContent =
      `Es de NOCHE y el ESP32 activó el relé GPIO 22, pero la batería 18650 llegó a 0%. Las luces se apagan mientras el ESP32 sigue funcionando con su fuente independiente de 5 V.`;
  }
}

function updateSimulator() {
  const cfg = MAQUETA_CFG;

  // 1. River calculation & status
  let estado = "SIN LECTURA";
  let badgeClass = "falla";
  let buzzerFreq = 0;
  let distDisplay = -1;

  if (sim.riverFault) {
    sim.gateOpen = false;
    $("valRiver").textContent = "INVÁLIDA";
    $("hintFormula").textContent = "Lectura <0 o >23.0 cm → Cierre seguro de compuerta";
  } else {
    const distCorr = Math.max(0, cfg.riverRef - sim.riverLevel);
    distDisplay = Number((distCorr + cfg.riverCorr).toFixed(2));
    $("valRiver").textContent = `${sim.riverLevel.toFixed(1)} cm`;
    $("hintFormula").textContent = `Nivel = 23.0 − ${distCorr.toFixed(2)} (corr. 0.17) = ${sim.riverLevel.toFixed(1)} cm`;

    if (sim.riverLevel < cfg.thNormal) {
      estado = "NORMAL";
      badgeClass = "";
    } else if (sim.riverLevel < cfg.thPrec) {
      estado = "PRECAUCION";
      badgeClass = "precaucion";
    } else if (sim.riverLevel < cfg.thAlert) {
      estado = "ALERTA";
      badgeClass = "alerta";
      buzzerFreq = 1000;
    } else {
      estado = "CRITICO";
      badgeClass = "critico";
      buzzerFreq = 2000;
    }

    // Gate hysteresis (5.0 / 4.5 cm)
    if (!sim.gateOpen && sim.riverLevel >= cfg.gateOpen) sim.gateOpen = true;
    else if (sim.gateOpen && sim.riverLevel <= cfg.gateClose) sim.gateOpen = false;
  }

  // 2. Tank & pump hysteresis (17 / 10 cm)
  if (sim.tankFault) {
    sim.pumpOn = false;
    $("valTank").textContent = "INVÁLIDA";
  } else {
    $("valTank").textContent = `${sim.tankLevel.toFixed(1)} cm`;
    if (!sim.pumpOn && sim.tankLevel >= cfg.pumpOn) sim.pumpOn = true;
    else if (sim.pumpOn && sim.tankLevel <= cfg.pumpOff) sim.pumpOn = false;
  }

  // 3. Temperature
  const tempVal = sim.tempFault ? -127.0 : sim.temp;
  $("valTemp").textContent = sim.tempFault ? "−127.0 °C (Error)" : `${tempVal.toFixed(1)} °C`;

  // 4. Turbidity
  const adc = Math.round((sim.turbidity / 100) * 4095);
  const estadoTurb = sim.turbidity < 30 ? "LIMPIA" : sim.turbidity < 70 ? "MODERADA" : "TURBIA";
  $("valTurb").textContent = `${sim.turbidity}% · ${estadoTurb}`;
  $("hintAdc").textContent = `ADC GPIO 34: ${adc} / 4095 · Indicador interno (NO son NTU)`;

  // --- UPDATE RIVER SVG VISUALS (bottom y=326) ---
  const badge = $("simEstadoBadge");
  badge.textContent = estado;
  badge.className = `badge-state ${badgeClass}`;

  const greenOn = estado === "NORMAL";
  const yellowOn = estado === "PRECAUCION";
  const redOn = estado === "ALERTA" || estado === "CRITICO";

  $("svgLedGreen").setAttribute("fill", greenOn ? "#22c55e" : "#14532d");
  $("svgLedGreen").setAttribute("filter", greenOn ? "url(#glow)" : "");
  $("svgLedYellow").setAttribute("fill", yellowOn ? "#eab308" : "#422006");
  $("svgLedYellow").setAttribute("filter", yellowOn ? "url(#glow)" : "");
  $("svgLedRed").setAttribute("fill", redOn ? "#ef4444" : "#450a0a");
  $("svgLedRed").setAttribute("filter", redOn ? "url(#glow)" : "");

  $("svgBuzzer").setAttribute("stroke", buzzerFreq ? "#ef4444" : "#64748b");
  $("svgBuzzer").setAttribute("fill", buzzerFreq ? "#7f1d1d" : "#1e293b");
  $("svgBuzzerLabel").textContent = buzzerFreq ? `Buzzer: ${buzzerFreq} Hz` : "Buzzer: OFF";
  updateBuzzerTone(buzzerFreq);

  const riverBottom = 336;
  const riverH = sim.riverFault ? 6 : Math.max(8, (sim.riverLevel / cfg.riverRef) * 195);
  const riverY = riverBottom - riverH;
  $("svgRiverWater").setAttribute("y", riverY);
  $("svgRiverWater").setAttribute("height", riverH);
  $("svgRiverBeam").setAttribute("y2", riverY);
  $("svgDistText").textContent = sim.riverFault ? "dist: ERR" : `dist: ${distDisplay} cm`;

  if (sim.turbidity < 30) {
    $("waterStop1").setAttribute("stop-color", "#38e1f0");
    $("waterStop2").setAttribute("stop-color", "#0b6e8a");
  } else if (sim.turbidity < 70) {
    $("waterStop1").setAttribute("stop-color", "#84cc16");
    $("waterStop2").setAttribute("stop-color", "#4d7c0f");
  } else {
    $("waterStop1").setAttribute("stop-color", "#b45309");
    $("waterStop2").setAttribute("stop-color", "#713f12");
  }

  $("svgTempText").textContent = sim.tempFault ? "−127 °C (ERR)" : `${tempVal.toFixed(1)} °C`;
  $("svgTurbText").textContent = `Turb: ${sim.turbidity}% (${estadoTurb})`;

  $("svgGateArm").style.transform = sim.gateOpen ? "rotate(90deg)" : "rotate(0deg)";
  $("svgGateLabel").textContent = sim.gateOpen ? "SG90: 90°" : "SG90: 0°";

  // Stream 1: Principal -> Auxiliar
  const stream1Active = sim.gateOpen && !sim.riverFault && sim.riverLevel > 0.5 && sim.tankLevel < 22.9;
  $("svgStream1").setAttribute("opacity", stream1Active ? "1" : "0");

  // Tank 2: Auxiliar (bottom y=336)
  const tankH = sim.tankFault ? 0 : Math.max(0, (sim.tankLevel / cfg.tankRef) * 175);
  $("svgTankWater").setAttribute("y", 336 - tankH);
  $("svgTankWater").setAttribute("height", tankH);
  $("svgAuxText").textContent = sim.tankFault ? "ERR" : `${sim.tankLevel.toFixed(1)} cm`;

  $("svgPumpBox").setAttribute("stroke", sim.pumpOn ? "#22c55e" : "#475569");
  $("svgPumpBox").setAttribute("fill", sim.pumpOn ? "#14532d" : "#132a3e");
  $("svgPumpState").textContent = sim.pumpOn ? "ENCENDIDA" : "APAGADA";
  $("svgPumpState").setAttribute("fill", sim.pumpOn ? "#86efac" : "#94a3b8");

  // Stream 2: Auxiliar -> Reserva
  const stream2Active = sim.pumpOn && !sim.tankFault && sim.tankLevel > 0.5 && sim.reserveLevel < 22.9;
  $("svgStream2").setAttribute("opacity", stream2Active ? "1" : "0");

  // Tank 3: Reserva (bottom y=336, usable=156)
  const resH = Math.max(6, (sim.reserveLevel / cfg.tankRef) * 156);
  const resPct = Math.round((sim.reserveLevel / cfg.tankRef) * 100);
  $("svgReserveWater").setAttribute("y", 336 - resH);
  $("svgReserveWater").setAttribute("height", resH);
  $("svgReserveText").textContent = `${sim.reserveLevel.toFixed(1)} cm (${resPct}%)`;
  $("valReserve").textContent = `${sim.reserveLevel.toFixed(1)} cm (${resPct}%)`;

  // --- 3-TANK NARRATOR ---
  const notes = [];
  if (sim.riverFault) {
    notes.push("El HC-SR04 principal entregó una lectura inválida: por seguridad se apagan alertas y la compuerta cierra a 0°.");
  } else {
    notes.push(
      `1) Tanque Principal en ${sim.riverLevel.toFixed(1)} cm (${estado}): ` +
      (stream1Active
        ? "compuerta SG90 ABIERTA (90°), el agua está pasando al Tanque Auxiliar mientras baja el nivel principal."
        : sim.gateOpen
        ? "compuerta ABIERTA (90°)."
        : "compuerta CERRADA (0°).")
    );
  }

  if (sim.tankFault) {
    notes.push("2) HC-SR04 del Tanque Auxiliar inválido → bomba apagada por seguridad.");
  } else {
    const inHyst = sim.tankLevel > cfg.pumpOff && sim.tankLevel < cfg.pumpOn;
    notes.push(
      `2) Tanque Auxiliar en ${sim.tankLevel.toFixed(1)} cm: ` +
      (stream2Active
        ? "bomba ENCENDIDA, traspasando agua al Tanque de Reserva hasta bajar a ≤10 cm."
        : sim.pumpOn
        ? "bomba ENCENDIDA (Tanque de Reserva lleno)."
        : `bomba APAGADA${inHyst ? " (zona de histéresis 10–17 cm)" : ""}.`)
    );
  }
  notes.push(`3) Tanque de Reserva almacenando ${sim.reserveLevel.toFixed(1)} cm (${resPct}%).`);
  if (sim.tempFault) notes.push("DS18B20 marca −127 °C: revisar cableado o pull-up 4.7 kΩ.");

  $("simNarratorText").textContent = notes.join(" ");

  // Update independent solar simulator too
  updateSolarSimulator();

  // --- LIVE FIREBASE PAYLOAD & FRIENDLY VIEW ---
  const validToSend = !sim.riverFault && !sim.tankFault;
  const httpPill = $("firebaseSendStatus");
  if (validToSend) {
    httpPill.textContent = "HTTP 200 · PATCH + POST activos";
    httpPill.classList.remove("omitted");
  } else {
    httpPill.textContent = "Envío omitido · Lectura inválida";
    httpPill.classList.add("omitted");
  }

  const isNight = sim.light === "NOCHE";
  const nowStr = formatEcuadorNow();
  const payload = {
    distancia: sim.riverFault ? -1 : distDisplay,
    nivel_agua: sim.riverFault ? null : Number(sim.riverLevel.toFixed(2)),
    estado,
    fecha_hora: nowStr,
    ultima_actualizacion: nowStr,
    nivel_tanque_bomba: sim.tankFault ? null : Number(sim.tankLevel.toFixed(2)),
    temperatura_agua: Number(tempVal.toFixed(1)),
    turbidez: Number(sim.turbidity.toFixed(1)),
    estado_turbidez: estadoTurb,
    estado_compuerta: sim.gateOpen ? "ABIERTA" : "CERRADA",
    estado_bomba: sim.pumpOn ? "ENCENDIDA" : "APAGADA",
    estado_iluminacion: sim.light,
    luces_encendidas: isNight
  };

  $("liveJson").textContent = JSON.stringify(payload, null, 2);

  // Friendly key-value grid
  const friendlyFields = [
    { label: "Nivel del río", val: payload.nivel_agua !== null ? `${payload.nivel_agua} cm` : "Sin lectura" },
    { label: "Distancia sensor", val: payload.distancia >= 0 ? `${payload.distancia} cm` : "Error (−1)" },
    { label: "Estado del río", val: payload.estado },
    { label: "Temperatura agua", val: `${payload.temperatura_agua} °C` },
    { label: "Turbidez", val: `${payload.turbidez}% (${payload.estado_turbidez})` },
    { label: "Nivel tanque", val: payload.nivel_tanque_bomba !== null ? `${payload.nivel_tanque_bomba} cm` : "Sin lectura" },
    { label: "Compuerta SG90", val: payload.estado_compuerta },
    { label: "Bomba de agua", val: payload.estado_bomba },
    { label: "Iluminación", val: `${payload.estado_iluminacion} · Luces ${payload.luces_encendidas ? "ON" : "OFF"}` },
    { label: "Última actualización", val: payload.fecha_hora }
  ];

  $("dbFriendlyView").innerHTML = friendlyFields
    .map((f) => `<div class="db-kv"><small>${f.label}</small><strong>${f.val}</strong></div>`)
    .join("");
}

// Simulator Event Listeners
$("ctrlRiver").addEventListener("input", (e) => {
  sim.riverFault = false;
  $("btnFailRiver").classList.remove("active");
  sim.riverLevel = parseFloat(e.target.value);
  updateSimulator();
});

$("ctrlTank").addEventListener("input", (e) => {
  sim.tankFault = false;
  $("btnFailTank").classList.remove("active");
  sim.tankLevel = parseFloat(e.target.value);
  updateSimulator();
});

$("ctrlReserve").addEventListener("input", (e) => {
  sim.reserveLevel = parseFloat(e.target.value);
  updateSimulator();
});

$("btnFlowToggle").addEventListener("click", (e) => {
  sim.autoFlow = !sim.autoFlow;
  e.target.textContent = sim.autoFlow ? "⏸️ Flujo automático: ON" : "▶️ Flujo automático: OFF";
  e.target.className = sim.autoFlow ? "btn-primary" : "btn-ghost";
});

$("btnResetTanks").addEventListener("click", () => {
  sim.riverFault = false;
  sim.tankFault = false;
  sim.riverLevel = 3.5;
  sim.tankLevel = 0.0;
  sim.reserveLevel = 0.0;
  sim.gateOpen = false;
  sim.pumpOn = false;
  $("ctrlRiver").value = sim.riverLevel;
  $("ctrlTank").value = sim.tankLevel;
  $("ctrlReserve").value = sim.reserveLevel;
  document.querySelectorAll(".mini-toggle").forEach((b) => b.classList.remove("active"));
  updateSimulator();
});

// Automatic 3-tank hydraulic flow loop
setInterval(() => {
  if (!sim.autoFlow) return;
  const simView = $("view-simulador");
  if (!simView || !simView.classList.contains("active")) return;

  let changed = false;

  // 1. Principal -> Auxiliar when gate is open
  if (sim.gateOpen && !sim.riverFault && sim.riverLevel > 4.2 && sim.tankLevel < 22.8) {
    const step = 0.25;
    sim.riverLevel = Math.max(0, Number((sim.riverLevel - step).toFixed(2)));
    sim.tankLevel = Math.min(23, Number((sim.tankLevel + step * 1.15).toFixed(2)));
    $("ctrlRiver").value = sim.riverLevel;
    $("ctrlTank").value = sim.tankLevel;
    changed = true;
  }

  // 2. Auxiliar -> Reserva when pump is ON
  if (sim.pumpOn && !sim.tankFault && sim.tankLevel > 0.2 && sim.reserveLevel < 23) {
    const pStep = 0.35;
    sim.tankLevel = Math.max(0, Number((sim.tankLevel - pStep).toFixed(2)));
    sim.reserveLevel = Math.min(23, Number((sim.reserveLevel + pStep).toFixed(2)));
    $("ctrlTank").value = sim.tankLevel;
    $("ctrlReserve").value = sim.reserveLevel;
    changed = true;
  }

  // 3. Solar Battery 18650: charges during DAY, discharges powering 6 LEDs at NIGHT
  if (sim.light === "DIA" && sim.battery < 100) {
    sim.battery = Math.min(100, Number((sim.battery + 0.6).toFixed(1)));
    $("ctrlBattery").value = Math.round(sim.battery);
    updateSolarSimulator();
  } else if (sim.light === "NOCHE" && sim.battery > 0) {
    sim.battery = Math.max(0, Number((sim.battery - 0.45).toFixed(1)));
    $("ctrlBattery").value = Math.round(sim.battery);
    updateSolarSimulator();
  }

  if (changed) updateSimulator();
}, 180);

$("ctrlTemp").addEventListener("input", (e) => {
  sim.tempFault = false;
  $("btnFailTemp").classList.remove("active");
  sim.temp = parseFloat(e.target.value);
  updateSimulator();
});

$("ctrlTurb").addEventListener("input", (e) => {
  sim.turbidity = parseInt(e.target.value, 10);
  updateSimulator();
});

$("ctrlBattery").addEventListener("input", (e) => {
  sim.battery = parseInt(e.target.value, 10);
  updateSimulator();
});

$("btnFailRiver").addEventListener("click", (e) => {
  sim.riverFault = !sim.riverFault;
  e.target.classList.toggle("active", sim.riverFault);
  updateSimulator();
});

$("btnFailTank").addEventListener("click", (e) => {
  sim.tankFault = !sim.tankFault;
  e.target.classList.toggle("active", sim.tankFault);
  updateSimulator();
});

$("btnFailTemp").addEventListener("click", (e) => {
  sim.tempFault = !sim.tempFault;
  e.target.classList.toggle("active", sim.tempFault);
  updateSimulator();
});

document.querySelectorAll(".seg-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    sim.light = btn.dataset.light;
    document.querySelectorAll(".seg-btn").forEach((b) => b.classList.toggle("active", b === btn));
    updateSimulator();
  });
});

$("btnAudio").addEventListener("click", (e) => {
  sim.audioEnabled = !sim.audioEnabled;
  e.target.textContent = sim.audioEnabled ? "🔊 Buzzer activado" : "🔇 Buzzer silenciado";
  updateSimulator();
});

$("btnToggleDbValues").addEventListener("click", (e) => {
  sim.dbOpen = !sim.dbOpen;
  $("dbFriendlyView").classList.toggle("open", sim.dbOpen);
  $("dbRawWrap").classList.toggle("open", sim.dbOpen);
  e.target.textContent = sim.dbOpen
    ? "🙈 Ocultar valores enviados a la base de datos"
    : "👁️ Visualizar los valores que se están enviando a la base de datos";
});

document.querySelectorAll(".preset-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    sim.riverFault = false;
    sim.tankFault = false;
    sim.tempFault = false;
    document.querySelectorAll(".mini-toggle").forEach((b) => b.classList.remove("active"));

    const p = btn.dataset.preset;
    if (p === "normal") {
      sim.riverLevel = 2.5;
      sim.tankLevel = 8.0;
      sim.turbidity = 15;
    } else if (p === "crecida") {
      sim.riverLevel = 13.5;
      sim.tankLevel = 11.0;
      sim.turbidity = 48;
    } else if (p === "llenar_aux") {
      sim.riverLevel = 4.0;
      sim.tankLevel = 18.5;
      sim.turbidity = 35;
    } else if (p === "critico") {
      sim.riverLevel = 18.0;
      sim.tankLevel = 15.0;
      sim.turbidity = 85;
    }

    $("ctrlRiver").value = sim.riverLevel;
    $("ctrlTank").value = sim.tankLevel;
    $("ctrlReserve").value = sim.reserveLevel;
    $("ctrlTurb").value = sim.turbidity;
    updateSimulator();
  });
});

// -------------------------------------------------------------------------
// 3. FLUJO INTERACTIVO Y DEMO DE MEDIANA
// -------------------------------------------------------------------------
function renderPipeline(activeIdx = 0) {
  const container = $("pipelineSteps");
  container.innerHTML = PIPELINE_STEPS.map(
    (s, i) => `
    <button type="button" class="pipe-step ${i === activeIdx ? "active" : ""}" data-idx="${i}">
      <span class="pipe-num">${s.num}</span>
      <strong>${s.title}</strong>
      <small>${s.short}</small>
    </button>
  `
  ).join("");

  container.querySelectorAll(".pipe-step").forEach((btn) => {
    btn.addEventListener("click", () => renderPipeline(Number(btn.dataset.idx)));
  });

  const step = PIPELINE_STEPS[activeIdx];
  $("pipelineDetail").innerHTML = `
    <div class="pipe-detail-top">
      <img src="${step.img}" alt="${step.title}" class="pipe-thumb" onerror="this.style.display='none'" />
      <div>
        <span class="eyebrow">ETAPA ${step.num} DE 6</span>
        <h3 style="margin:0">${step.title}: ${step.short}</h3>
      </div>
    </div>
    <div class="pipe-detail-grid">
      <div class="pipe-box"><h4>⚙️ Qué ocurre aquí</h4><p>${step.what}</p></div>
      <div class="pipe-box"><h4>🗣️ Cómo explicarlo en 1 frase</h4><p>${step.phrase}</p></div>
      <div class="pipe-box"><h4>⚠️ Qué pasa si falla</h4><p>${step.fail}</p></div>
    </div>
  `;
}

function renderComponentGallery() {
  $("componentGallery").innerHTML = VISUAL_COMPONENTS.map(
    (c) => `
    <article class="comp-card">
      <img src="${c.img}" alt="${c.name}" loading="lazy" onerror="this.style.display='none'" />
      <div class="comp-body">
        <span class="comp-tag">${c.tag}</span>
        <h4>${c.name}</h4>
        <span class="comp-pin">${c.pin}</span>
        <p>${c.desc}</p>
      </div>
    </article>
  `
  ).join("");
}

function runMedianDemo() {
  const base = Number((8 + Math.random() * 6).toFixed(1));
  const readings = [
    Number((base - 0.3).toFixed(1)),
    Number((base + 0.2).toFixed(1)),
    Number((base + 0.1).toFixed(1)),
    Number((base - 0.1).toFixed(1)),
    Number((base + 11.5).toFixed(1)) // Pico de ruido anómalo
  ];
  // Shuffle
  for (let i = readings.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [readings[i], readings[j]] = [readings[j], readings[i]];
  }

  const sorted = [...readings].sort((a, b) => a - b);
  const median = sorted[2];
  const avg = readings.reduce((a, b) => a + b, 0) / readings.length;
  const maxVal = Math.max(...readings);

  let medianMarked = false;
  $("medianBars").innerHTML = readings
    .map((val, idx) => {
      const h = Math.round((val / maxVal) * 90);
      const isOutlier = val === maxVal;
      let cls = "";
      if (isOutlier) cls = "outlier";
      else if (val === median && !medianMarked) {
        cls = "chosen";
        medianMarked = true;
      }
      return `
        <div class="m-bar-col">
          <span class="m-bar-val">${val}</span>
          <div class="m-bar ${cls}" style="height:${h}px"></div>
          <small style="font-size:.68rem;color:#99b8ce">#${idx + 1}</small>
        </div>
      `;
    })
    .join("");

  $("medianResults").innerHTML = `
    <span class="med-pill">🟢 Mediana elegida: <strong>${median.toFixed(1)} cm</strong> (estable)</span>
    <span class="med-pill">🔴 Promedio con ruido: <strong>${avg.toFixed(1)} cm</strong> (distorsionado)</span>
  `;
}

$("btnSimulateNoise").addEventListener("click", runMedianDemo);

// -------------------------------------------------------------------------
// 4. LABORATORIO INTERACTIVO DE PINES ESP32 (CABLEADO + SIMULACIÓN + SIMPLE)
// -------------------------------------------------------------------------
let selectedPinGpio = "GPIO 34";
let currentPinCat = "all";
let pinTestActive = false;
let pinTestVal = 25;

function buildPinSimSvg(pin) {
  const isInput = pin.dir === "in";
  const wireClass = pinTestActive ? (isInput ? "wire-flow-rev" : "wire-flow") : "";
  const wireColor = pinTestActive ? (isInput ? "#38e1f0" : "#fbbf24") : "#3b5873";
  const dirText = isInput ? "Sensor → ESP32 (Entrada)" : "ESP32 → Actuador (Salida)";

  let compGraphic = "";
  let readout = "";

  if (pin.simType === "led-green" || pin.simType === "led-yellow" || pin.simType === "led-red") {
    const col = pin.simType === "led-green" ? "#22c55e" : pin.simType === "led-yellow" ? "#eab308" : "#ef4444";
    const dark = pin.simType === "led-green" ? "#14532d" : pin.simType === "led-yellow" ? "#422006" : "#450a0a";
    compGraphic = `
      <circle cx="378" cy="62" r="22" fill="${pinTestActive ? col : dark}" stroke="${col}" stroke-width="2.5" ${pinTestActive ? 'filter="url(#glow)"' : ""} />
      <text x="378" y="102" text-anchor="middle" fill="#e2e8f0" font-size="10" font-weight="700">${pinTestActive ? "ENCENDIDO" : "APAGADO"}</text>
    `;
    readout = pinTestActive ? `Señal HIGH (3.3 V) → ${pin.name} encendido` : `Señal LOW (0 V) → ${pin.name} apagado`;
  } else if (pin.simType === "servo") {
    const rot = pinTestActive ? "rotate(90 378 68)" : "rotate(0 378 68)";
    compGraphic = `
      <rect x="352" y="54" width="52" height="28" rx="5" fill="#1e3a5f" stroke="#f59e0b" stroke-width="1.5" />
      <g transform="${rot}">
        <rect x="373" y="24" width="10" height="44" rx="4" fill="#f59e0b" stroke="#fef08a" />
      </g>
      <circle cx="378" cy="68" r="6" fill="#0f172a" stroke="#f59e0b" stroke-width="2" />
      <text x="378" y="102" text-anchor="middle" fill="#fde68a" font-size="10" font-weight="700">${pinTestActive ? "ABIERTA (90°)" : "CERRADA (0°)"}</text>
    `;
    readout = pinTestActive ? "PWM 90° → Compuerta ABIERTA (nivel ≥5 cm)" : "PWM 0° → Compuerta CERRADA (nivel ≤4.5 cm)";
  } else if (pin.simType === "buzzer") {
    compGraphic = `
      <circle cx="378" cy="62" r="20" fill="${pinTestActive ? "#7f1d1d" : "#1e293b"}" stroke="${pinTestActive ? "#ef4444" : "#64748b"}" stroke-width="2" />
      <circle cx="378" cy="62" r="6" fill="#e2e8f0" />
      ${pinTestActive ? '<circle cx="378" cy="62" r="28" fill="none" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="4 3" />' : ""}
      <text x="378" y="102" text-anchor="middle" fill="${pinTestActive ? "#fca5a5" : "#94a3b8"}" font-size="10" font-weight="700">${pinTestActive ? "SONANDO 1000/2000 Hz" : "SILENCIADO"}</text>
    `;
    readout = pinTestActive ? "tone(14, 1000/2000) → Alarma sonora activa" : "noTone(14) → Buzzer apagado";
  } else if (pin.simType === "bomba") {
    compGraphic = `
      <rect x="348" y="42" width="60" height="40" rx="8" fill="${pinTestActive ? "#14532d" : "#132a3e"}" stroke="${pinTestActive ? "#22c55e" : "#475569"}" stroke-width="2" />
      <text x="378" y="66" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="800">${pinTestActive ? "💧 ON" : "OFF"}</text>
      <text x="378" y="102" text-anchor="middle" fill="${pinTestActive ? "#86efac" : "#94a3b8"}" font-size="10" font-weight="700">${pinTestActive ? "BOMBEO ACTIVO" : "DETENIDA"}</text>
    `;
    readout = pinTestActive ? "GPIO 23 HIGH → BC547 activa la bomba (tanque ≥17 cm)" : "GPIO 23 LOW → Bomba apagada (tanque ≤10 cm)";
  } else if (pin.simType === "rele") {
    compGraphic = `
      <rect x="342" y="40" width="72" height="44" rx="7" fill="#0d1e2f" stroke="${pinTestActive ? "#fbbf24" : "#38e1f0"}" stroke-width="2" />
      <circle cx="360" cy="62" r="6" fill="${pinTestActive ? "#fde047" : "#334155"}" />
      <circle cx="378" cy="62" r="6" fill="${pinTestActive ? "#fde047" : "#334155"}" />
      <circle cx="396" cy="62" r="6" fill="${pinTestActive ? "#fde047" : "#334155"}" />
      <text x="378" y="102" text-anchor="middle" fill="${pinTestActive ? "#fde047" : "#94a3b8"}" font-size="10" font-weight="700">${pinTestActive ? "RELÉ ON → 6 LEDs" : "RELÉ ABIERTO"}</text>
    `;
    readout = pinTestActive ? "GPIO 22 HIGH → Relé cierra circuito solar y prende 6 LEDs" : "GPIO 22 LOW → Relé abierto, 6 LEDs apagados";
  } else if (pin.simType === "ldr") {
    compGraphic = `
      <circle cx="378" cy="60" r="20" fill="${pinTestActive ? "#0f172a" : "#fbbf24"}" stroke="#38e1f0" stroke-width="2" />
      <text x="378" y="65" text-anchor="middle" font-size="16">${pinTestActive ? "🌙" : "☀️"}</text>
      <text x="378" y="102" text-anchor="middle" fill="#7eeeff" font-size="10" font-weight="700">${pinTestActive ? "OSCURO (HIGH)" : "LUZ (LOW)"}</text>
    `;
    readout = pinTestActive ? "NOCHE detectada → Envía HIGH al ESP32" : "DÍA detectado → Envía LOW al ESP32";
  } else if (pin.simType === "turbidez") {
    const col = pinTestVal < 30 ? "#38e1f0" : pinTestVal < 70 ? "#84cc16" : "#b45309";
    const st = pinTestVal < 30 ? "LIMPIA" : pinTestVal < 70 ? "MODERADA" : "TURBIA";
    compGraphic = `
      <rect x="346" y="40" width="64" height="44" rx="8" fill="${col}" opacity="0.88" stroke="#e2e8f0" stroke-width="1.5" />
      <text x="378" y="66" text-anchor="middle" fill="#07121e" font-size="12" font-weight="800">${pinTestVal}%</text>
      <text x="378" y="102" text-anchor="middle" fill="#e2e8f0" font-size="10" font-weight="700">${st}</text>
    `;
    readout = `ADC ${Math.round((pinTestVal / 100) * 4095)} / 4095 → ${pinTestVal}% (${st})`;
  } else if (pin.simType === "temp") {
    const t = pinTestActive ? -127 : pinTestVal;
    compGraphic = `
      <rect x="346" y="40" width="64" height="44" rx="8" fill="${pinTestActive ? "#7f1d1d" : "#0e3a52"}" stroke="#38e1f0" stroke-width="1.5" />
      <text x="378" y="66" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="800">${t}°C</text>
      <text x="378" y="102" text-anchor="middle" fill="${pinTestActive ? "#fca5a5" : "#86efac"}" font-size="10" font-weight="700">${pinTestActive ? "DESCONECTADO" : "LECTURA VÁLIDA"}</text>
    `;
    readout = pinTestActive ? "Falla OneWire → Devuelve −127 °C" : `DS18B20 envía ${t} °C por OneWire`;
  } else {
    // Ultrasonic (rio or tanque)
    const dist = Math.max(2, 23 - Math.round(pinTestVal * 0.2));
    const lvl = (23 - dist).toFixed(1);
    compGraphic = `
      <rect x="346" y="34" width="64" height="22" rx="4" fill="#1e3a5f" stroke="#38e1f0" stroke-width="1.5" />
      <line x1="378" y1="56" x2="378" y2="82" stroke="#38e1f0" stroke-width="2" stroke-dasharray="4 3" class="${pinTestActive ? "wire-flow" : ""}" />
      <rect x="346" y="82" width="64" height="10" rx="3" fill="#0ea5e9" />
      <text x="378" y="106" text-anchor="middle" fill="#7eeeff" font-size="9.5" font-weight="700">Nivel ~${lvl} cm</text>
    `;
    readout = `Eco HC-SR04: dist ${dist} cm → Nivel estimado ${lvl} cm`;
  }

  const svg = `
    <svg viewBox="0 0 440 120" class="pin-sim-svg" xmlns="http://www.w3.org/2000/svg">
      <!-- ESP32 Block -->
      <rect x="14" y="26" width="96" height="68" rx="10" fill="#10253a" stroke="#38e1f0" stroke-width="1.8" />
      <text x="62" y="52" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="800">ESP32</text>
      <rect x="26" y="60" width="72" height="22" rx="6" fill="#38e1f0" />
      <text x="62" y="75" text-anchor="middle" fill="#051624" font-size="10.5" font-weight="800" font-family="JetBrains Mono">${pin.gpio}</text>

      <!-- Signal Wire -->
      <line x1="110" y1="62" x2="338" y2="62" stroke="${wireColor}" stroke-width="3.5" class="${wireClass}" />
      <!-- Middle electronic stage badge -->
      <rect x="148" y="44" width="152" height="34" rx="8" fill="#0d1e2f" stroke="#2e6087" stroke-width="1.3" />
      <text x="224" y="60" text-anchor="middle" fill="#fde68a" font-size="9.5" font-weight="800">${pin.extraPart}</text>
      <text x="224" y="72" text-anchor="middle" fill="#99b8ce" font-size="8.5">${dirText}</text>

      <!-- Component Graphic -->
      ${compGraphic}
    </svg>
  `;

  return { svg, readout };
}

function renderPinInspector(active) {
  const { svg, readout } = buildPinSimSvg(active);
  const usesSlider = active.simType === "turbidez" || active.simType === "ultra-rio" || active.simType === "ultra-tanque";

  let controlHtml = "";
  if (usesSlider) {
    controlHtml = `
      <input type="range" id="pinSimSlider" min="0" max="100" value="${pinTestVal}" style="flex:1;min-width:140px" />
      <span class="pin-sim-readout" id="pinSimReadout">${readout}</span>
    `;
  } else if (active.simType === "temp") {
    controlHtml = `
      <input type="range" id="pinSimSlider" min="10" max="40" value="${Math.min(40, Math.max(10, pinTestVal))}" style="flex:1;min-width:120px" />
      <button type="button" class="mini-toggle ${pinTestActive ? "active" : ""}" id="btnPinSimToggle">${pinTestActive ? "Reconectar" : "Simular −127°C"}</button>
    `;
  } else {
    controlHtml = `
      <button type="button" class="btn-primary" id="btnPinSimToggle">
        ${pinTestActive ? "⏹ Apagar / Estado reposo" : "⚡ Probar este pin en vivo"}
      </button>
      <span class="pin-sim-readout" id="pinSimReadout">${readout}</span>
    `;
  }

  $("pinInspector").innerHTML = `
    <div class="pin-inspector-head">
      <span class="pin-big-badge">${active.gpio}</span>
      <div>
        <h3 style="margin:0">${active.common || active.name}</h3>
        <span class="muted">Nombre técnico: <strong>${active.name}</strong> · ${active.signal}</span>
      </div>
    </div>

    <!-- Interactive Mini-Simulator of this Pin -->
    <div class="pin-sim-box">
      <div class="pin-sim-head">
        <strong>⚡ Simulación en vivo de cómo se conecta en la maqueta</strong>
      </div>
      ${svg}
      <div class="pin-sim-controls">${controlHtml}</div>
    </div>

    <!-- Plain-Language Explanation -->
    <div class="simple-explain-box">
      <h4>💬 En palabras simples (para que cualquiera lo entienda)</h4>
      <p>${active.simple}</p>
    </div>

    <!-- Technical Explanation -->
    <div class="tech-explain-box">
      <h4>🔧 Explicación técnica (para preguntas del jurado)</h4>
      <p>${active.note}</p>
    </div>

    <div class="pin-photo-wrap">
      <img src="${active.img}" alt="${active.name}" onerror="this.parentElement.style.display='none'" />
    </div>
  `;

  const btnT = $("btnPinSimToggle");
  if (btnT) {
    btnT.addEventListener("click", () => {
      pinTestActive = !pinTestActive;
      renderPinInspector(active);
    });
  }
  const sld = $("pinSimSlider");
  if (sld) {
    sld.addEventListener("input", (e) => {
      pinTestActive = active.simType !== "temp";
      pinTestVal = Number(e.target.value);
      renderPinInspector(active);
    });
  }
}

function renderPins() {
  const left = $("espLeftCol");
  const right = $("espRightCol");
  left.innerHTML = "";
  right.innerHTML = "";

  ESP32_PINS.forEach((pin) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pin-btn";
    btn.dataset.cat = pin.cat;
    if (pin.gpio === selectedPinGpio) btn.classList.add("active");
    if (currentPinCat !== "all" && pin.cat !== currentPinCat) btn.classList.add("dimmed");

    const labelHtml = `<span class="pin-label-stack"><strong>${pin.common || pin.name}</strong><small>${pin.name}</small></span>`;
    btn.innerHTML =
      pin.side === "left"
        ? `${labelHtml}<span class="pin-gpio">${pin.gpio}</span>`
        : `<span class="pin-gpio">${pin.gpio}</span>${labelHtml}`;

    btn.addEventListener("click", () => {
      selectedPinGpio = pin.gpio;
      pinTestActive = false;
      pinTestVal = 24;
      renderPins();
    });

    (pin.side === "left" ? left : right).appendChild(btn);
  });

  const active = ESP32_PINS.find((p) => p.gpio === selectedPinGpio) || ESP32_PINS[0];
  renderPinInspector(active);
}

document.querySelectorAll("#pinFilters .filter-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentPinCat = btn.dataset.cat;
    document.querySelectorAll("#pinFilters .filter-pill").forEach((b) => b.classList.toggle("active", b === btn));
    renderPins();
  });
});

// -------------------------------------------------------------------------
// 5. EXPOSICIÓN (GUION, CRONÓMETRO, CHECKLIST, EQUIPO)
// -------------------------------------------------------------------------
function renderExposition() {
  $("scriptCards").innerHTML = SCRIPT_SECTIONS.map(
    (s) => `
    <article class="script-card">
      <header>
        <h4>${s.title}</h4>
        <span class="script-time">${s.time}</span>
      </header>
      <blockquote>${s.text}</blockquote>
    </article>
  `
  ).join("");

  const savedChecks = JSON.parse(localStorage.getItem("jubones_checks") || "{}");
  $("expoChecklist").innerHTML = EXPO_CHECKLIST.map(
    (item, idx) => `
    <label class="check-item ${savedChecks[idx] ? "checked" : ""}">
      <input type="checkbox" data-cidx="${idx}" ${savedChecks[idx] ? "checked" : ""} />
      <span>${item}</span>
    </label>
  `
  ).join("");

  $("expoChecklist").querySelectorAll("input").forEach((chk) => {
    chk.addEventListener("change", (e) => {
      const i = e.target.dataset.cidx;
      savedChecks[i] = e.target.checked;
      localStorage.setItem("jubones_checks", JSON.stringify(savedChecks));
      e.target.closest(".check-item").classList.toggle("checked", e.target.checked);
    });
  });

  $("teamGrid").innerHTML = TEAM_MEMBERS.map(
    (m) => `
    <div class="person-card">
      <img src="${m.img}" alt="${m.name}" onerror="this.style.display='none'" />
      <div><strong>${m.name}</strong><small>${m.role}</small></div>
    </div>
  `
  ).join("");

  $("teachersGrid").innerHTML = TEACHERS.map(
    (t) => `
    <div class="person-card">
      <img src="${t.img}" alt="${t.name}" onerror="this.style.display='none'" />
      <div><strong>${t.name}</strong><small>${t.role}</small></div>
    </div>
  `
  ).join("");
}

// Timer
let timerSec = 0;
let timerInterval = null;
function renderTimer() {
  const m = String(Math.floor(timerSec / 60)).padStart(2, "0");
  const s = String(timerSec % 60).padStart(2, "0");
  $("timerDisplay").textContent = `${m}:${s}`;
}

$("btnTimerToggle").addEventListener("click", (e) => {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    e.target.textContent = "▶ Continuar";
  } else {
    timerInterval = setInterval(() => {
      timerSec++;
      renderTimer();
    }, 1000);
    e.target.textContent = "⏸ Pausar";
  }
});

$("btnTimerReset").addEventListener("click", () => {
  clearInterval(timerInterval);
  timerInterval = null;
  timerSec = 0;
  renderTimer();
  $("btnTimerToggle").textContent = "▶ Iniciar";
});

// -------------------------------------------------------------------------
// 5.5. BANCO DE ESTUDIO JSON + GLOSARIO INTERACTIVO
// -------------------------------------------------------------------------
let activeBank = window.STUDY_BANK_FALLBACK || {
  glossary: [],
  flashcards: typeof FLASHCARDS !== "undefined" ? FLASHCARDS : [],
  quiz: typeof QUIZ_QUESTIONS !== "undefined" ? QUIZ_QUESTIONS : []
};

let currentGlossCat = "all";
let currentGlossQuery = "";

function renderGlossary() {
  const grid = $("glossaryGrid");
  if (!grid) return;

  const q = currentGlossQuery.trim().toLowerCase();
  const items = (activeBank.glossary || []).filter((g) => {
    const matchCat = currentGlossCat === "all" || g.cat === currentGlossCat;
    const matchText =
      !q ||
      g.term.toLowerCase().includes(q) ||
      g.simple.toLowerCase().includes(q) ||
      g.tech.toLowerCase().includes(q) ||
      g.purpose.toLowerCase().includes(q) ||
      g.device.toLowerCase().includes(q);
    return matchCat && matchText;
  });

  if (!items.length) {
    grid.innerHTML = `<div class="card" style="grid-column:1/-1;text-align:center"><p class="muted">No se encontraron términos con ese filtro.</p></div>`;
    return;
  }

  grid.innerHTML = items
    .map(
      (g) => `
    <article class="gloss-card">
      <div class="gloss-head">
        <h3>${g.term}</h3>
        <span class="gloss-cat">${g.cat}</span>
      </div>
      <div class="gloss-simple">
        <strong>💬 En fácil:</strong> ${g.simple}
      </div>
      <p class="gloss-tech"><strong>🔧 Técnico:</strong> ${g.tech}</p>
      <div class="gloss-meta">
        <div><strong>🎯 Para qué sirve:</strong> ${g.purpose}</div>
        <div><strong>🔌 Qué dispositivo lo ocupa:</strong> ${g.device}</div>
      </div>
    </article>
  `
    )
    .join("");
}

$("glossarySearch").addEventListener("input", (e) => {
  currentGlossQuery = e.target.value;
  renderGlossary();
});

document.querySelectorAll("#glossaryFilters .filter-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentGlossCat = btn.dataset.gcat;
    document.querySelectorAll("#glossaryFilters .filter-pill").forEach((b) => b.classList.toggle("active", b === btn));
    renderGlossary();
  });
});

// -------------------------------------------------------------------------
// 6. SISTEMA DE ESTUDIO (SIN XP NI RACHA · 2 TEMAS: GLOBAL VS JAVA/PSEINT)
// -------------------------------------------------------------------------
const DIFF_META = {
  basico: { label: "Básico" },
  intermedio: { label: "Intermedio" },
  experto: { label: "Experto Jurado" }
};

function loadStudyState() {
  try {
    const raw = JSON.parse(localStorage.getItem("jubones_mastered_v4") || "null");
    if (Array.isArray(raw)) return { mastered: new Set(raw) };
  } catch (_) {}
  return { mastered: new Set() };
}

let study = loadStudyState();
let currentTopic = "global"; // "global" | "codigo"
let currentDiff = "all";
let fcOnlyPending = false;
let fcDeck = [];
let fcPos = 0;

function saveStudyState() {
  localStorage.setItem("jubones_mastered_v4", JSON.stringify([...study.mastered]));
}

function getActiveFlashcards() {
  return currentTopic === "codigo" ? (activeBank.codeFlashcards || []) : (activeBank.flashcards || []);
}

function getActiveQuiz() {
  return currentTopic === "codigo" ? (activeBank.codeQuiz || []) : (activeBank.quiz || []);
}

function updateStudyHUD() {
  const allFc = [...(activeBank.flashcards || []), ...(activeBank.codeFlashcards || [])];
  const totalAll = Math.max(1, allFc.length);
  const totalPct = Math.round((study.mastered.size / totalAll) * 100);
  if ($("masteryPercent")) $("masteryPercent").textContent = `${totalPct}%`;

  const topicFc = getActiveFlashcards();
  const topicMastered = topicFc.filter((c) => study.mastered.has(c.id)).length;
  if ($("hudMastered")) $("hudMastered").textContent = `Dominadas: ${topicMastered} / ${topicFc.length}`;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildFlashcardDeck(shuffle = false) {
  fcDeck = getActiveFlashcards().filter((c) => {
    const matchDiff = currentDiff === "all" || c.diff === currentDiff;
    const matchPending = !fcOnlyPending || !study.mastered.has(c.id);
    return matchDiff && matchPending;
  });

  if (shuffle) fcDeck = shuffleArray(fcDeck);
  fcPos = 0;
  renderFlashcard();
}

function renderFlashcard() {
  updateStudyHUD();
  const fcEl = $("flashcard");
  fcEl.classList.remove("flipped");

  if (!fcDeck.length) {
    $("fcCounter").textContent = "0 tarjetas en este filtro";
    $("fcCategory").textContent = "¡COMPLETADO!";
    $("fcDiffBadge").textContent = "100%";
    $("fcDiffBadge").className = "diff-badge basico";
    $("fcImg").style.display = "none";
    $("fcQuestion").textContent = "🎉 ¡Dominaste todas las tarjetas de este nivel!";
    $("fcAnswerSimple").textContent = "Cambia de dificultad o desactiva 'Solo pendientes' para seguir repasando.";
    $("fcAnswerTech").textContent = "Todas las tarjetas del filtro actual están marcadas como dominadas.";
    $("fcExtra").textContent = "";
    $("fcStatusNote").textContent = "¡Excelente trabajo!";
    return;
  }

  if (fcPos >= fcDeck.length) fcPos = 0;
  const card = fcDeck[fcPos];
  const dMeta = DIFF_META[card.diff] || DIFF_META.basico;
  const isMastered = study.mastered.has(card.id);

  $("fcCounter").textContent = `Tarjeta ${fcPos + 1} de ${fcDeck.length}`;
  $("fcCategory").textContent = card.cat;
  $("fcDiffBadge").textContent = dMeta.label;
  $("fcDiffBadge").className = `diff-badge ${card.diff}`;
  $("fcDiffBadgeBack").textContent = dMeta.label;
  $("fcDiffBadgeBack").className = `diff-badge ${card.diff}`;

  const imgEl = $("fcImg");
  if (card.img) {
    imgEl.src = card.img;
    imgEl.style.display = "block";
    imgEl.onerror = () => { imgEl.style.display = "none"; };
  } else {
    imgEl.style.display = "none";
  }

  $("fcQuestion").textContent = card.q;
  $("fcAnswerSimple").textContent = card.simple || card.a || "";
  $("fcAnswerTech").textContent = card.tech || card.a || "";
  $("fcExtra").textContent = card.extra || "";

  $("btnRateGood").textContent = "🙂 La supe";
  $("btnRateMaster").textContent = isMastered ? "✓ Ya dominada" : "✓ Marcar dominada";
  $("fcStatusNote").textContent = isMastered ? "Estado: Dominada ✓" : "Estado: Pendiente de dominar";
}

$("flashcard").addEventListener("click", () => $("flashcard").classList.toggle("flipped"));
$("flashcard").addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    $("flashcard").classList.toggle("flipped");
  }
});

$("btnFcPrev").addEventListener("click", () => {
  if (!fcDeck.length) return;
  fcPos = (fcPos - 1 + fcDeck.length) % fcDeck.length;
  renderFlashcard();
});

$("btnFcNext").addEventListener("click", () => {
  if (!fcDeck.length) return;
  fcPos = (fcPos + 1) % fcDeck.length;
  renderFlashcard();
});

$("btnFcShuffle").addEventListener("click", () => buildFlashcardDeck(true));

$("btnFcPending").addEventListener("click", (e) => {
  fcOnlyPending = !fcOnlyPending;
  e.target.classList.toggle("active", fcOnlyPending);
  buildFlashcardDeck(false);
});

$("btnRateAgain").addEventListener("click", () => {
  if (!fcDeck.length) return;
  const card = fcDeck[fcPos];
  study.mastered.delete(card.id);
  saveStudyState();
  if (fcDeck.length > 2) {
    const [removed] = fcDeck.splice(fcPos, 1);
    fcDeck.splice(Math.min(fcPos + 2, fcDeck.length), 0, removed);
  } else {
    fcPos = (fcPos + 1) % fcDeck.length;
  }
  renderFlashcard();
});

$("btnRateGood").addEventListener("click", () => {
  if (!fcDeck.length) return;
  fcPos = (fcPos + 1) % fcDeck.length;
  renderFlashcard();
});

$("btnRateMaster").addEventListener("click", () => {
  if (!fcDeck.length) return;
  const card = fcDeck[fcPos];
  study.mastered.add(card.id);
  saveStudyState();
  if (fcOnlyPending) {
    fcDeck.splice(fcPos, 1);
    if (fcPos >= fcDeck.length) fcPos = 0;
  } else {
    fcPos = (fcPos + 1) % fcDeck.length;
  }
  renderFlashcard();
});

// Topic Chooser Logic
function openStudyTopic(topic) {
  currentTopic = topic;
  $("topicChooser").style.display = "none";
  $("studyWorkspace").classList.add("active");
  $("activeTopicTitle").textContent =
    topic === "codigo" ? "💻 Código Java y PSeInt" : "🌊 Proyecto Global JUBONES ALERT";
  updateCountAllLabel();
  buildFlashcardDeck(false);
  startQuiz();
}

document.querySelectorAll("#topicChooser .topic-card").forEach((btn) => {
  btn.addEventListener("click", () => openStudyTopic(btn.dataset.topic));
});

$("btnChangeTopic").addEventListener("click", () => {
  stopQuizTimer();
  $("studyWorkspace").classList.remove("active");
  $("topicChooser").style.display = "grid";
});

// Practice sub-tabs
document.querySelectorAll(".practice-tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    const tab = btn.dataset.ptab;
    document.querySelectorAll(".practice-tab").forEach((b) => b.classList.toggle("active", b === btn));
    document.querySelectorAll(".practice-panel").forEach((p) => p.classList.toggle("active", p.id === `panel-${tab}`));
    if (tab === "quiz") startQuizTimer();
    else stopQuizTimer();
  });
});

// Difficulty selector (applies to both Flashcards & Quiz)
document.querySelectorAll("#diffSelector .diff-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentDiff = btn.dataset.diff;
    document.querySelectorAll("#diffSelector .diff-pill").forEach((b) => b.classList.toggle("active", b === btn));
    updateCountAllLabel();
    buildFlashcardDeck(false);
    startQuiz();
  });
});

// Quiz count selector (10, 20, 40, all)
let selectedQuizCount = "10";

function updateCountAllLabel() {
  const pool = getActiveQuiz().filter((q) => currentDiff === "all" || q.diff === currentDiff);
  const btnAll = $("btnCountAll");
  if (btnAll) btnAll.textContent = `Todas (${pool.length})`;
}

document.querySelectorAll("#quizCountSelector .count-pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    selectedQuizCount = btn.dataset.qcount;
    document.querySelectorAll("#quizCountSelector .count-pill").forEach((b) => b.classList.toggle("active", b === btn));
    startQuiz();
  });
});

$("btnResetProgress").addEventListener("click", () => {
  const topicIds = new Set(getActiveFlashcards().map((c) => c.id));
  topicIds.forEach((id) => study.mastered.delete(id));
  saveStudyState();
  buildFlashcardDeck(false);
  startQuiz();
});

// Custom JSON Uploader
$("inputCustomJson").addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!parsed.flashcards || !parsed.quiz) {
        alert("El JSON debe contener las listas 'flashcards' y 'quiz'.");
        return;
      }
      activeBank = parsed;
      updateCountAllLabel();
      renderGlossary();
      buildFlashcardDeck(false);
      startQuiz();
      alert("✅ Banco JSON cargado correctamente.");
    } catch (err) {
      alert("Error al leer el archivo JSON: " + err.message);
    }
  };
  reader.readAsText(file, "UTF-8");
});

// Enhanced Quiz Engine with 1-Minute Countdown Timer (NO XP / NO STREAK)
let quizDeck = [];
let quizIdx = 0;
let quizScore = 0;
let quizWrongList = [];
let quizAnswered = false;
let quizTimeLeft = 60;
let quizTimerInterval = null;

function stopQuizTimer() {
  if (quizTimerInterval) {
    clearInterval(quizTimerInterval);
    quizTimerInterval = null;
  }
}

function isQuizVisible() {
  const v = $("view-practica");
  const w = $("studyWorkspace");
  const p = $("panel-quiz");
  return v && v.classList.contains("active") && w && w.classList.contains("active") && p && p.classList.contains("active");
}

function updateQuizTimerUI() {
  const el = $("quizTimerPill");
  if (!el) return;
  const m = String(Math.floor(quizTimeLeft / 60)).padStart(2, "0");
  const s = String(quizTimeLeft % 60).padStart(2, "0");
  el.textContent = `⏱️ ${m}:${s}`;
  el.classList.remove("warn", "danger");
  if (quizTimeLeft <= 10) el.classList.add("danger");
  else if (quizTimeLeft <= 20) el.classList.add("warn");
}

function startQuizTimer() {
  stopQuizTimer();
  if (quizAnswered || quizIdx >= quizDeck.length) return;
  updateQuizTimerUI();

  quizTimerInterval = setInterval(() => {
    if (!isQuizVisible() || quizAnswered) return;
    quizTimeLeft--;
    updateQuizTimerUI();
    if (quizTimeLeft <= 0) {
      stopQuizTimer();
      handleQuizTimeout();
    }
  }, 1000);
}

function handleQuizTimeout() {
  if (quizAnswered || quizIdx >= quizDeck.length) return;
  quizAnswered = true;
  const item = quizDeck[quizIdx];
  quizWrongList.push(item);

  const container = $("quizContainer");
  container.querySelectorAll(".quiz-opt").forEach((b, i) => {
    b.disabled = true;
    if (i === item.correct) b.classList.add("correct");
  });

  $("quizFeedbackArea").innerHTML = `
    <div class="quiz-feedback" style="border-left-color:#ef4444">
      <strong>⌛ ¡Tiempo agotado (1:00)!</strong><br/>
      <strong>Respuesta correcta:</strong> ${item.options[item.correct]}<br/>
      ${item.explain}
    </div>
    <button type="button" class="btn-primary" id="btnQuizNext">
      ${quizIdx + 1 === quizDeck.length ? "Ver resultado final →" : "Siguiente pregunta →"}
    </button>
  `;

  $("btnQuizNext").addEventListener("click", () => {
    quizIdx++;
    quizAnswered = false;
    renderQuiz();
  });
}

function startQuiz() {
  stopQuizTimer();
  const pool = shuffleArray(getActiveQuiz().filter((q) => currentDiff === "all" || q.diff === currentDiff));
  const limit = selectedQuizCount === "all" ? pool.length : Math.min(Number(selectedQuizCount), pool.length);
  quizDeck = pool.slice(0, limit);
  quizIdx = 0;
  quizScore = 0;
  quizWrongList = [];
  quizAnswered = false;
  renderQuiz();
}

function renderQuiz() {
  stopQuizTimer();
  const container = $("quizContainer");
  if (!quizDeck.length) {
    container.innerHTML = `<p class="muted">No hay preguntas disponibles para esta dificultad.</p>`;
    return;
  }

  if (quizIdx >= quizDeck.length) {
    const pct = Math.round((quizScore / quizDeck.length) * 100);
    const reviewHtml = quizWrongList.length
      ? `<div class="review-list">
          <h4 style="margin:6px 0 2px;color:#fca5a5">📌 Preguntas para reforzar (${quizWrongList.length}):</h4>
          ${quizWrongList
            .map(
              (w) => `
            <div class="review-item">
              <strong>${w.q}</strong>
              <span class="muted">✅ Correcta: ${w.options[w.correct]}</span><br/>
              <small style="color:#bae6fd">${w.explain}</small>
            </div>
          `
            )
            .join("")}
        </div>`
      : `<div class="callout-info" style="margin:14px 0">🏆 ¡Puntaje perfecto! No fallaste ninguna pregunta en esta ronda.</div>`;

    container.innerHTML = `
      <span class="eyebrow">SIMULACRO COMPLETADO · ${currentDiff === "all" ? "TODOS LOS NIVELES" : DIFF_META[currentDiff].label.toUpperCase()}</span>
      <h3>Puntaje final: ${quizScore} / ${quizDeck.length} (${pct}%)</h3>
      <p class="muted">${pct >= 80 ? "¡Excelente dominio! Puedes probar con más preguntas, cambiar de nivel o practicar el otro tema." : "Buen entrenamiento. Revisa abajo los puntos que fallaste y repite el simulacro."}</p>
      ${reviewHtml}
      <button type="button" class="btn-primary" id="btnQuizRestart">🔄 Nueva ronda mezclada</button>
    `;
    $("btnQuizRestart").addEventListener("click", startQuiz);
    return;
  }

  const item = quizDeck[quizIdx];
  const dMeta = DIFF_META[item.diff] || DIFF_META.basico;
  const progressPct = Math.round((quizIdx / quizDeck.length) * 100);
  quizTimeLeft = 60;

  container.innerHTML = `
    <div class="fc-meta">
      <span>Pregunta ${quizIdx + 1} de ${quizDeck.length}</span>
      <span class="diff-badge ${item.diff}">${dMeta.label}</span>
      <span class="quiz-timer-pill" id="quizTimerPill">⏱️ 01:00</span>
      <span>Puntaje: <strong>${quizScore}</strong></span>
    </div>
    <div class="quiz-progress-track"><div class="quiz-progress-fill" style="width:${progressPct}%"></div></div>
    <div class="quiz-question-top">
      <img src="${item.img}" alt="Componente relacionado" class="quiz-img" onerror="this.style.display='none'" />
      <h3 style="margin:0">${item.q}</h3>
    </div>
    <div class="quiz-options">
      ${item.options.map((opt, i) => `<button type="button" class="quiz-opt" data-oi="${i}">${opt}</button>`).join("")}
    </div>
    <div id="quizFeedbackArea"></div>
  `;

  startQuizTimer();

  container.querySelectorAll(".quiz-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (quizAnswered) return;
      quizAnswered = true;
      stopQuizTimer();

      const chosen = Number(btn.dataset.oi);
      const isRight = chosen === item.correct;
      if (isRight) quizScore++;
      else quizWrongList.push(item);

      container.querySelectorAll(".quiz-opt").forEach((b, i) => {
        b.disabled = true;
        if (i === item.correct) b.classList.add("correct");
        else if (i === chosen && !isRight) b.classList.add("wrong");
      });

      $("quizFeedbackArea").innerHTML = `
        <div class="quiz-feedback">
          <strong>${isRight ? "✅ ¡Correcto!" : "❌ Respuesta incorrecta"}</strong><br/>
          ${item.explain}
        </div>
        <button type="button" class="btn-primary" id="btnQuizNext">
          ${quizIdx + 1 === quizDeck.length ? "Ver resultado final →" : "Siguiente pregunta →"}
        </button>
      `;

      $("btnQuizNext").addEventListener("click", () => {
        quizIdx++;
        quizAnswered = false;
        renderQuiz();
      });
    });
  });
}

// Try loading external banco-estudio.json automatically when running over HTTP/Live Server
async function loadExternalJsonBank() {
  try {
    const resp = await fetch("banco-estudio.json", { cache: "no-store" });
    if (!resp.ok) return;
    const data = await resp.json();
    if (data && Array.isArray(data.flashcards) && Array.isArray(data.quiz)) {
      activeBank = data;
      updateCountAllLabel();
      renderGlossary();
      buildFlashcardDeck(false);
      startQuiz();
    }
  } catch (_) {
    // When opened directly via file://, STUDY_BANK_FALLBACK is already active seamlessly.
  }
}

// -------------------------------------------------------------------------
// INICIALIZACIÓN
// -------------------------------------------------------------------------
updateSimulator();
renderPipeline(0);
renderComponentGallery();
runMedianDemo();
renderPins();
renderGlossary();
renderExposition();
updateCountAllLabel();
buildFlashcardDeck(false);
startQuiz();
loadExternalJsonBank();

// -------------------------------------------------------------------------
// 7. EXPLORADOR VISUAL DE CÓDIGO: PSEINT Y JAVA
// -------------------------------------------------------------------------
const PSEINT_BLOCKS = [
  {
    step: "BLOQUE 01",
    title: "Validadores (Funcion)",
    sub: "ValidarNivel, Temp, Turbidez, Luz",
    simple: "Son 4 filtros de seguridad que revisan si el número que escribió el usuario tiene sentido antes de guardarlo (por ejemplo, que el nivel del río no sea negativo ni mayor a 200 cm).",
    tech: "Funciones que retornan un valor Logico (Verdadero/Falso) evaluando el rango con el operador Y: valor >= 0 Y valor <= maximo.",
    tip: "Rangos: Nivel 0–200 cm · Temperatura 0–50 °C · Turbidez 0–1000 NTU · Iluminación 0–100000 lux.",
    snippet: `Funcion valido <- ValidarNivel(nivel, maximo)
    Definir valido Como Logico
    valido <- nivel >= 0 Y nivel <= maximo
FinFuncion`
  },
  {
    step: "BLOQUE 02",
    title: "Clasificadores (Si / SiNo)",
    sub: "ClasificarNivel, Temp, Turb, Luz",
    simple: "Traducen los números en palabras claras que cualquiera entiende: NORMAL, PRECAUCIÓN, ALERTA o CRÍTICO; FRÍA o CÁLIDA; CLARA o TURBIA; DÍA o NOCHE.",
    tech: "Funciones con condicionales anidados Si / SiNo que devuelven una Cadena de texto según los umbrales de simulación.",
    tip: "Nivel: <50 NORMAL, <100 PRECAUCION, <150 ALERTA, ≥150 CRITICO. Luz: <1000 lux = NOCHE, ≥1000 = DIA.",
    snippet: `Funcion estado <- ClasificarNivel(nivel)
    Si nivel < 50 Entonces
        estado <- "NORMAL"
    SiNo
        Si nivel < 100 Entonces
            estado <- "PRECAUCION"
        SiNo
            Si nivel < 150 Entonces
                estado <- "ALERTA"
            SiNo
                estado <- "CRITICO"
            FinSi
        FinSi
    FinSi
FinFuncion`
  },
  {
    step: "BLOQUE 03",
    title: "SubProcesos y Promedio",
    sub: "MostrarMenu, MostrarEstado, Promedio",
    simple: "Separan tareas repetitivas en piezas reutilizables: uno imprime el menú de 7 opciones, otro imprime la ficha completa del río y otro calcula promedios sin dividir por cero.",
    tech: "SubProceso (equivalente a void en Java, no retorna valor) y Funcion CalcularPromedio(suma, cantidad) con validación cantidad > 0.",
    tip: "Evitar repetir código hace el algoritmo más limpio y fácil de mantener.",
    snippet: `Funcion promedio <- CalcularPromedio(suma, cantidad)
    Si cantidad > 0 Entonces
        promedio <- suma / cantidad
    SiNo
        promedio <- 0
    FinSi
FinFuncion`
  },
  {
    step: "BLOQUE 04",
    title: "Arreglos Paralelos [5]",
    sub: "10 arreglos con Dimension",
    simple: "Crea 10 listas de 5 espacios cada una para guardar hasta 5 lecturas completas del río. Todas usan el mismo número de posición (conta) para no mezclar datos.",
    tech: "Dimension dato[5], estados[5], alertas[5], compuertas[5], temperaturas[5], turbideces[5], estadosTemp[5], estadosTurb[5], iluminaciones[5], estadosLuz[5].",
    tip: "En PSeInt los índices van del 1 al 5 (a diferencia de Java que va del 0 al 4).",
    snippet: `Dimension dato[5]
Dimension estados[5]
Dimension alertas[5]
Dimension compuertas[5]
Dimension temperaturas[5]
conta <- 0
simulacion <- Verdadero`
  },
  {
    step: "BLOQUE 05",
    title: "Ciclo Principal + Menú",
    sub: "Mientras + Segun (1 al 7)",
    simple: "Mantiene el programa vivo mostrando el menú una y otra vez hasta que el usuario elige la opción 7 ('Finalizar programa').",
    tech: "Bucle Mientras simulacion = Verdadero Hacer combinado con estructura de selección múltiple Segun num Hacer y De Otro Modo.",
    tip: "Si el usuario escribe un número fuera de 1–7, De Otro Modo muestra un mensaje de error sin cerrar el programa.",
    snippet: `Mientras simulacion = Verdadero Hacer
    MostrarMenu(s)
    Leer num
    Segun num Hacer
        1: // Registrar lectura
        2: // Consultar estado actual
        ...
        7: simulacion <- Falso
        De Otro Modo:
            Escribir "Opcion incorrecta."
    FinSegun
FinMientras`
  },
  {
    step: "BLOQUE 06",
    title: "Captura Segura (Repetir)",
    sub: "Repetir ... Hasta Que",
    simple: "Si el usuario ingresa un número fuera de rango (por ejemplo −5 cm), el programa no lo deja avanzar y vuelve a pedir el dato hasta que sea válido.",
    tech: "Bucle post-condición Repetir ... Hasta Que Validar...(valor, max) aplicado a las 4 variables en la opción 1 (si conta < 5).",
    tip: "Se ejecuta al menos una vez antes de comprobar la condición.",
    snippet: `Repetir
    Escribir "Ingrese el nivel del rio en centimetros:"
    Leer nivel
    Si ValidarNivel(nivel, 200) Entonces
        Escribir "dato valido"
    SiNo
        Escribir "Dato no valido. Ingrese entre 0 y 200."
    FinSi
Hasta Que ValidarNivel(nivel, 200)`
  },
  {
    step: "BLOQUE 07",
    title: "Compuerta y Alerta (O)",
    sub: "Lógica de riesgo y variación",
    simple: "Decide automáticamente abrir la compuerta si el río está en ALERTA o CRÍTICO, y dispara una alerta preventiva también si el agua subió 20 cm o más de golpe.",
    tech: "Operador lógico O (disyunción): variacion <- nivel - dato[conta - 1]; si estado es ALERTA/CRITICO o variacion >= 20 marca alertas[conta] <- Verdadero.",
    tip: "Así detecta tanto niveles altos absolutos como crecidas súbitas (≥20 cm).",
    snippet: `compuertas[conta] <- "CERRADO"
Si estadoActual = "ALERTA" O estadoActual = "CRITICO" Entonces
    compuertas[conta] <- "ABIERTO"
FinSi

Si estadoActual = "ALERTA" O estadoActual = "CRITICO" O variacion >= 20 Entonces
    alertas[conta] <- Verdadero
    contadorAlertas <- contadorAlertas + 1
FinSi`
  },
  {
    step: "BLOQUE 08",
    title: "Recorridos y Estadísticas",
    sub: "Para i <- 1 Hasta conta",
    simple: "Recorre todas las lecturas guardadas para mostrar el historial (opción 3), detectar subidas bruscas (opción 4), listar solo alertas (opción 5) y calcular máximos, mínimos y promedios (opción 6).",
    tech: "Bucles Para controlados por contador (i <- 1 Hasta conta, o i <- 2 en opción 4 para comparar dato[i] - dato[i-1]).",
    tip: "En opción 6 inicializa maximo y minimo con el primer elemento [1] antes de recorrer.",
    snippet: `Para i <- 1 Hasta conta Hacer
    suma <- suma + dato[i]
    Si dato[i] > maximo Entonces maximo <- dato[i] FinSi
    Si dato[i] < minimo Entonces minimo <- dato[i] FinSi
FinPara
promedio <- CalcularPromedio(suma, conta)`
  }
];

const JAVA_BLOCKS = [
  {
    step: "MÉTODO 01",
    title: "Clase, Scanner y LIMITE",
    sub: "Estructura base de la clase",
    simple: "Define la clase principal del programa, crea el lector de teclado (Scanner) y fija el límite de 5 lecturas en una constante para no repetir el número 5 por todo el código.",
    tech: "public class SimulacionMonitoreoRioJubones con atributos static Scanner entrada y static final int LIMITE = 5.",
    tip: "Usar 'final' impide que LIMITE cambie accidentalmente durante la ejecución.",
    snippet: `import java.util.Scanner;

public class SimulacionMonitoreoRioJubones {
    static Scanner entrada = new Scanner(System.in);
    static final int LIMITE = 5;`
  },
  {
    step: "MÉTODO 02",
    title: "Validadores (boolean)",
    sub: "validarNivel, Temp, Turb, Luz",
    simple: "Cuatro métodos cortos y directos que devuelven verdadero (true) o falso (false) según si el dato está dentro del rango permitido.",
    tech: "Métodos static boolean con operador lógico && (AND). Reemplazan al 'Y' de PSeInt en una sola línea return.",
    tip: "En Java los decimales usan el tipo 'double' en lugar de 'Real'.",
    snippet: `static boolean validarNivel(double nivel, double maximo) {
    return nivel >= 0 && nivel <= maximo;
}
static boolean validarTemperatura(double temp, double maximo) {
    return temp >= 0 && temp <= maximo;
}`
  },
  {
    step: "MÉTODO 03",
    title: "Clasificadores (String)",
    sub: "Retornos tempranos limpios",
    simple: "Convierten cada número en su etiqueta de estado (NORMAL, ALERTA, TEMPLADA, TURBIA, DIA/NOCHE) de forma muy ordenada y fácil de leer.",
    tech: "Métodos static String usando 'early return' (if (...) return ...;), evitando anidar muchos else-if como en PSeInt.",
    tip: "Apenas se cumple una condición, return entrega el resultado y sale del método.",
    snippet: `static String clasificarNivel(double nivel) {
    if (nivel < 50) return "NORMAL";
    if (nivel < 100) return "PRECAUCION";
    if (nivel < 150) return "ALERTA";
    return "CRITICO";
}`
  },
  {
    step: "MÉTODO 04",
    title: "leerNumero() Anti-Errores",
    sub: "Protección contra letras",
    simple: "Si el usuario escribe por error 'hola' en vez de un número, en vez de que el programa se cierre con error, le avisa y vuelve a pedir un número.",
    tech: "Bucle while (true) que comprueba entrada.hasNextDouble(); si no es número, descarta el token inválido con entrada.next().",
    tip: "Mejora clave de Java respecto a PSeInt para evitar InputMismatchException.",
    snippet: `static double leerNumero(String mensaje) {
    while (true) {
        System.out.println(mensaje);
        if (entrada.hasNextDouble()) return entrada.nextDouble();
        System.out.println("Entrada no valida. Ingrese un numero.");
        entrada.next();
    }
}`
  },
  {
    step: "MÉTODO 05",
    title: "mostrarMenu, Estado y Promedio",
    sub: "Métodos void y cálculo seguro",
    simple: "Organizan todo lo que sale en pantalla (el menú de 7 opciones y el resumen del río) y calculan el promedio protegiendo contra dividir entre cero.",
    tech: "Métodos static void (no devuelven valor, equivalentes a SubProceso en PSeInt) y static double calcularPromedio(double suma, int cantidad).",
    tip: "System.out.println() equivale a 'Escribir' en PSeInt.",
    snippet: `static double calcularPromedio(double suma, int cantidad) {
    if (cantidad > 0) return suma / cantidad;
    return 0;
}`
  },
  {
    step: "MÉTODO 06",
    title: "Arreglos 0..4 en main()",
    sub: "Diferencia clave con PSeInt",
    simple: "Guarda las 5 lecturas en 10 arreglos paralelos, pero ¡ojo!: en Java la primera lectura se guarda en la posición 0 y la quinta en la posición 4.",
    tech: "double[] dato = new double[LIMITE], String[] estados, boolean[] alertas. Al guardar: int indice = conta; conta++; al consultar actual: indice = conta - 1.",
    tip: "Al imprimir al usuario suma (i + 1) para mostrar 'Lectura 1' en vez de 'Lectura 0'.",
    snippet: `double[] dato = new double[LIMITE];
String[] estados = new String[LIMITE];
boolean[] alertas = new boolean[LIMITE];

int indice = conta; // 0 en la primera lectura
conta++;
dato[indice] = nivel;`
  },
  {
    step: "MÉTODO 07",
    title: "switch, do-while y .equals()",
    sub: "Control principal en main()",
    simple: "El menú funciona con switch-case, las validaciones con do-while y las comparaciones de palabras con .equals() para saber si hay ALERTA o CRITICO.",
    tech: "En Java los String son objetos: nunca se comparan con == sino con .equals('ALERTA'). Cada case termina con break; y al final cierra Scanner con entrada.close().",
    tip: "También usa el operador ternario: variacion = (conta == 1) ? 0 : nivel - dato[indice - 1];",
    snippet: `if (estados[indice].equals("ALERTA") ||
        estados[indice].equals("CRITICO")) {
    compuertas[indice] = "ABIERTO";
}`
  },
  {
    step: "MÉTODO 08",
    title: "Bucles for (Opciones 3–6)",
    sub: "Historial, Aumentos y Estadísticas",
    simple: "Recorre las lecturas guardadas con for (int i = 0; i < conta; i++) para listar el historial, detectar subidas ≥20 cm, filtrar alertas y calcular máximos, mínimos y promedios.",
    tech: "En case 4 empieza en i = 1 para restar dato[i] - dato[i - 1]. En case 6 acumula con += y llama a calcularPromedio(), clasificarTemperatura() y clasificarTurbidez().",
    tip: "Compara cada opción: case 3 (historial), case 4 (variación), case 5 (alertas), case 6 (estadísticas).",
    snippet: `for (int i = 0; i < conta; i++) {
    suma += dato[i];
    if (dato[i] > maximo) maximo = dato[i];
    if (dato[i] < minimo) minimo = dato[i];
}
double promedio = calcularPromedio(suma, conta);`
  }
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function renderCodeExplorer(blocks, gridId, detailId, activeIdx = 0) {
  const grid = $(gridId);
  const detail = $(detailId);
  if (!grid || !detail) return;

  grid.innerHTML = blocks
    .map(
      (b, i) => `
    <button type="button" class="code-map-btn ${i === activeIdx ? "active" : ""}" data-cidx="${i}">
      <span class="code-map-step">${b.step}</span>
      <strong>${b.title}</strong>
      <small>${b.sub}</small>
    </button>
  `
    )
    .join("");

  grid.querySelectorAll(".code-map-btn").forEach((btn) => {
    btn.addEventListener("click", () => renderCodeExplorer(blocks, gridId, detailId, Number(btn.dataset.cidx)));
  });

  const b = blocks[activeIdx];
  detail.innerHTML = `
    <span class="eyebrow">${b.step} · ${b.sub.toUpperCase()}</span>
    <h3 style="margin:0 0 8px">${b.title}</h3>
    <div class="code-detail-grid">
      <div>
        <div class="simple-explain-box" style="margin-top:0">
          <h4>💬 En palabras simples</h4>
          <p>${b.simple}</p>
        </div>
        <div class="tech-explain-box" style="margin-bottom:10px">
          <h4>🔧 Cómo funciona técnicamente</h4>
          <p>${b.tech}</p>
        </div>
        <div class="callout-info"><strong>🎯 Clave para recordar:</strong> ${b.tip}</div>
      </div>
      <div>
        <div class="db-raw-label">Fragmento real de este bloque:</div>
        <pre class="code-snippet-pre"><code>${escapeHtml(b.snippet)}</code></pre>
      </div>
    </div>
  `;
}

function initFullCodes() {
  const codes = window.FULL_CODES || { pseint: "No disponible", java: "No disponible" };
  if ($("pseintFullCode")) $("pseintFullCode").textContent = codes.pseint;
  if ($("javaFullCode")) $("javaFullCode").textContent = codes.java;

  if ($("btnTogglePseintCode")) {
    $("btnTogglePseintCode").addEventListener("click", () => {
      $("pseintCodeWrap").classList.toggle("open");
    });
  }
  if ($("btnToggleJavaCode")) {
    $("btnToggleJavaCode").addEventListener("click", () => {
      $("javaCodeWrap").classList.toggle("open");
    });
  }
  if ($("btnCopyPseint")) {
    $("btnCopyPseint").addEventListener("click", async (e) => {
      try {
        await navigator.clipboard.writeText(codes.pseint);
        e.target.textContent = "✅ Copiado";
        setTimeout(() => { e.target.textContent = "📋 Copiar código"; }, 1800);
      } catch (_) {}
    });
  }
  if ($("btnCopyJava")) {
    $("btnCopyJava").addEventListener("click", async (e) => {
      try {
        await navigator.clipboard.writeText(codes.java);
        e.target.textContent = "✅ Copiado";
        setTimeout(() => { e.target.textContent = "📋 Copiar código"; }, 1800);
      } catch (_) {}
    });
  }
}

renderCodeExplorer(PSEINT_BLOCKS, "pseintBlocks", "pseintDetail", 0);
renderCodeExplorer(JAVA_BLOCKS, "javaBlocks", "javaDetail", 0);
initFullCodes();

// -------------------------------------------------------------------------
// 8. ANIMADORES PASO A PASO (PSEINT Y JAVA) + INVENTARIO DE 13 MÉTODOS JAVA
// -------------------------------------------------------------------------
const JAVA_METHODS_13 = [
  { sig: "validarNivel(nivel, max)", role: "Valida 0–200 cm (boolean)" },
  { sig: "clasificarNivel(nivel)", role: "NORMAL / PREC / ALERTA / CRITICO" },
  { sig: "validarTemperatura(t, max)", role: "Valida 0–50 °C (boolean)" },
  { sig: "clasificarTemperatura(t)", role: "FRIA / TEMPLADA / CALIDA / MUY ALTA" },
  { sig: "validarTurbidez(tb, max)", role: "Valida 0–1000 NTU (boolean)" },
  { sig: "clasificarTurbidez(tb)", role: "CLARA / MODERADA / TURBIA / MUY TURBIA" },
  { sig: "validarIluminacion(lx, max)", role: "Valida 0–100000 lux (boolean)" },
  { sig: "clasificarIluminacion(lx)", role: "<1000 NOCHE / ≥1000 DIA" },
  { sig: "calcularPromedio(suma, n)", role: "Promedio seguro (evita /0)" },
  { sig: "mostrarMenu()", role: "Imprime las 7 opciones (void)" },
  { sig: "mostrarEstado(...)", role: "Imprime ficha con 9 parámetros (void)" },
  { sig: "leerNumero(mensaje)", role: "Rechaza letras con hasNextDouble()" },
  { sig: "main(String[] args)", role: "Arreglos 0..4, while, switch, for y close()" }
];

if ($("javaMethodsSummary")) {
  $("javaMethodsSummary").innerHTML = JAVA_METHODS_13.map(
    (m) => `<div class="method-pill"><code>${m.sig}</code><span>${m.role}</span></div>`
  ).join("");
}

const PSEINT_ANIM_SCENARIOS = {
  normal: [
    { node: "1. Mientras", title: "Entra al bucle principal Mientras", desc: "Como simulacion = Verdadero, el programa mantiene vivo el menú.", console: "> simulacion = Verdadero\n> Entrando a Mientras..." },
    { node: "2. MostrarMenu", title: "SubProceso MostrarMenu(s) + Leer num", desc: "Imprime las 7 opciones y el usuario escoge la opción 1 (Registrar lectura).", console: "=== MONITOREO DEL RIO JUBONES ===\n1. Registrar lectura...\n> Usuario ingresa: 1" },
    { node: "3. Segun 1", title: "Segun num Hacer → Caso 1 (conta < 5)", desc: "Verifica que hay espacio en los arreglos (conta = 0 < 5).", console: "> Caso 1 seleccionado\n> conta = 0 < 5 → Hay espacio disponible" },
    { node: "4. Repetir/Validar", title: "4 bucles Repetir ... Hasta Que", desc: "Pide y valida Nivel (35 cm), Temp (24 °C), Turb (15 NTU) y Luz (2500 lux). Todos válidos.", console: "> ValidarNivel(35, 200) → Verdadero\n> ValidarTemperatura(24, 50) → Verdadero\n> ValidarTurbidez(15, 1000) → Verdadero\n> ValidarIluminacion(2500, 100000) → Verdadero" },
    { node: "5. Arreglos [1]", title: "conta <- conta + 1 y guarda en [1]", desc: "En PSeInt los arreglos empiezan en 1. Guarda los datos en la posición [1] de los 10 arreglos.", console: "> conta ahora vale 1\n> dato[1]=35 | temp[1]=24 | turb[1]=15 | lux[1]=2500" },
    { node: "6. Clasificar", title: "Llama a los 4 clasificadores", desc: "Traduce números a palabras: NORMAL, TEMPLADA, CLARA y DIA.", console: "> ClasificarNivel(35) = 'NORMAL'\n> ClasificarTemperatura(24) = 'TEMPLADA'\n> ClasificarTurbidez(15) = 'CLARA'\n> ClasificarIluminacion(2500) = 'DIA'" },
    { node: "7. Compuerta/Alerta", title: "Evalúa Compuerta y Alerta Preventiva", desc: "Como es NORMAL y variacion = 0, la compuerta queda CERRADO y alertas[1] = Falso.", console: "> compuertas[1] = 'CERRADO'\n> alertas[1] = Falso\n> MostrarEstado() imprime el resumen final." }
  ],
  alerta: [
    { node: "1. Segun 1", title: "Registra 2da lectura (previa = 40 cm)", desc: "Ya existe dato[1] = 40 cm. El usuario registra una subida fuerte: 120 cm.", console: "> Lectura previa dato[1] = 40 cm\n> Nueva entrada: nivel = 120 cm, lux = 300" },
    { node: "2. Validar", title: "Repetir / Hasta Que valida rangos", desc: "120 está entre 0 y 200 → dato válido. Pasa a guardar en posición [2].", console: "> ValidarNivel(120, 200) = Verdadero\n> conta pasa a 2 → dato[2] = 120" },
    { node: "3. Clasificar", title: "ClasificarNivel(120) → ALERTA", desc: "Como 100 ≤ 120 < 150, clasifica en ALERTA. Con 300 lux (<1000) clasifica NOCHE.", console: "> estados[2] = 'ALERTA'\n> estadosLuz[2] = 'NOCHE'" },
    { node: "4. Variación", title: "Calcula variacion = 120 − 40 = 80 cm", desc: "Compara con dato[conta - 1] y detecta un aumento brusco de +80 cm (≥20 cm).", console: "> variacion = 120 - 40 = +80 cm (>= 20!)" },
    { node: "5. Compuerta", title: "Si ALERTA O CRITICO → ABIERTO", desc: "La condición con el operador O es verdadera: compuertas[2] cambia a 'ABIERTO'.", console: "> compuertas[2] = 'ABIERTO'" },
    { node: "6. Alerta Preventiva", title: "Dispara ¡ALERTA PREVENTIVA!", desc: "Marca alertas[2] <- Verdadero, suma 1 a contadorAlertas y avisa en pantalla.", console: "> alertas[2] = Verdadero | contadorAlertas = 1\n> ¡ALERTA PREVENTIVA! Se detecto condicion de riesgo." }
  ],
  invalido: [
    { node: "1. Repetir", title: "Entra al bucle Repetir", desc: "El usuario escribe por error nivel = −5 cm.", console: "> Ingrese el nivel del rio en centimetros:\n> Usuario ingresa: -5" },
    { node: "2. ValidarNivel", title: "ValidarNivel(-5, 200) → Falso", desc: "Como −5 >= 0 es Falso, entra al SiNo y muestra el aviso de error.", console: "> ValidarNivel(-5, 200) = Falso\n> Dato no valido. Ingrese un valor entre 0 y 200." },
    { node: "3. Hasta Que", title: "La condición NO se cumple → Repite", desc: "El bucle vuelve arriba automáticamente sin guardar basura en los arreglos.", console: "> Volviendo a pedir el nivel..." },
    { node: "4. Dato Válido", title: "Usuario corrige a 65 cm → Sale del bucle", desc: "ValidarNivel(65, 200) da Verdadero y el algoritmo continúa con Temperatura.", console: "> Usuario ingresa: 65\n> dato valido → Sale de Repetir" }
  ],
  estadisticas: [
    { node: "1. Segun 6", title: "Opción 6: Estadísticas (Si conta > 0)", desc: "Comprueba que haya al menos 1 lectura registrada antes de calcular.", console: "> conta = 3 > 0 → Puede calcular estadisticas" },
    { node: "2. Inicializar", title: "maximo y minimo arrancan en dato[1]", desc: "Nunca inicializa en 0 para evitar mínimos falsos. suma empieza en 0.", console: "> maximo = dato[1] (35) | minimo = dato[1] (35)\n> suma = 0" },
    { node: "3. Para i<-1..conta", title: "Recorre las 3 lecturas con Para", desc: "Acumula sumas y actualiza máximo y mínimo de nivel, temperatura y turbidez.", console: "> i=1 (35) | i=2 (120) | i=3 (85)\n> maximo = 120 | minimo = 35 | suma = 240" },
    { node: "4. CalcularPromedio", title: "Llama a CalcularPromedio(240, 3)", desc: "Divide 240 / 3 = 80 cm y además clasifica la temperatura y turbidez promedio.", console: "> Nivel promedio: 80.0 cm\n> Temp promedio: TEMPLADA | Turbidez prom: MODERADA" }
  ]
};

const JAVA_ANIM_SCENARIOS = {
  normal: [
    { node: "1. main() + while", title: "main() inicia 10 arreglos [0..4] y while(simulacion)", desc: "Crea double[] dato = new double[LIMITE] (índices 0 al 4) y entra al ciclo.", console: "> LIMITE = 5 | conta = 0 | simulacion = true" },
    { node: "2. mostrarMenu()", title: "Llama a mostrarMenu() y leerNumero()", desc: "Imprime menú y hace cast (int) leerNumero() para obtener num = 1.", console: "> num = (int) leerNumero(...) → 1\n> Entra a switch(1) → case 1:" },
    { node: "3. do-while + validar", title: "4 bucles do { } while (!validar...())", desc: "Valida nivel=35, temp=24, turb=15, lux=2500 con &&. Al ser true, !true es false y sale.", console: "> validarNivel(35, 200) → true\n> validarTemperatura(24, 50) → true\n> validarTurbidez(15, 1000) → true\n> validarIluminacion(2500, 100000) → true" },
    { node: "4. indice = conta", title: "Guarda en índice 0 y luego conta++", desc: "En Java los arreglos empiezan en 0: indice=0, conta pasa a 1.", console: "> indice = 0 | conta = 1\n> dato[0] = 35.0 | temperaturas[0] = 24.0" },
    { node: "5. clasificar...()", title: "Métodos con early return", desc: "clasificarNivel(35) retorna 'NORMAL' al instante en la primera línea if.", console: "> estados[0] = 'NORMAL'\n> estadosTemp[0] = 'TEMPLADA'\n> estadosLuz[0] = 'DIA'" },
    { node: "6. mostrarEstado()", title: "Llama a mostrarEstado() y break;", desc: "Imprime los 9 datos en consola y break; sale del switch hacia el siguiente turno del while.", console: "ESTADO ACTUAL DEL RIO\nNivel: 35.0 cm | NORMAL | CERRADO\n> break; vuelve al menú" }
  ],
  alerta: [
    { node: "1. case 1", title: "2da lectura: nivel = 120 cm (dato[0] = 40)", desc: "indice = 1, conta pasa a 2. Calcula variacion con operador ternario.", console: "> indice = 1 | conta = 2\n> variacion = (2==1) ? 0 : 120 - dato[0] → +80.0" },
    { node: "2. clasificarNivel", title: "clasificarNivel(120) → 'ALERTA'", desc: "120 no es <50 ni <100, pero sí <150 → retorna 'ALERTA'.", console: "> estados[1] = 'ALERTA'" },
    { node: "3. .equals() Compuerta", title: "Compara textos con .equals()", desc: "Usa estados[1].equals('ALERTA') (nunca ==) → compuertas[1] = 'ABIERTO'.", console: "> estados[1].equals('ALERTA') == true\n> compuertas[1] = 'ABIERTO'" },
    { node: "4. Alerta (||)", title: "Disyunción || dispara Alerta Preventiva", desc: "alertas[1] = true, contadorAlertas++ e imprime aviso de riesgo.", console: "> alertas[1] = true | contadorAlertas = 1\n> ¡ALERTA PREVENTIVA! Se detecto condicion de riesgo." }
  ],
  letras: [
    { node: "1. leerNumero()", title: "Usuario escribe 'abc' en vez de un número", desc: "El método leerNumero() entra en while (true) para proteger el Scanner.", console: "> Ingrese el nivel del rio:\n> Usuario escribe: abc" },
    { node: "2. hasNextDouble()", title: "entrada.hasNextDouble() devuelve false", desc: "Detecta que 'abc' NO es un número antes de que Java lance un error.", console: "> hasNextDouble() → false\n> Entrada no valida. Ingrese un numero." },
    { node: "3. entrada.next()", title: "Descarta 'abc' del buffer del Scanner", desc: "Crucial: limpia el texto malo para evitar un bucle infinito y vuelve a pedir.", console: "> entrada.next() consume 'abc'\n> Vuelve a pedir el número..." },
    { node: "4. Dato numérico", title: "Usuario escribe 75 → retorna 75.0", desc: "hasNextDouble() da true y return entrada.nextDouble() devuelve 75.0.", console: "> Usuario escribe: 75\n> return 75.0 (sin crashear el programa!)" }
  ],
  estadisticas: [
    { node: "1. case 6", title: "Verifica if (conta > 0) e inicializa en [0]", desc: "maximo y minimo toman dato[0] (primera posición en Java).", console: "> maximo = dato[0] | minimo = dato[0] | suma = 0" },
    { node: "2. for (0..conta-1)", title: "Bucle for acumula con +=", desc: "Recorre i = 0, 1, 2 actualizando suma, max y min de nivel, temp y turb.", console: "> for (int i=0; i<3; i++)\n> suma += dato[i] → suma = 240.0" },
    { node: "3. calcularPromedio()", title: "Reutiliza calcularPromedio() 3 veces", desc: "Calcula promedio de nivel, temperatura y turbidez protegiendo contra /0.", console: "> promedio = 80.0 cm\n> promTemp = 25.0 °C | promTurb = 60.0 NTU" },
    { node: "4. Clasificar + break", title: "Clasifica promedios y termina case 6", desc: "Llama a clasificarTemperatura(promTemp) y clasificarTurbidez(promTurb).", console: "> Temp promedio: TEMPLADA (25.0 C)\n> Turbidez prom: MODERADA (60.0 NTU)\n> break;" }
  ]
};

function setupExecutionAnimator(prefix, scenarios) {
  let scKey = Object.keys(scenarios)[0];
  let stepIdx = 0;
  let timer = null;

  const flowEl = $(`${prefix}FlowNodes`);
  const explainEl = $(`${prefix}StepExplain`);
  const consoleEl = $(`${prefix}ConsoleOut`);
  const playBtn = $(`btn${prefix[0].toUpperCase() + prefix.slice(1)}Play`);
  const stepBtn = $(`btn${prefix[0].toUpperCase() + prefix.slice(1)}Step`);
  const resetBtn = $(`btn${prefix[0].toUpperCase() + prefix.slice(1)}Reset`);
  const scWrap = $(`${prefix}Scenarios`);
  if (!flowEl) return;

  function stopAuto() {
    if (timer) {
      clearInterval(timer);
      timer = null;
      if (playBtn) playBtn.textContent = "▶ Animar";
    }
  }

  function render() {
    const steps = scenarios[scKey];
    flowEl.innerHTML = steps
      .map((s, i) => {
        const cls = i === stepIdx ? "active" : i < stepIdx ? "done" : "";
        return `<button type="button" class="anim-node ${cls}" data-st="${i}">${s.node}</button>` +
          (i < steps.length - 1 ? `<span class="anim-arrow">→</span>` : "");
      })
      .join("");

    flowEl.querySelectorAll(".anim-node").forEach((n) => {
      n.addEventListener("click", () => {
        stopAuto();
        stepIdx = Number(n.dataset.st);
        render();
      });
    });

    const cur = steps[stepIdx];
    explainEl.innerHTML = `
      <span class="eyebrow">PASO ${stepIdx + 1} DE ${steps.length}</span>
      <h4>${cur.title}</h4>
      <p>${cur.desc}</p>
    `;
    consoleEl.textContent = cur.console;
  }

  scWrap.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      stopAuto();
      scKey = btn.dataset.sc;
      stepIdx = 0;
      scWrap.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === btn));
      render();
    });
  });

  stepBtn.addEventListener("click", () => {
    stopAuto();
    const steps = scenarios[scKey];
    stepIdx = (stepIdx + 1) % steps.length;
    render();
  });

  resetBtn.addEventListener("click", () => {
    stopAuto();
    stepIdx = 0;
    render();
  });

  playBtn.addEventListener("click", () => {
    if (timer) {
      stopAuto();
      return;
    }
    const steps = scenarios[scKey];
    if (stepIdx >= steps.length - 1) stepIdx = 0;
    render();
    playBtn.textContent = "⏸ Pausar";
    timer = setInterval(() => {
      if (stepIdx < steps.length - 1) {
        stepIdx++;
        render();
      } else {
        stopAuto();
      }
    }, 2000);
  });

  render();
}

setupExecutionAnimator("pseint", PSEINT_ANIM_SCENARIOS);
setupExecutionAnimator("java", JAVA_ANIM_SCENARIOS);
