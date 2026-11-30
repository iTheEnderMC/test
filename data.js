// =========================================================================
// DATOS VERIFICADOS DE JUBONES ALERT (CON IMÁGENES REALES Y 3 DIFICULTADES)
// Fuentes: Guía PDF (11 págs.), REPOSITORIO-WEB y simulación Wokwi
// =========================================================================

const IMG = {
  maquetaFinal: "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
  hcsr04: "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
  ds18b20: "../REPOSITORIO-WEB/fotos/sensor-ds18b20.jpg",
  turbidez: "../REPOSITORIO-WEB/fotos/sensor-turbidez.jpg",
  esp32: "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
  servo: "../REPOSITORIO-WEB/assets/componentes/servomotor_sg90.jpg",
  rele: "../REPOSITORIO-WEB/assets/componentes/modulo_rele.jpg",
  ldr: "../REPOSITORIO-WEB/assets/componentes/ldr.jpg",
  bomba: "../REPOSITORIO-WEB/assets/componentes/bomba_agua.jpg",
  leds: "../REPOSITORIO-WEB/assets/componentes/luces_led.jpg",
  panelSolar: "../REPOSITORIO-WEB/assets/componentes/panel_solar.jpg",
  bc547: "../REPOSITORIO-WEB/assets/componentes/transistor_bc547_resistencias.jpg",
  solarPruebas: "../REPOSITORIO-WEB/fotos/proceso/panel-solar-pruebas.jpg",
  circuitoIluminado: "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
  montajeEsp32: "../REPOSITORIO-WEB/fotos/proceso/montaje-esp32-protoboard.jpg",
  circuitoBomba: "../REPOSITORIO-WEB/fotos/proceso/circuito-y-bomba.jpg",
  wokwiHcsr04: "../REPOSITORIO-WEB/fotos/hc-sr04-wokwi.jpg",
  wokwiDs18b20: "../REPOSITORIO-WEB/fotos/ds18b20-wokwi.jpg",
  wokwiAnalog: "../REPOSITORIO-WEB/fotos/entrada-analogica-wokwi.jpg"
};

const MAQUETA_CFG = {
  name: "Maqueta Física JUBONES ALERT",
  tag: "Ref. 23.0 cm · Corr. 0.17 cm · Histéresis activa",
  riverRef: 23.0,
  riverCorr: 0.17,
  riverMax: 22.0,
  thNormal: 5.0,
  thPrec: 10.0,
  thAlert: 15.0,
  gateOpen: 5.0,
  gateClose: 4.5,
  tankRef: 23.0,
  tankMax: 23.0,
  pumpOn: 17.0,
  pumpOff: 10.0
};

const VISUAL_COMPONENTS = [
  { name: "ESP32 DevKit", tag: "Cerebro · Wi-Fi", pin: "Alimentación 5 V indep.", desc: "Lee sensores, filtra lecturas, controla actuadores y envía datos por Wi-Fi a Firebase.", img: IMG.esp32 },
  { name: "Ultrasónico HC-SR04 (×2)", tag: "Nivel Río y Tanque", pin: "G5/18 y G19/21", desc: "Mide distancia con eco ultrasónico. ECHO requiere adaptación de 5 V a 3.3 V.", img: IMG.hcsr04 },
  { name: "Sonda DS18B20", tag: "Temperatura °C", pin: "GPIO 4 (OneWire)", desc: "Sonda impermeable con resistencia pull-up de 4.7 kΩ. Error de conexión = −127 °C.", img: IMG.ds18b20 },
  { name: "Sensor de Turbidez", tag: "Claridad del agua", pin: "GPIO 34 (Analógico)", desc: "Entrega señal analógica (0–3.3 V) convertida a % interno (LIMPIA/MODERADA/TURBIA).", img: IMG.turbidez },
  { name: "Fotoresistencia LDR (HW-072)", tag: "Luz Ambiental", pin: "GPIO 35 (DO)", desc: "Detecta oscuridad (HIGH = NOCHE) para que el ESP32 ordene encender las luces.", img: IMG.ldr },
  { name: "Servomotor SG90", tag: "Compuerta", pin: "GPIO 13 (PWM 50 Hz)", desc: "Gira de 0° (CERRADA) a 90° (ABIERTA) según el nivel del río.", img: IMG.servo },
  { name: "Bomba de Agua + BC547", tag: "Recirculación", pin: "GPIO 23", desc: "Accionada mediante transistor BC547. Enciende ≥17 cm y apaga ≤10 cm (histéresis).", img: IMG.bomba },
  { name: "Módulo Relé", tag: "Interruptor Eléctrico", pin: "GPIO 22", desc: "Conmuta el circuito solar de las 6 luces sin mezclar su energía con el ESP32.", img: IMG.rele },
  { name: "Panel Solar 6 V + HW-736", tag: "Energía Iluminación", pin: "Circuito independiente", desc: "Carga la batería 18650 para alimentar únicamente las 6 luces LED nocturnas.", img: IMG.panelSolar },
  { name: "6 Luces LED + Resistencias", tag: "Alumbrado Maqueta", pin: "Salida NO del Relé", desc: "Se encienden automáticamente de noche gracias al LDR, ESP32 y relé.", img: IMG.leds }
];

const PIPELINE_STEPS = [
  {
    num: 1,
    title: "Sensores",
    short: "Capturan el entorno",
    img: IMG.hcsr04,
    what: "Miden 5 variables: distancia al río (HC-SR04 #1), distancia en el tanque (HC-SR04 #2), temperatura del agua (DS18B20), turbidez analógica (GPIO 34) y luz ambiental (LDR HW-072).",
    phrase: "“Los sensores convierten magnitudes físicas del río y del entorno en señales eléctricas que el ESP32 puede leer.”",
    fail: "Si un HC-SR04 entrega lectura inválida (<0 o mayor a la altura de referencia), el ESP32 cierra la compuerta, apaga la bomba por seguridad y omite el envío a Firebase. Si el DS18B20 se desconecta, devuelve −127 °C."
  },
  {
    num: 2,
    title: "ESP32 (C++)",
    short: "Procesa y decide",
    img: IMG.esp32,
    what: "Calcula distancia (tiempo × 0.0343 / 2), aplica doble filtro de mediana (en la maqueta), estima el nivel (altura_ref − distancia_corregida), clasifica NORMAL/PRECAUCIÓN/ALERTA/CRÍTICO y evalúa reglas con histéresis.",
    phrase: "“El ESP32 es el cerebro: filtra el ruido, interpreta los valores con umbrales programados y decide qué actuador activar.”",
    fail: "Requiere alimentación independiente de 5 V. No depende del panel solar en esta configuración."
  },
  {
    num: 3,
    title: "Actuadores",
    short: "Respuesta local",
    img: IMG.servo,
    what: "Ejecutan acciones físicas inmediatas en la maqueta: semáforo LED (verde/amarillo/rojo), buzzer (1000 Hz en ALERTA, 2000 Hz en CRÍTICO), servo SG90 (compuerta 0°/90°), bomba con transistor BC547 y relé de 6 luces solares.",
    phrase: "“Aunque no haya Internet, los actuadores locales siguen respondiendo automáticamente a los sensores.”",
    fail: "El servo necesita buena corriente y el relé aísla la señal de control (3.3 V del ESP32) del circuito solar de las luces."
  },
  {
    num: 4,
    title: "Wi-Fi + NTP",
    short: "Conecta y sincroniza",
    img: IMG.montajeEsp32,
    what: "Conecta el ESP32 a la red (Wokwi-GUEST en simulación o Wi-Fi local en maqueta), sincroniza la fecha y hora exacta con pool.ntp.org en UTC−5 (Ecuador) y se autentica con Firebase para obtener su idToken.",
    phrase: "“El Wi-Fi permite transmitir los datos a la nube y el servidor NTP garantiza que cada registro tenga fecha y hora exacta.”",
    fail: "Si se pierde el Wi-Fi, el prototipo sigue funcionando localmente, pero la página web deja de recibir lecturas nuevas hasta reconectarse."
  },
  {
    num: 5,
    title: "Firebase RTDB",
    short: "Almacena en la nube",
    img: IMG.maquetaFinal,
    what: "Proyecto monitoreoriojubones. Cada 2 segundos el ESP32 hace HTTP PATCH en /rio_jubones.json (estado actual) y HTTP POST en /rio_jubones/historial.json (registro histórico sucesivo).",
    phrase: "“Firebase separa el dato más reciente (/rio_jubones) del historial (/rio_jubones/historial) para ver la evolución en el tiempo.”",
    fail: "Si el idToken vence (HTTP 401 o 403), el firmware borra el token automáticamente y vuelve a autenticarse en el siguiente ciclo."
  },
  {
    num: 6,
    title: "Página Web",
    short: "Visualización remota",
    img: IMG.circuitoIluminado,
    what: "Publicada en monitoreoriojubones.web.app. Usa el SDK de Firebase JS con el listener onValue('rio_jubones') para actualizar tarjetas, estados (DÍA/NOCHE, compuerta, bomba) y la gráfica Chart.js con las últimas 12 mediciones.",
    phrase: "“La página web no mide el río; es la ventana digital que consulta Firebase para observar el sistema desde celular o PC.”",
    fail: "Abrir la web no garantiza que el ESP32 esté enviando datos; hay que comprobar la hora de 'Última actualización'."
  }
];

const ESP32_PINS = [
  // Left side
  {
    side: "left", gpio: "GPIO 34", common: "Sensor de turbidez (agua sucia)", name: "Turbidez OUT/AO", cat: "sensor", dir: "in",
    img: IMG.turbidez, signal: "Entrada Analógica (ADC 12-bit)", extraPart: "Señal máx. 3.3 V",
    simple: "Es como los ojos del sistema mirando si el agua está limpia o lodosa. Según cuánta suciedad haya en el agua, el sensor manda una señal distinta y el ESP32 calcula un porcentaje (Limpia, Moderada o Turbia).",
    note: "Entrada analógica (máximo 3.3 V en GPIO). Lee un valor entre 0 y 4095 y lo convierte a porcentaje interno (0–100 %). No equivale a NTU certificadas.",
    simType: "turbidez"
  },
  {
    side: "left", gpio: "GPIO 35", common: "Sensor de luz (día / noche)", name: "LDR / HW-072 DO", cat: "sensor", dir: "in",
    img: IMG.ldr, signal: "Entrada Digital (solo entrada)", extraPart: "Umbral de luz",
    simple: "Funciona como un sensor de día y noche. Cuando se hace oscuro, le avisa al ESP32 para que encienda automáticamente las luces de la maqueta.",
    note: "Pin digital de solo entrada. Entrega HIGH cuando detecta oscuridad (NOCHE) y LOW cuando hay luz ambiental (DÍA).",
    simType: "ldr"
  },
  {
    side: "left", gpio: "GPIO 25", common: "Luz verde (Nivel normal)", name: "LED Verde", cat: "alerta", dir: "out",
    img: IMG.leds, signal: "Salida Digital", extraPart: "Resistencia 220-330 Ohm",
    simple: "Es la luz verde del semáforo de la maqueta. Cuando está encendida, cualquiera sabe de un vistazo que el nivel del río está tranquilo y normal.",
    note: "Salida digital con resistencia serie de 220-330 Ω. Se enciende cuando el nivel del río es menor a 5 cm (NORMAL).",
    simType: "led-green"
  },
  {
    side: "left", gpio: "GPIO 26", common: "Luz amarilla (Precaución)", name: "LED Amarillo", cat: "alerta", dir: "out",
    img: IMG.leds, signal: "Salida Digital", extraPart: "Resistencia 220-330 Ohm",
    simple: "Es la luz amarilla de advertencia. Se prende cuando el agua empezó a subir un poco para avisar que hay que estar atentos.",
    note: "Salida digital con resistencia serie de 220-330 Ω. Se activa cuando el nivel del río está entre 5 cm y 10 cm (PRECAUCIÓN).",
    simType: "led-yellow"
  },
  {
    side: "left", gpio: "GPIO 27", common: "Luz roja (Alerta / Crítico)", name: "LED Rojo", cat: "alerta", dir: "out",
    img: IMG.leds, signal: "Salida Digital", extraPart: "Resistencia 220-330 Ohm",
    simple: "Es la luz roja de peligro. Se enciende cuando el agua ya subió bastante y acompaña al sonido de la alarma.",
    note: "Salida digital con resistencia serie de 220-330 Ω. Se activa en ALERTA (10-15 cm) y CRÍTICO (≥15 cm).",
    simType: "led-red"
  },
  {
    side: "left", gpio: "GPIO 14", common: "Bocina de alarma (pitido)", name: "Buzzer", cat: "alerta", dir: "out",
    img: IMG.montajeEsp32, signal: "Salida PWM / tone()", extraPart: "1000 Hz / 2000 Hz",
    simple: "Es una pequeña bocina de alarma. Si el río sube mucho, emite un pitido fuerte para alertar incluso si nadie está mirando la maqueta.",
    note: "Controlado con tone(). Emite 1000 Hz en estado ALERTA y un tono más agudo de 2000 Hz en estado CRÍTICO.",
    simType: "buzzer"
  },
  {
    side: "left", gpio: "GPIO 13", common: "Motor de compuerta", name: "Servo SG90", cat: "actuador", dir: "out",
    img: IMG.servo, signal: "Salida PWM (50 Hz)", extraPart: "Fuente 5 V adecuada",
    simple: "Es un motorcito que mueve la compuerta del río. Si el río está normal la mantiene cerrada; cuando sube el agua, la abre automáticamente.",
    note: "Señal PWM de 50 Hz (0° cerrada, 90° abierta). En la maqueta usa histéresis: abre ≥5.0 cm y cierra ≤4.5 cm.",
    simType: "servo"
  },

  // Right side
  {
    side: "right", gpio: "GPIO 23", common: "Bomba de agua (tanque)", name: "Control Bomba / BC547", cat: "actuador", dir: "out",
    img: IMG.bomba, signal: "Salida Digital → BC547", extraPart: "Transistor BC547",
    simple: "Es el botón eléctrico que prende o apaga la bomba de agua del tanque. El ESP32 le avisa al transistor BC547 para que la bomba tenga la fuerza suficiente.",
    note: "Salida a etapa de potencia con transistor BC547. Histéresis: enciende si el tanque llega a ≥17 cm y apaga al bajar a ≤10 cm.",
    simType: "bomba"
  },
  {
    side: "right", gpio: "GPIO 22", common: "Interruptor de luces solares", name: "Módulo Relé", cat: "actuador", dir: "out",
    img: IMG.rele, signal: "Salida Digital", extraPart: "Circuito solar 6 LEDs",
    simple: "Actúa como un interruptor controlado por el ESP32. Cuando anochece, hace 'clic' y deja pasar la energía de la batería solar hacia las 6 luces LED.",
    note: "Conmuta las 6 luces del subsistema solar independiente (Panel 6 V → HW-736 → batería 18650 → relé → 6 LEDs).",
    simType: "rele"
  },
  {
    side: "right", gpio: "GPIO 21", common: "Sensor nivel tanque (recibe eco)", name: "HC-SR04 Tanque ECHO", cat: "sensor", dir: "in",
    img: IMG.hcsr04, signal: "Entrada Digital (3.3 V)", extraPart: "Divisor 5 V → 3.3 V",
    simple: "Es el 'oído' del segundo sensor ultrasónico: escucha cuánto tardó en rebotar el sonido contra el agua del tanque para saber qué tan lleno está.",
    note: "Recibe el pulso de eco del HC-SR04 del tanque. Obligatorio adaptar de 5 V a 3.3 V para proteger el GPIO del ESP32.",
    simType: "ultra-tanque"
  },
  {
    side: "right", gpio: "GPIO 19", common: "Sensor nivel tanque (emite sonido)", name: "HC-SR04 Tanque TRIG", cat: "sensor", dir: "out",
    img: IMG.hcsr04, signal: "Salida Digital", extraPart: "Pulso 10 µs",
    simple: "Es la 'boca' del sensor del tanque: lanza un sonido invisible (ultrasonido) hacia el agua para poder medir la altura.",
    note: "Emite el pulso de disparo de 10 µs hacia el HC-SR04 del tanque auxiliar.",
    simType: "ultra-tanque"
  },
  {
    side: "right", gpio: "GPIO 18", common: "Sensor nivel río (recibe eco)", name: "HC-SR04 Río ECHO", cat: "sensor", dir: "in",
    img: IMG.hcsr04, signal: "Entrada Digital (3.3 V)", extraPart: "Divisor 5 V → 3.3 V",
    simple: "Escucha el eco que rebota en la superficie del río. Mientras más rápido regresa el eco, más cerca está el agua y más alto es el nivel del río.",
    note: "Recibe el eco del HC-SR04 principal. Adaptar nivel lógico de 5 V a 3.3 V. Se filtra con doble mediana.",
    simType: "ultra-rio"
  },
  {
    side: "right", gpio: "GPIO 5", common: "Sensor nivel río (emite sonido)", name: "HC-SR04 Río TRIG", cat: "sensor", dir: "out",
    img: IMG.hcsr04, signal: "Salida Digital", extraPart: "Pulso 10 µs",
    simple: "Envía el pulso de ultrasonido hacia el río Jubones para iniciar cada medición de nivel del agua.",
    note: "Disparo ultrasónico principal (10 µs). El nivel se calcula como 23.0 cm − distancia corregida (0.17 cm).",
    simType: "ultra-rio"
  },
  {
    side: "right", gpio: "GPIO 4", common: "Termómetro de agua", name: "DS18B20 DATA", cat: "sensor", dir: "in",
    img: IMG.ds18b20, signal: "Digital OneWire", extraPart: "Pull-up 4.7 kΩ a 3.3 V",
    simple: "Es un termómetro sumergible para el agua del río. Le envía al ESP32 exactamente cuántos grados Celsius tiene el agua.",
    note: "Protocolo OneWire con resistencia pull-up obligatoria de 4.7 kΩ a 3.3 V. Si se desconecta reporta −127 °C.",
    simType: "temp"
  }
];

const SCRIPT_SECTIONS = [
  {
    title: "1. Apertura",
    time: "0:00 – 0:30",
    text: "“Buenos días. Somos el equipo de JUBONES ALERT. Desarrollamos un sistema inteligente de monitoreo del río Jubones que integra sensores, un ESP32, automatización, energía solar para iluminación y una plataforma web.”"
  },
  {
    title: "2. Funcionamiento y Sensores",
    time: "0:30 – 1:15",
    text: "“Los sensores capturan información del nivel del agua, del tanque, de la temperatura, la turbidez y la luz. El ESP32 procesa las mediciones con filtros de mediana y, según los parámetros programados, activa alertas luminosas y sonoras, una compuerta, el control de una bomba con histéresis y la iluminación automática.”"
  },
  {
    title: "3. Sistema Solar Independiente",
    time: "1:15 – 1:45",
    text: "“El panel solar de 6 V entrega energía al módulo de carga HW-736, que gestiona la carga de la batería 18650. Esa batería alimenta las seis luces mediante el relé. El sensor HW-072 detecta la oscuridad y el ESP32 ordena encenderlas. La alimentación del ESP32 es independiente de este circuito solar.”"
  },
  {
    title: "4. Página Web y Firebase",
    time: "3 min en demo",
    text: "“Esta es la página oficial monitoreoriojubones.web.app. Los datos no aparecen por sí solos: los sensores miden, el ESP32 procesa y envía por Wi-Fi a Firebase Realtime Database (/rio_jubones y /historial), y la web consulta esa base de datos para visualizar lecturas actuales e historial desde celular o PC.”"
  },
  {
    title: "5. Cierre con Responsabilidad",
    time: "Final",
    text: "“JUBONES ALERT integra medición, procesamiento, automatización, energía solar y visualización remota. Es un prototipo académico modular que demuestra cómo la electrónica y el IoT apoyan el monitoreo ambiental, y que requeriría calibración y validación técnica antes de un uso operativo oficial.”"
  }
];

const EXPO_CHECKLIST = [
  "Abrir https://monitoreoriojubones.web.app/ en el celular y en una computadora.",
  "Comprobar que el dispositivo tiene Internet y que la página carga correctamente.",
  "Encender el prototipo (5 V independiente del ESP32) y confirmar conexión Wi-Fi y Firebase.",
  "Esperar una lectura nueva en 'Última actualización' antes de decir 'en vivo'.",
  "Tener una captura de respaldo por si falla el Wi-Fi (presentándola honestamente como captura).",
  "Comparar cada dato de la web con lo que realmente ocurre en la maqueta física."
];

const TEAM_MEMBERS = [
  { name: "María Celeste Díaz Guartatanga", role: "Compra y revisión de materiales", img: "../REPOSITORIO-WEB/fotos/maria-celeste.jpg" },
  { name: "Cristopher Raúl Ramírez Alcivar", role: "Desarrollo e investigación de componentes", img: "../REPOSITORIO-WEB/fotos/cristopher-ramirez.jpg" },
  { name: "Winston Joel Espinoza Zari", role: "Ideas de composición para la maqueta", img: "../REPOSITORIO-WEB/fotos/winston-joel.jpg" },
  { name: "Ashlly Yamilexy Torres Parra", role: "Armado de la maqueta y sus estados", img: "../REPOSITORIO-WEB/fotos/ashlly-torres.jpg" },
  { name: "Keneth Renato García Herrera", role: "Diseño del algoritmo en PSeInt", img: "../REPOSITORIO-WEB/fotos/keneth-garcia.jpg" },
  { name: "Ayrton Jimmy Rodríguez Bravo", role: "Algoritmo C++ ESP32 (con IA) y armado electrónico", img: "../REPOSITORIO-WEB/fotos/ayrton-rodriguez.jpg" },
  { name: "Dereck Jahir Vivero Solorzano", role: "Decoraciones de la maqueta", img: "../REPOSITORIO-WEB/fotos/dereck-vivero.jpg" },
  { name: "Jean Sebastián Rey Hidalgo", role: "Diseño del sistema electrónico", img: "../REPOSITORIO-WEB/fotos/jean-rey.jpg" }
];

const TEACHERS = [
  { name: "Ing. Richard Sucuy", role: "Lógica Matemática", img: "../REPOSITORIO-WEB/fotos/docente-richard-sucuy.jpg" },
  { name: "Ing. Carlos Vargas", role: "Técnicas de Programación", img: "../REPOSITORIO-WEB/fotos/docente-carlos-vargas.jpg" },
  { name: "Mgtr. Elmer Gallardo", role: "Lenguaje y Comunicación", img: "../REPOSITORIO-WEB/fotos/docente-elmer-gallardo.jpg" }
];

// =========================================================================
// FLASHCARDS CON IMAGEN REAL Y 3 NIVELES DE DIFICULTAD
// diff: "basico" | "intermedio" | "experto"
// =========================================================================
const FLASHCARDS = [
  // --- BÁSICO (6) ---
  { id: 0, diff: "basico", cat: "CONCEPTO", img: IMG.maquetaFinal, q: "¿Qué es JUBONES ALERT en una sola frase?", a: "Es un prototipo académico IoT que monitorea variables del agua con sensores y un ESP32, activa respuestas automáticas locales, usa energía solar para su iluminación y publica los datos en Firebase para verlos en una web.", extra: "6 capacidades: medir, procesar, clasificar, actuar, almacenar y visualizar." },
  { id: 1, diff: "basico", cat: "ARQUITECTURA", img: IMG.esp32, q: "¿Cuál es el recorrido completo de la información?", a: "Sensores → ESP32 → Decisiones y actuadores locales → Wi-Fi → Firebase Realtime Database → Página web.", extra: "En paralelo: Panel 6 V → HW-736 → Batería 18650 → Relé → 6 LEDs." },
  { id: 2, diff: "basico", cat: "ELECTRÓNICA", img: IMG.esp32, q: "¿Por qué se eligió el microcontrolador ESP32?", a: "Porque integra procesamiento, múltiples pines de entrada/salida (digitales, PWM y analógicos) y conectividad Wi-Fi incorporada en una sola placa.", extra: "Trabaja con lógica de 3.3 V." },
  { id: 3, diff: "basico", cat: "SENSORES", img: IMG.hcsr04, q: "¿Cómo mide distancia el sensor ultrasónico HC-SR04?", a: "Emite un pulso ultrasónico por TRIG (10 µs) y mide el tiempo que tarda en volver el eco en ECHO: distancia = tiempo × 0.0343 / 2.", extra: "Se usan 2 unidades: una para el río y otra para el tanque auxiliar." },
  { id: 4, diff: "basico", cat: "ILUMINACIÓN", img: IMG.ldr, q: "¿Cómo funciona la iluminación nocturna automática?", a: "El sensor LDR (HW-072 en GPIO 35) detecta la oscuridad (HIGH = NOCHE) y avisa al ESP32, que activa el relé en GPIO 22 para encender las 6 luces LED solares.", extra: "Durante el día (LOW) las luces permanecen apagadas." },
  { id: 5, diff: "basico", cat: "PÁGINA WEB", img: IMG.circuitoIluminado, q: "¿La página web mide el río directamente?", a: "No. Los sensores miden, el ESP32 procesa y envía a Firebase, y la página web simplemente consulta los datos con onValue() para mostrar tarjetas e historial.", extra: "URL oficial: monitoreoriojubones.web.app" },

  // --- INTERMEDIO (6) ---
  { id: 6, diff: "intermedio", cat: "CÁLCULOS", img: IMG.hcsr04, q: "¿Qué diferencia hay entre distancia y nivel del agua?", a: "La distancia es el espacio vacío entre el sensor y la superficie. El nivel se calcula restando: Nivel = altura_referencia − distancia_corregida.", extra: "En la maqueta: referencia 23.0 cm y corrección 0.17 cm. Si el agua sube, la distancia baja." },
  { id: 7, diff: "intermedio", cat: "ACTUADORES", img: IMG.leds, q: "¿Cuáles son los 4 estados del río y tonos del buzzer en la maqueta?", a: "<5 cm: NORMAL (LED verde). 5–10 cm: PRECAUCIÓN (LED amarillo). 10–15 cm: ALERTA (LED rojo + 1000 Hz). ≥15 cm: CRÍTICO (LED rojo + 2000 Hz).", extra: "En Wokwi los cortes son 10 / 20 / 30 cm con referencia de 40 cm." },
  { id: 8, diff: "intermedio", cat: "ACTUADORES", img: IMG.servo, q: "¿Cómo trabaja la compuerta con el servomotor SG90?", a: "Conectado al GPIO 13, se mantiene cerrado en 0° en NORMAL y gira a 90° (ABIERTA) al superar el umbral. En maqueta abre ≥5.0 cm y cierra ≤4.5 cm.", extra: "Si falla el sensor ultrasónico, se cierra por seguridad." },
  { id: 9, diff: "intermedio", cat: "AUTOMATIZACIÓN", img: IMG.bomba, q: "¿Qué es histéresis y cómo se aplica a la bomba de agua?", a: "Es usar un umbral para encender y otro más bajo para apagar, evitando conmutaciones repetitivas cerca del límite. En maqueta: enciende ≥17 cm y apaga ≤10 cm.", extra: "La bomba en GPIO 23 se controla mediante etapa de potencia con transistor BC547." },
  { id: 10, diff: "intermedio", cat: "CALIDAD DEL AGUA", img: IMG.turbidez, q: "¿Cómo se clasifica la turbidez y qué unidad entrega?", a: "Lee el ADC en GPIO 34 (0–4095) y lo convierte a porcentaje interno: <30% LIMPIA, 30–69.9% MODERADA y ≥70% TURBIA. NO equivale a NTU certificadas.", extra: "En Wokwi se simula con un potenciómetro." },
  { id: 11, diff: "intermedio", cat: "FIREBASE", img: IMG.maquetaFinal, q: "¿Qué nodos y métodos HTTP usa el ESP32 en Firebase?", a: "Proyecto monitoreoriojubones. Cada 2 s hace PATCH en /rio_jubones.json (dato actual) y POST en /rio_jubones/historial.json (registro histórico con hora NTP UTC−5).", extra: "La gráfica web muestra las últimas 12 mediciones válidas." },

  // --- EXPERTO / JURADO (6) ---
  { id: 12, diff: "experto", cat: "SISTEMA SOLAR", img: IMG.panelSolar, q: "Pregunta trampa: ¿El panel solar alimenta al ESP32?", a: "No en esta configuración. El circuito solar (Panel 6 V → HW-736 → batería 18650 → relé) alimenta únicamente las 6 luces LED. El ESP32 tiene alimentación independiente de 5 V.", extra: "El relé (GPIO 22) separa eléctricamente el control de la potencia solar." },
  { id: 13, diff: "experto", cat: "ALGORITMO", img: IMG.hcsr04, q: "¿Para qué sirve el doble filtro de mediana del HC-SR04?", a: "Realiza 5 intentos (mínimo 3 válidos), calcula la mediana y luego vuelve a sacar la mediana de las últimas 5 lecturas para eliminar picos aislados de ruido.", extra: "Es mucho más robusto que un promedio simple frente a rebotes falsos." },
  { id: 14, diff: "experto", cat: "DIAGNÓSTICO", img: IMG.ds18b20, q: "¿Qué significa si el DS18B20 muestra −127 °C y qué resistencia necesita?", a: "−127 °C indica que el sensor no está siendo detectado (cable suelto o fallo del bus OneWire). Requiere resistencia pull-up de 4.7 kΩ entre GPIO 4 (DATA) y 3.3 V.", extra: "Nunca inventar un dato si aparece −127 °C frente al jurado." },
  { id: 15, diff: "experto", cat: "ELECTRÓNICA", img: IMG.bc547, q: "¿Qué protección requieren los pines ECHO de los HC-SR04 y el GPIO 34?", a: "Los pines ECHO entregan 5 V y deben adaptarse a 3.3 V (divisor resistivo) para no dañar el ESP32. El GPIO 34 analógico también admite máximo 3.3 V.", extra: "Los LEDs llevan resistencias serie de 220–330 Ω." },
  { id: 16, diff: "experto", cat: "SEGURIDAD", img: IMG.rele, q: "¿Qué hace el ESP32 si falla un ultrasónico o caduca el token de Firebase?", a: "Si falla un ultrasónico: cierra compuerta, apaga bomba y omite el envío a Firebase. Si Firebase responde HTTP 401/403, borra el idToken y se reautentica automáticamente.", extra: "Y si se cae el Wi-Fi, los actuadores locales siguen trabajando." },
  { id: 17, diff: "experto", cat: "ALCANCE", img: IMG.maquetaFinal, q: "¿El estado CRÍTICO predice inundaciones oficiales?", a: "No. Es una categoría interna de demostración académica basada en umbrales del prototipo. No predice inundaciones ni reemplaza a los organismos hidrológicos oficiales.", extra: "Para uso real requiere calibración, protección IP y validación técnica." }
];

// =========================================================================
// QUIZ DEL JURADO: 15 PREGUNTAS EN 3 NIVELES DE DIFICULTAD (5 C/U)
// Multiplicador XP: basico = 10 XP, intermedio = 20 XP, experto = 35 XP
// =========================================================================
const QUIZ_QUESTIONS = [
  // --- BÁSICO (5) ---
  {
    diff: "basico",
    img: IMG.maquetaFinal,
    q: "¿Cuál es el orden correcto del recorrido de la información en JUBONES ALERT?",
    options: [
      "Página web → Firebase → ESP32 → Sensores",
      "Sensores → ESP32 → Actuadores locales / Wi-Fi → Firebase → Página web",
      "Panel solar → ESP32 → Página web → Sensores",
      "Firebase → Sensores → Relé → ESP32"
    ],
    correct: 1,
    explain: "Los sensores miden, el ESP32 procesa y acciona localmente, envía por Wi-Fi a Firebase Realtime Database y la web consulta esa base de datos."
  },
  {
    diff: "basico",
    img: IMG.ds18b20,
    q: "¿Qué variable mide esta sonda impermeable (DS18B20) y en qué pin está conectada?",
    options: [
      "Turbidez del agua en GPIO 34",
      "Nivel del tanque en GPIO 19",
      "Temperatura del agua en °C en GPIO 4 (OneWire)",
      "Luz ambiental en GPIO 35"
    ],
    correct: 2,
    explain: "El DS18B20 mide temperatura del agua en grados Celsius usando protocolo OneWire en GPIO 4 con resistencia pull-up de 4.7 kΩ."
  },
  {
    diff: "basico",
    img: IMG.ldr,
    q: "¿Qué función cumple el módulo LDR (HW-072) en el sistema?",
    options: [
      "Mide la velocidad de la corriente del río.",
      "Detecta si es de día o de noche para automatizar las 6 luces LED mediante el relé.",
      "Mide el pH del agua.",
      "Carga la batería 18650."
    ],
    correct: 1,
    explain: "El HW-072 conectado a GPIO 35 detecta oscuridad (HIGH = NOCHE) y el ESP32 activa el relé en GPIO 22 para encender las 6 luces solares."
  },
  {
    diff: "basico",
    img: IMG.servo,
    q: "¿Qué acción realiza el servomotor SG90 en la maqueta?",
    options: [
      "Bombea agua del tanque auxiliar.",
      "Abre (90°) y cierra (0°) la compuerta automática según el nivel del río.",
      "Gira el panel solar siguiendo al sol.",
      "Mide la distancia por ultrasonido."
    ],
    correct: 1,
    explain: "El SG90 en GPIO 13 simula una compuerta: permanece cerrada en 0° en estado NORMAL y se abre a 90° al superar el umbral."
  },
  {
    diff: "basico",
    img: IMG.circuitoIluminado,
    q: "¿La página web monitoreoriojubones.web.app mide directamente el río?",
    options: [
      "Sí, usa la cámara del celular para medir el agua.",
      "No, solo consulta Firebase Realtime Database donde el ESP32 guarda las mediciones.",
      "Sí, se conecta por cable USB al sensor HC-SR04.",
      "No, los datos se ingresan manualmente cada día."
    ],
    correct: 1,
    explain: "La web es la interfaz de consulta: escucha /rio_jubones con onValue() para mostrar datos actuales y la gráfica histórica."
  },

  // --- INTERMEDIO (5) ---
  {
    diff: "intermedio",
    img: IMG.hcsr04,
    q: "En la maqueta física (referencia 23.0 cm), si la distancia corregida al agua es 11.0 cm, ¿cuál es el nivel y el estado?",
    options: [
      "Nivel 11.0 cm → PRECAUCIÓN (LED amarillo)",
      "Nivel 12.0 cm → ALERTA (LED rojo + buzzer 1000 Hz + compuerta abierta)",
      "Nivel 12.0 cm → CRÍTICO (buzzer 2000 Hz)",
      "Nivel 23.0 cm → NORMAL (LED verde)"
    ],
    correct: 1,
    explain: "Nivel = 23.0 − 11.0 = 12.0 cm. Como 10 ≤ 12.0 < 15 cm, corresponde a ALERTA (LED rojo + tono 1000 Hz) y compuerta abierta."
  },
  {
    diff: "intermedio",
    img: IMG.bomba,
    q: "¿Por qué la bomba del tanque enciende en ≥17 cm y se apaga recién en ≤10 cm?",
    options: [
      "Porque el sensor HC-SR04 tiene 7 cm de error.",
      "Para aplicar histéresis y evitar encendidos y apagados repetitivos cerca del límite.",
      "Porque Firebase solo acepta valores mayores a 17.",
      "Porque el transistor BC547 tarda 7 segundos en responder."
    ],
    correct: 1,
    explain: "La histéresis usa un umbral alto para activar y uno bajo para desactivar, estabilizando el funcionamiento de la bomba."
  },
  {
    diff: "intermedio",
    img: IMG.turbidez,
    q: "En el código del ESP32, si el sensor de turbidez en GPIO 34 reporta 52 %, ¿qué clasificación envía y son NTU?",
    options: [
      "LIMPIA y equivale a 52 NTU certificadas.",
      "MODERADA y es un indicador porcentual interno (no son NTU).",
      "TURBIA y equivale a 52 NTU.",
      "CRÍTICO y enciende el buzzer a 2000 Hz."
    ],
    correct: 1,
    explain: "En sketch.ino: <30% LIMPIA, 30–69.9% MODERADA, ≥70% TURBIA. Siempre aclarar que es un porcentaje interno y no NTU certificadas."
  },
  {
    diff: "intermedio",
    img: IMG.esp32,
    q: "¿Cómo actualiza el ESP32 los datos actuales y el historial en Firebase cada 2 segundos?",
    options: [
      "Usa HTTP PATCH en /rio_jubones.json y HTTP POST en /rio_jubones/historial.json.",
      "Usa Bluetooth hacia el celular del usuario.",
      "Sobrescribe un archivo .txt en la tarjeta SD.",
      "Envía un correo electrónico a Gmail."
    ],
    correct: 0,
    explain: "PATCH actualiza el nodo actual /rio_jubones y POST agrega un registro nuevo al historial /rio_jubones/historial con marca de tiempo NTP UTC−5."
  },
  {
    diff: "intermedio",
    img: IMG.leds,
    q: "¿Qué diferencia de sonido produce el buzzer (GPIO 14) entre ALERTA y CRÍTICO?",
    options: [
      "No suena en ALERTA y suena a 500 Hz en CRÍTICO.",
      "Suena a 1000 Hz en ALERTA y a 2000 Hz en CRÍTICO.",
      "Suena igual (1000 Hz) en ambos estados.",
      "Suena en todos los estados incluido NORMAL."
    ],
    correct: 1,
    explain: "En clasificarNivel(): ALERTA activa LED rojo + tone(BUZZER, 1000); CRÍTICO activa LED rojo + tone(BUZZER, 2000)."
  },

  // --- EXPERTO / JURADO (5) ---
  {
    diff: "experto",
    img: IMG.panelSolar,
    q: "El jurado pregunta: '¿El panel solar de 6 V alimenta al ESP32?' ¿Qué respondes?",
    options: [
      "Sí, alimenta al ESP32, al servo y a la bomba.",
      "No en esta configuración: el circuito solar (panel → HW-736 → batería 18650 → relé) alimenta las 6 luces LED; el ESP32 usa fuente independiente de 5 V.",
      "Solo de día; por la noche el ESP32 entra en apagado total.",
      "Sí, cuando el nivel del río pasa a estado CRÍTICO."
    ],
    correct: 1,
    explain: "Aclaración fundamental de la guía: el circuito solar es independiente para la iluminación LED conmutada por el relé."
  },
  {
    diff: "experto",
    img: IMG.ds18b20,
    q: "Durante la demostración en vivo, la temperatura marca exactamente −127 °C. ¿Cuál es la explicación técnica honesta?",
    options: [
      "El agua está congelada por la calibración.",
      "El sensor DS18B20 no está siendo detectado correctamente (falla de conexión o falta de pull-up 4.7 kΩ).",
      "La turbidez bloqueó la señal ultrasónica.",
      "Firebase convirtió los grados Celsius a Kelvin."
    ],
    correct: 1,
    explain: "−127 °C es el valor de error estándar de DallasTemperature cuando el sensor DS18B20 en GPIO 4 no responde en el bus OneWire."
  },
  {
    diff: "experto",
    img: IMG.hcsr04,
    q: "¿Qué precaución electrónica es obligatoria al conectar los pines ECHO de los dos HC-SR04 al ESP32?",
    options: [
      "Conectarlos directamente al panel solar de 6 V.",
      "Adaptar el nivel lógico de 5 V a 3.3 V para proteger los GPIO del ESP32.",
      "Quitar el cable de GND para evitar interferencias.",
      "Unir TRIG y ECHO en el mismo pin GPIO 13."
    ],
    correct: 1,
    explain: "El HC-SR04 funciona a 5 V y su salida ECHO envía 5 V, mientras que los pines del ESP32 soportan máximo 3.3 V."
  },
  {
    diff: "experto",
    img: IMG.wokwiHcsr04,
    q: "¿Qué ocurre en sketch.ino si uno de los dos sensores ultrasónicos devuelve una lectura inválida?",
    options: [
      "Envía el valor −1 a Firebase para que la gráfica baje a cero.",
      "Cierra la compuerta / apaga la bomba por seguridad y omite el envío a Firebase en ese ciclo.",
      "Reinicia el router Wi-Fi.",
      "Enciende las 6 luces solares permanentemente."
    ],
    correct: 1,
    explain: "El firmware protege los actuadores (compuerta cerrada, bomba apagada) y valida ambas distancias antes de llamar a enviarDatosFirebase()."
  },
  {
    diff: "experto",
    img: IMG.esp32,
    q: "Si el ESP32 recibe HTTP 401 o 403 al hacer PATCH a Firebase, ¿cómo reacciona el código?",
    options: [
      "Se queda bloqueado hasta presionar el botón Reset.",
      "Descarta el idToken vencido (idToken = \"\") para volver a autenticarse automáticamente en el siguiente ciclo.",
      "Cambia los umbrales de 23 cm a 40 cm.",
      "Apaga el sensor DS18B20."
    ],
    correct: 1,
    explain: "En enviarDatosFirebase(), ante códigos 401 o 403 se limpia idToken para ejecutar autenticarFirebase() en la siguiente iteración."
  }
];
