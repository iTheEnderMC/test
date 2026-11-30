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
  tankLevel: 12.0,
  reserveLevel: 2.0,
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
  const tankH = sim.tankFault ? 6 : Math.max(8, (sim.tankLevel / cfg.tankRef) * 175);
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
  sim.tankLevel = 8.0;
  sim.reserveLevel = 1.0;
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
        <h3 style="margin:0">${active.name}</h3>
        <span class="muted">${active.signal}</span>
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

    btn.innerHTML =
      pin.side === "left"
        ? `<span>${pin.name}</span><span class="pin-gpio">${pin.gpio}</span>`
        : `<span class="pin-gpio">${pin.gpio}</span><span>${pin.name}</span>`;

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
// 6. SISTEMA DE ESTUDIO GAMIFICADO (50 FLASHCARDS DUALES + 120 QUIZ 1 MIN)
// -------------------------------------------------------------------------
const DIFF_META = {
  basico: { label: "Básico", mult: 1.0, quizXp: 15 },
  intermedio: { label: "Intermedio", mult: 1.5, quizXp: 25 },
  experto: { label: "Experto Jurado", mult: 2.0, quizXp: 35 }
};

function loadStudyState() {
  try {
    const raw = JSON.parse(localStorage.getItem("jubones_study_v3") || "null");
    if (raw && typeof raw === "object") {
      return {
        xp: Number(raw.xp) || 0,
        streak: Number(raw.streak) || 0,
        bestStreak: Number(raw.bestStreak) || 0,
        mastered: new Set(Array.isArray(raw.mastered) ? raw.mastered : [])
      };
    }
  } catch (_) {}
  return { xp: 0, streak: 0, bestStreak: 0, mastered: new Set() };
}

let study = loadStudyState();
let currentDiff = "all";
let fcOnlyPending = false;
let fcDeck = [];
let fcPos = 0;

function saveStudyState() {
  localStorage.setItem(
    "jubones_study_v3",
    JSON.stringify({
      xp: study.xp,
      streak: study.streak,
      bestStreak: study.bestStreak,
      mastered: [...study.mastered]
    })
  );
}

function getRank(xp) {
  if (xp >= 700) return "🏆 Maestro JUBONES ALERT";
  if (xp >= 380) return "🌊 Ingeniero de Campo";
  if (xp >= 150) return "🔧 Técnico ESP32";
  return "🌱 Aprendiz IoT";
}

function updateStudyHUD() {
  const totalFc = Math.max(1, (activeBank.flashcards || []).length);
  const pct = Math.round((study.mastered.size / totalFc) * 100);
  $("masteryPercent").textContent = `${pct}%`;
  $("topXp").textContent = study.xp;
  $("hudRank").textContent = getRank(study.xp);
  $("hudXp").textContent = `${study.xp} XP`;
  $("hudStreak").textContent = `🔥 ${study.streak} / ${study.bestStreak}`;
  $("hudMastered").textContent = `${study.mastered.size} / ${totalFc}`;
}

function addXP(points) {
  study.xp += Math.round(points);
  study.streak += 1;
  if (study.streak > study.bestStreak) study.bestStreak = study.streak;
  saveStudyState();
  updateStudyHUD();
}

function resetStreak() {
  study.streak = 0;
  saveStudyState();
  updateStudyHUD();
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
  fcDeck = (activeBank.flashcards || []).filter((c) => {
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

  const xpGood = Math.round(10 * dMeta.mult);
  const xpMaster = Math.round(20 * dMeta.mult);
  $("btnRateGood").textContent = `🙂 La supe (+${xpGood} XP)`;
  $("btnRateMaster").textContent = isMastered ? `🔥 Ya dominada (+${xpGood} XP)` : `🔥 Dominada (+${xpMaster} XP)`;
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
  resetStreak();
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
  const card = fcDeck[fcPos];
  addXP(10 * (DIFF_META[card.diff]?.mult || 1));
  fcPos = (fcPos + 1) % fcDeck.length;
  renderFlashcard();
});

$("btnRateMaster").addEventListener("click", () => {
  if (!fcDeck.length) return;
  const card = fcDeck[fcPos];
  const already = study.mastered.has(card.id);
  study.mastered.add(card.id);
  addXP((already ? 10 : 20) * (DIFF_META[card.diff]?.mult || 1));
  if (fcOnlyPending) {
    fcDeck.splice(fcPos, 1);
    if (fcPos >= fcDeck.length) fcPos = 0;
  } else {
    fcPos = (fcPos + 1) % fcDeck.length;
  }
  renderFlashcard();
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
  const pool = (activeBank.quiz || []).filter((q) => currentDiff === "all" || q.diff === currentDiff);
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
  study = { xp: 0, streak: 0, bestStreak: 0, mastered: new Set() };
  saveStudyState();
  buildFlashcardDeck(false);
  startQuiz();
});

// Custom JSON Uploader (lets user load edited banco-estudio.json even on file://)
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
      alert(`✅ Banco cargado: ${parsed.flashcards.length} flashcards, ${parsed.quiz.length} preguntas y ${(parsed.glossary || []).length} términos.`);
    } catch (err) {
      alert("Error al leer el archivo JSON: " + err.message);
    }
  };
  reader.readAsText(file, "UTF-8");
});

// Enhanced Quiz Engine with 1-Minute Countdown Timer
let quizDeck = [];
let quizIdx = 0;
let quizScore = 0;
let quizSessionXp = 0;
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
  const p = $("panel-quiz");
  return v && v.classList.contains("active") && p && p.classList.contains("active");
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
  resetStreak();

  const container = $("quizContainer");
  container.querySelectorAll(".quiz-opt").forEach((b, i) => {
    b.disabled = true;
    if (i === item.correct) b.classList.add("correct");
  });

  $("quizFeedbackArea").innerHTML = `
    <div class="quiz-feedback" style="border-left-color:#ef4444">
      <strong>⌛ ¡Tiempo agotado (1:00)! (racha reiniciada)</strong><br/>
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
  const pool = shuffleArray((activeBank.quiz || []).filter((q) => currentDiff === "all" || q.diff === currentDiff));
  const limit = selectedQuizCount === "all" ? pool.length : Math.min(Number(selectedQuizCount), pool.length);
  quizDeck = pool.slice(0, limit);
  quizIdx = 0;
  quizScore = 0;
  quizSessionXp = 0;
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
      <h3>Puntaje: ${quizScore} / ${quizDeck.length} (${pct}%) · +${quizSessionXp} XP ganados</h3>
      <p class="muted">${pct >= 80 ? "¡Excelente dominio frente al jurado! Prueba con más preguntas o mayor dificultad." : "Buen entrenamiento. Revisa abajo los puntos que fallaste y repite el simulacro."}</p>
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
      <span class="diff-badge ${item.diff}">${dMeta.label} (+${dMeta.quizXp} XP)</span>
      <span class="quiz-timer-pill" id="quizTimerPill">⏱️ 01:00</span>
      <span>Aciertos: <strong>${quizScore}</strong></span>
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
      let earned = 0;

      if (isRight) {
        quizScore++;
        const streakBonus = Math.min(study.streak * 3, 15);
        earned = dMeta.quizXp + streakBonus;
        quizSessionXp += earned;
        addXP(earned);
      } else {
        quizWrongList.push(item);
        resetStreak();
      }

      container.querySelectorAll(".quiz-opt").forEach((b, i) => {
        b.disabled = true;
        if (i === item.correct) b.classList.add("correct");
        else if (i === chosen && !isRight) b.classList.add("wrong");
      });

      $("quizFeedbackArea").innerHTML = `
        <div class="quiz-feedback">
          <strong>${isRight ? `✅ ¡Correcto! +${earned} XP` : "❌ Respuesta incorrecta (racha reiniciada)"}</strong><br/>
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
