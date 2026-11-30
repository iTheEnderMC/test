// Espejo automático de banco-estudio.json para compatibilidad al abrir index.html directamente (file://)
window.STUDY_BANK_FALLBACK = {
  "meta": {
    "version": "1.0",
    "proyecto": "JUBONES ALERT",
    "nota": "Puedes editar este archivo JSON para agregar o modificar términos del glosario, flashcards o preguntas del quiz."
  },
  "glossary": [
    {
      "term": "Voltaje (V)",
      "cat": "Electrónica",
      "simple": "Es la 'fuerza' o empujón que mueve la electricidad por los cables, parecido a la presión del agua en una manguera.",
      "tech": "Diferencia de potencial eléctrico entre dos puntos de un circuito, medida en voltios (V).",
      "purpose": "Determina con qué energía trabaja cada parte sin quemarse (3.3 V lógica del ESP32, 5 V alimentación/sensores, 6 V panel solar).",
      "device": "ESP32 (3.3 V lógica / 5 V entrada), HC-SR04 (5 V), Panel Solar (6 V), Batería 18650 (3.7 V)."
    },
    {
      "term": "GPIO",
      "cat": "Electrónica",
      "simple": "Son las 'patitas' o conectores del ESP32 que sirven para recibir información de sensores o enviar órdenes a luces y motores.",
      "tech": "General Purpose Input/Output: pines digitales programables como entrada o salida en un microcontrolador.",
      "purpose": "Conectar los 14 elementos electrónicos del proyecto al ESP32.",
      "device": "ESP32 DevKit (GPIOs 4, 5, 13, 14, 18, 19, 21, 22, 23, 25, 26, 27, 34 y 35)."
    },
    {
      "term": "ESP32",
      "cat": "Hardware",
      "simple": "Es el 'cerebro' de la maqueta: lee todos los sensores, decide qué hacer y además tiene Wi-Fi incluido para mandar datos a Internet.",
      "tech": "Microcontrolador de doble núcleo con arquitectura de 32 bits, periféricos ADC/PWM/OneWire y Wi-Fi/Bluetooth integrados (lógica 3.3 V).",
      "purpose": "Ejecutar el programa en C++, aplicar filtros, controlar actuadores locales y publicar datos en Firebase.",
      "device": "Placa principal ESP32 DevKit (alimentación independiente de 5 V)."
    },
    {
      "term": "IoT (Internet de las Cosas)",
      "cat": "Nube y Web",
      "simple": "Objetos físicos cotidianos (como sensores en un río) conectados a Internet para que puedas verlos desde el celular.",
      "tech": "Red de dispositivos físicos con sensores, procesamiento y conectividad que intercambian datos en la nube.",
      "purpose": "Permitir monitorear JUBONES ALERT a distancia desde cualquier celular o computadora.",
      "device": "ESP32 + Wi-Fi + Firebase + Página Web."
    },
    {
      "term": "Ultrasonido / Eco",
      "cat": "Sensores",
      "simple": "Un sonido tan agudo que los humanos no oyen; rebota en el agua y, midiendo cuánto tarda en volver, sabemos qué tan lejos está el agua.",
      "tech": "Onda acústica (>20 kHz) cuyo tiempo de vuelo (ida y vuelta) permite calcular distancia: d = tiempo × 0.0343 / 2.",
      "purpose": "Medir sin tocar el agua el nivel del Tanque Principal (río) y del Tanque Auxiliar.",
      "device": "2× Sensores HC-SR04 (GPIOs 5/18 y 19/21)."
    },
    {
      "term": "TRIG y ECHO",
      "cat": "Sensores",
      "simple": "TRIG es la 'boca' que lanza el pulso de sonido y ECHO es el 'oído' que escucha cuando regresa el rebote.",
      "tech": "TRIG recibe un pulso de disparo de 10 µs; ECHO devuelve un pulso HIGH cuya duración es proporcional a la distancia.",
      "purpose": "Controlar la medición ultrasónica en los dos sensores de nivel.",
      "device": "HC-SR04 Río (TRIG G5, ECHO G18) y HC-SR04 Tanque (TRIG G19, ECHO G21)."
    },
    {
      "term": "Divisor Resistivo (5 V → 3.3 V)",
      "cat": "Electrónica",
      "simple": "Un par de resistencias que 'bajan el volumen' del voltaje de 5 V a 3.3 V para no dañar las patitas sensibles del ESP32.",
      "tech": "Red de dos resistencias en serie que reduce una señal de 5 V a un nivel seguro ≤3.3 V para entradas digitales.",
      "purpose": "Proteger los pines GPIO 18 y GPIO 21 al recibir la señal ECHO de los HC-SR04.",
      "device": "Pines ECHO de ambos HC-SR04 conectados al ESP32."
    },
    {
      "term": "OneWire",
      "cat": "Sensores",
      "simple": "Un sistema inteligente que permite leer datos digitales usando un solo cable de datos.",
      "tech": "Protocolo de comunicación serie bidireccional de un solo conductor de datos (más alimentación y tierra).",
      "purpose": "Leer la temperatura exacta en grados Celsius desde la sonda sumergible.",
      "device": "Sensor DS18B20 conectado al GPIO 4."
    },
    {
      "term": "Resistencia Pull-up (4.7 kΩ)",
      "cat": "Electrónica",
      "simple": "Una resistencia que mantiene el cable de datos 'arriba' (listo) cuando nadie está hablando, evitando lecturas locas o errores.",
      "tech": "Resistencia conectada entre la línea de datos y 3.3 V que asegura un estado lógico HIGH en reposo en buses open-drain.",
      "purpose": "Garantizar comunicación estable del DS18B20 y evitar el error −127 °C.",
      "device": "Sensor de temperatura DS18B20 (entre GPIO 4 y 3.3 V)."
    },
    {
      "term": "ADC (Conversor Analógico-Digital)",
      "cat": "Electrónica",
      "simple": "Un traductor que convierte un voltaje variable (como más o menos luz en el agua) en un número que el ESP32 entiende (del 0 al 4095).",
      "tech": "Periférico de 12 bits del ESP32 que digitaliza tensiones entre 0 V y 3.3 V en enteros de 0 a 4095.",
      "purpose": "Leer la señal analógica del sensor de turbidez y convertirla a porcentaje interno (0–100 %).",
      "device": "Sensor de turbidez conectado a GPIO 34."
    },
    {
      "term": "Turbidez",
      "cat": "Calidad del Agua",
      "simple": "Qué tan sucia, turbia o lodosa se ve el agua por tierra o partículas flotando.",
      "tech": "Pérdida de claridad óptica de un líquido causada por partículas suspendidas que dispersan la luz.",
      "purpose": "Clasificar el agua del prototipo en LIMPIA (<30 %), MODERADA (30–69.9 %) o TURBIA (≥70 %).",
      "device": "Sensor óptico de turbidez en GPIO 34."
    },
    {
      "term": "NTU",
      "cat": "Calidad del Agua",
      "simple": "La unidad oficial de laboratorio para medir turbidez. Nuestro prototipo NO muestra NTU oficiales, sino un porcentaje interno.",
      "tech": "Nephelometric Turbidity Units: unidad estandarizada de turbidez que requiere calibración con patrones certificados.",
      "purpose": "Aclarar con honestidad ante el jurado que el porcentaje del prototipo es un indicador experimental y no NTU certificadas.",
      "device": "Interpretación de datos del sensor de turbidez y página web."
    },
    {
      "term": "PWM (Modulación por Ancho de Pulso)",
      "cat": "Electrónica",
      "simple": "Encender y apagar una señal rapidísimo para controlar ángulos de un motor o tonos de sonido.",
      "tech": "Técnica que varía el ciclo de trabajo o frecuencia de una señal cuadrada digital (ej. 50 Hz para servos).",
      "purpose": "Mover la compuerta del servo SG90 entre 0° y 90°, y generar los tonos de 1000 Hz y 2000 Hz en el buzzer.",
      "device": "Servomotor SG90 (GPIO 13) y Buzzer (GPIO 14)."
    },
    {
      "term": "Histéresis",
      "cat": "Programación",
      "simple": "Usar un número para encender y otro más bajo para apagar, para que la compuerta o bomba no se vuelva loca prendiendo y apagando cada segundo.",
      "tech": "Propiedad de un sistema de control con doble umbral (activación y desactivación) que evita conmutaciones oscilatorias cerca del límite.",
      "purpose": "Estabilizar la compuerta (abre ≥5.0 cm / cierra ≤4.5 cm) y la bomba (enciende ≥17 cm / apaga ≤10 cm).",
      "device": "Algoritmo del ESP32 para Servo SG90 (GPIO 13) y Bomba (GPIO 23)."
    },
    {
      "term": "Doble Filtro de Mediana",
      "cat": "Programación",
      "simple": "Tomar 5 medidas, ordenarlas de menor a mayor y quedarse con la del medio para ignorar cualquier medida loca o error pasajero.",
      "tech": "Filtro estadístico no lineal en dos etapas (5 muestras con ≥3 válidas, luego mediana de las últimas 5 medianas) que rechaza valores atípicos.",
      "purpose": "Estabilizar las mediciones del HC-SR04 del río frente a ondas o rebotes falsos.",
      "device": "Firmware C++ del ESP32 para HC-SR04."
    },
    {
      "term": "Altura de Referencia y Corrección",
      "cat": "Programación",
      "simple": "La altura total desde el sensor hasta el fondo del río (23.0 cm). Al restarle la distancia vacía que mide el sensor, sabemos cuánta agua hay.",
      "tech": "Nivel = altura_referencia (23.0 cm) − distancia_corregida (ajuste de 0.17 cm).",
      "purpose": "Transformar la distancia aérea medida por el ultrasónico en nivel real de agua.",
      "device": "Cálculo del ESP32 para el Tanque Principal (HC-SR04 #1)."
    },
    {
      "term": "Transistor BC547 (Etapa de Potencia)",
      "cat": "Electrónica",
      "simple": "Un 'amplificador' o llave pequeña: el ESP32 no tiene fuerza suficiente para mover la bomba solo, así que le avisa al BC547 para que él la encienda.",
      "tech": "Transistor bipolar NPN usado en conmutación para manejar mayor corriente de carga que la soportada por un GPIO del ESP32.",
      "purpose": "Permitir que GPIO 23 encienda y apague la bomba de agua de forma segura.",
      "device": "Bomba de agua del Tanque Auxiliar (GPIO 23)."
    },
    {
      "term": "Relé (Módulo Relé)",
      "cat": "Electrónica",
      "simple": "Un interruptor automático que hace 'clic' con electricidad y separa completamente el circuito solar del ESP32.",
      "tech": "Interruptor electromecánico controlado por bobina que aísla galvánicamente el circuito de control (ESP32) del circuito de carga (6 LEDs solares).",
      "purpose": "Conectar y desconectar las 6 luces solares cuando anochece sin mezclar fuentes de energía.",
      "device": "Módulo Relé en GPIO 22 y subsistema solar."
    },
    {
      "term": "LDR (Módulo HW-072)",
      "cat": "Sensores",
      "simple": "Un sensor sensible a la luz que sabe si es de día o de noche.",
      "tech": "Light Dependent Resistor con comparador digital (salida DO) que cambia a HIGH cuando la iluminación ambiental cae bajo el umbral ajustado.",
      "purpose": "Detectar oscuridad para que el ESP32 ordene encender las 6 luces solares.",
      "device": "Módulo HW-072 conectado a GPIO 35."
    },
    {
      "term": "Módulo Cargador HW-736",
      "cat": "Energía Solar",
      "simple": "El 'cuidador' de la batería: recibe la electricidad del panel solar y carga la batería 18650 de forma segura.",
      "tech": "Controlador de carga para celdas de ion-litio que gestiona corriente y tensión desde el panel solar de 6 V hacia la batería 18650.",
      "purpose": "Almacenar energía solar durante el día para usarla en las 6 luces LED por la noche.",
      "device": "Subsistema solar independiente (entre Panel 6 V y Batería 18650)."
    },
    {
      "term": "Batería 18650",
      "cat": "Energía Solar",
      "simple": "Una pila recargable cilíndrica (como las de linternas potentes) que guarda la energía del sol para la noche.",
      "tech": "Celda recargable de ion-litio (18 mm × 65 mm, ~3.7 V nominales) que alimenta el circuito independiente de iluminación.",
      "purpose": "Suministrar energía a las 6 luces LED a través del relé. NO alimenta al ESP32.",
      "device": "Subsistema solar de iluminación."
    },
    {
      "term": "Resistencia Serie (220–330 Ω)",
      "cat": "Electrónica",
      "simple": "Un 'freno' para la corriente eléctrica que evita que los foquitos LED se quemen al encenderse.",
      "tech": "Resistor limitador de corriente colocado en serie con cada diodo emisor de luz para proteger el LED y el pin del microcontrolador.",
      "purpose": "Proteger los 3 LEDs del semáforo de alertas (verde, amarillo y rojo).",
      "device": "LEDs en GPIOs 25, 26 y 27."
    },
    {
      "term": "Buzzer y Frecuencia (Hz)",
      "cat": "Hardware",
      "simple": "Pequeña bocina de alarma; los Hertz (Hz) indican qué tan agudo es el pitido: 1000 Hz es alerta y 2000 Hz es más agudo (crítico).",
      "tech": "Zumbador piezoeléctrico excitado a frecuencias de 1000 Hz (ALERTA) y 2000 Hz (CRÍTICO) mediante la función tone().",
      "purpose": "Emitir alerta sonora local inmediata cuando el nivel del río supera los 10 cm.",
      "device": "Buzzer conectado a GPIO 14."
    },
    {
      "term": "NTP (UTC−5)",
      "cat": "Nube y Web",
      "simple": "Un reloj en Internet al que el ESP32 le pregunta la fecha y hora exacta de Ecuador al encenderse.",
      "tech": "Network Time Protocol (pool.ntp.org) configurado con desfase de −5 horas (−18000 s) para sincronizar el reloj interno del ESP32.",
      "purpose": "Guardar la fecha y hora exacta en cada registro del historial en Firebase.",
      "device": "Firmware del ESP32 (función configTime y obtenerFechaHora)."
    },
    {
      "term": "Firebase Realtime Database",
      "cat": "Nube y Web",
      "simple": "Una base de datos en la nube de Google que guarda los números del río y avisa al instante a la página web cuando algo cambia.",
      "tech": "Base de datos NoSQL en la nube basada en árbol JSON (proyecto monitoreoriojubones) con sincronización en tiempo real.",
      "purpose": "Almacenar el estado actual en /rio_jubones y el registro histórico en /rio_jubones/historial.",
      "device": "Nube entre ESP32 y página web monitoreoriojubones.web.app."
    },
    {
      "term": "JSON",
      "cat": "Nube y Web",
      "simple": "Una forma ordenada de escribir datos en pares 'etiqueta: valor' (como una ficha) para que el ESP32 y la página web se entiendan.",
      "tech": "JavaScript Object Notation: formato ligero de intercambio de datos estructurados en texto.",
      "purpose": "Empaquetar distancia, nivel, estado, temperatura, turbidez, compuerta, bomba e iluminación al enviar a Firebase.",
      "device": "Librería ArduinoJson en ESP32 y Firebase JS en la web."
    },
    {
      "term": "HTTP PATCH y POST",
      "cat": "Nube y Web",
      "simple": "PATCH actualiza el dato actual sin borrar lo demás; POST agrega una fila nueva al historial sin pisar las anteriores.",
      "tech": "Métodos del protocolo HTTP sobre HTTPS usados por el ESP32 contra la API REST de Firebase Realtime Database.",
      "purpose": "PATCH actualiza /rio_jubones.json y POST inserta un nuevo registro en /rio_jubones/historial.json.",
      "device": "HTTPClient + WiFiClientSecure en el ESP32."
    },
    {
      "term": "onValue() y Chart.js",
      "cat": "Nube y Web",
      "simple": "onValue() es el 'oído' de la página web que detecta cambios en Firebase al instante; Chart.js dibuja la gráfica con las últimas 12 mediciones.",
      "tech": "Listener reactivo del SDK modular de Firebase JS acoplado a la librería Chart.js para graficar series temporales en HTML5 Canvas.",
      "purpose": "Actualizar tarjetas, indicadores y la gráfica histórica en monitoreoriojubones.web.app sin recargar la página.",
      "device": "Archivo script.js de la plataforma web."
    }
  ],
  "flashcards": [
    {
      "id": 0,
      "diff": "basico",
      "cat": "CONCEPTO",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Qué es JUBONES ALERT?",
      "simple": "Es una maqueta inteligente que vigila el nivel, la temperatura y la claridad del agua del río, prende luces y alarmas automáticamente, y muestra todo en una página web.",
      "tech": "Prototipo académico IoT modular basado en ESP32, sensores ambientales, actuadores automáticos, subsistema solar de iluminación, Firebase Realtime Database y plataforma web.",
      "extra": "Combina 6 capacidades: medir, procesar, clasificar, actuar, almacenar y visualizar."
    },
    {
      "id": 1,
      "diff": "basico",
      "cat": "ARQUITECTURA",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Cuál es el recorrido completo de la información?",
      "simple": "Los sensores miden → el ESP32 piensa y prende alarmas/motores → manda los datos por Wi-Fi a Firebase → la página web los muestra en tu celular o PC.",
      "tech": "Sensores → ESP32 (procesamiento y actuación local) → Wi-Fi → Firebase Realtime Database (/rio_jubones y /historial) → Sitio web (onValue).",
      "extra": "En paralelo corre el circuito solar independiente para las 6 luces."
    },
    {
      "id": 2,
      "diff": "basico",
      "cat": "HARDWARE",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Por qué usamos un ESP32 y no una placa sin internet?",
      "simple": "Porque el ESP32 ya trae Wi-Fi integrado, es rápido y tiene suficientes patitas para conectar todos los sensores, luces, compuerta y bomba.",
      "tech": "Microcontrolador de 32 bits con múltiples GPIO (digitales, PWM, ADC) y conectividad Wi-Fi nativa para transmisión IoT.",
      "extra": "Se alimenta con fuente independiente de 5 V y trabaja con lógica de 3.3 V."
    },
    {
      "id": 3,
      "diff": "basico",
      "cat": "3 TANQUES",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Cuáles son los 3 tanques de la maqueta y cómo se pasa el agua?",
      "simple": "1) Tanque Principal (río): si sube, abre la compuerta y pasa agua al 2) Tanque Auxiliar; si este se llena, la bomba pasa el agua al 3) Tanque de Reserva.",
      "tech": "Sistema hidráulico en cascada: compuerta SG90 deriva del Tanque Principal al Auxiliar; bomba controlada por HC-SR04 #2 trasvasa del Auxiliar al Tanque de Reserva.",
      "extra": "Ambos traspasos usan histéresis para no encender y apagar sin parar."
    },
    {
      "id": 4,
      "diff": "basico",
      "cat": "SENSORES",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "¿Qué hacen los dos sensores ultrasónicos HC-SR04?",
      "simple": "Miden qué tan alta está el agua sin tocarla, usando un rebote de sonido invisible. Uno mide el río (principal) y el otro el tanque auxiliar.",
      "tech": "Emiten un pulso ultrasónico de 10 µs por TRIG y miden el tiempo de eco en ECHO para calcular distancia y estimar el nivel.",
      "extra": "Río: GPIO 5 y 18. Tanque auxiliar: GPIO 19 y 21."
    },
    {
      "id": 5,
      "diff": "basico",
      "cat": "SENSORES",
      "img": "../REPOSITORIO-WEB/fotos/sensor-ds18b20.jpg",
      "q": "¿Qué mide la sonda metálica DS18B20?",
      "simple": "Es el termómetro sumergible que mide qué tan fría o caliente está el agua del río en grados Celsius.",
      "tech": "Sensor digital impermeable de temperatura con comunicación OneWire en GPIO 4 y resistencia pull-up de 4.7 kΩ a 3.3 V.",
      "extra": "Si aparece −127 °C, significa que no está siendo detectado."
    },
    {
      "id": 6,
      "diff": "basico",
      "cat": "SENSORES",
      "img": "../REPOSITORIO-WEB/fotos/sensor-turbidez.jpg",
      "q": "¿Qué mide el sensor de turbidez?",
      "simple": "Mira si el agua está limpia o lodosa y el programa traduce eso a un porcentaje fácil de entender (Limpia, Moderada o Turbia).",
      "tech": "Sensor óptico analógico conectado a GPIO 34 (ADC 12-bit, máx. 3.3 V) que genera un indicador porcentual interno.",
      "extra": "No equivale a unidades NTU certificadas."
    },
    {
      "id": 7,
      "diff": "basico",
      "cat": "SENSORES",
      "img": "../REPOSITORIO-WEB/assets/componentes/ldr.jpg",
      "q": "¿Para qué sirve el sensor LDR (HW-072)?",
      "simple": "Detecta si es de día o de noche para prender las 6 luces de la maqueta automáticamente cuando oscurece.",
      "tech": "Módulo fotoresistivo con comparador digital (DO en GPIO 35): entrega HIGH en oscuridad (NOCHE) y LOW con luz (DÍA).",
      "extra": "El ESP32 lee este pin y activa el relé en GPIO 22."
    },
    {
      "id": 8,
      "diff": "basico",
      "cat": "ACTUADORES",
      "img": "../REPOSITORIO-WEB/assets/componentes/servomotor_sg90.jpg",
      "q": "¿Qué hace el servomotor SG90?",
      "simple": "Es el motorcito que abre y cierra la compuerta entre el río y el tanque auxiliar automáticamente.",
      "tech": "Actuador PWM (50 Hz) en GPIO 13 que posiciona la compuerta en 0° (CERRADA) o 90° (ABIERTA) según umbrales con histéresis.",
      "extra": "Abre ≥5.0 cm y cierra ≤4.5 cm en la maqueta."
    },
    {
      "id": 9,
      "diff": "basico",
      "cat": "ACTUADORES",
      "img": "../REPOSITORIO-WEB/assets/componentes/bomba_agua.jpg",
      "q": "¿Qué función cumple la bomba de agua?",
      "simple": "Cuando el tanque auxiliar se llena mucho, la bomba se enciende y envía el agua hacia el tanque de reserva para vaciarlo.",
      "tech": "Actuador controlado desde GPIO 23 a través de etapa de potencia con transistor BC547, gobernado por histéresis (ON ≥17 cm / OFF ≤10 cm).",
      "extra": "Si falla la lectura del tanque, se apaga por seguridad."
    },
    {
      "id": 10,
      "diff": "basico",
      "cat": "ACTUADORES",
      "img": "../REPOSITORIO-WEB/assets/componentes/luces_led.jpg",
      "q": "¿Para qué sirven los 3 LEDs de colores (verde, amarillo y rojo)?",
      "simple": "Funcionan como un semáforo del río: verde es tranquilo, amarillo es precaución y rojo es alerta o peligro.",
      "tech": "Indicadores visuales locales en GPIOs 25, 26 y 27 con resistencias serie de 220–330 Ω que reflejan los 4 estados del río.",
      "extra": "NORMAL, PRECAUCIÓN, ALERTA y CRÍTICO."
    },
    {
      "id": 11,
      "diff": "basico",
      "cat": "ACTUADORES",
      "img": "../REPOSITORIO-WEB/fotos/proceso/montaje-esp32-protoboard.jpg",
      "q": "¿Para qué sirve el buzzer?",
      "simple": "Es la bocina que suena con un pitido fuerte cuando el río está en alerta o crítico, para avisar aunque nadie esté mirando.",
      "tech": "Alarma sonora en GPIO 14 activada por tone() a 1000 Hz en ALERTA y 2000 Hz en CRÍTICO.",
      "extra": "En NORMAL y PRECAUCIÓN permanece silenciado."
    },
    {
      "id": 12,
      "diff": "basico",
      "cat": "ENERGÍA SOLAR",
      "img": "../REPOSITORIO-WEB/assets/componentes/panel_solar.jpg",
      "q": "¿Cómo funciona el sistema solar de la maqueta?",
      "simple": "De día el panel solar carga una batería recargable (18650); de noche esa batería prende las 6 luces cuando el relé le da paso.",
      "tech": "Subsistema independiente: Panel 6 V → módulo de carga HW-736 → batería 18650 → relé (GPIO 22) → 6 luces LED.",
      "extra": "NO alimenta al ESP32 en esta configuración."
    },
    {
      "id": 13,
      "diff": "basico",
      "cat": "ACTUADORES",
      "img": "../REPOSITORIO-WEB/assets/componentes/modulo_rele.jpg",
      "q": "¿Qué hace el módulo relé?",
      "simple": "Es un interruptor eléctrico automático: recibe una señal pequeñita del ESP32 y cierra el paso de la batería solar hacia las 6 luces.",
      "tech": "Interruptor electromecánico en GPIO 22 que aísla la señal lógica de 3.3 V del circuito solar de iluminación.",
      "extra": "Así las dos fuentes de energía nunca se mezclan."
    },
    {
      "id": 14,
      "diff": "basico",
      "cat": "PÁGINA WEB",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿La página web mide el río directamente?",
      "simple": "No. La web solo muestra lo que el ESP32 ya midió y guardó en Internet (Firebase), para que puedas verlo desde tu teléfono.",
      "tech": "Interfaz web (monitoreoriojubones.web.app) que consulta Firebase Realtime Database mediante onValue() en /rio_jubones.",
      "extra": "Funciona tanto en celular como en computadora."
    },
    {
      "id": 15,
      "diff": "basico",
      "cat": "NUBE",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Para qué sirve Firebase en el proyecto?",
      "simple": "Es la 'bodega en la nube' donde el ESP32 guarda el dato actual del río y también un historial de mediciones pasadas.",
      "tech": "Firebase Realtime Database (proyecto monitoreoriojubones) almacena el estado vigente en /rio_jubones y el registro temporal en /rio_jubones/historial.",
      "extra": "La web lee esos dos lugares en tiempo real."
    },
    {
      "id": 16,
      "diff": "basico",
      "cat": "EQUIPO",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿De qué universidad y asignatura es este proyecto?",
      "simple": "Es un Proyecto Integrador de Nivelación de la Universidad Técnica de Machala, acompañado por 3 docentes y 8 integrantes.",
      "tech": "Universidad Técnica de Machala · Docentes: Ing. Richard Sucuy (Lógica Matemática), Ing. Carlos Vargas (Técnicas de Programación) y Mgtr. Elmer Gallardo (Lenguaje y Comunicación).",
      "extra": "Todos los integrantes deben dominar el proyecto completo."
    },
    {
      "id": 17,
      "diff": "intermedio",
      "cat": "CÁLCULOS",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "¿Cuál es la fórmula exacta para calcular el nivel del río en la maqueta?",
      "simple": "A la altura total del sensor al fondo (23 cm) le restamos la distancia vacía hasta el agua. Si el agua sube, esa distancia vacía se hace más pequeña.",
      "tech": "Nivel del río = altura de referencia (23.0 cm) − distancia corregida (corrección aplicada de 0.17 cm).",
      "extra": "Por eso distancia y nivel son inversamente proporcionales."
    },
    {
      "id": 18,
      "diff": "intermedio",
      "cat": "CÁLCULOS",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "¿Cómo convierte el código el tiempo del eco en centímetros?",
      "simple": "Multiplica el tiempo que tardó el sonido por la velocidad del sonido y lo divide entre 2 (porque el sonido va hasta el agua y regresa).",
      "tech": "distancia = tiempo_microsegundos × 0.0343 / 2 (con pulseIn timeout de 30 000 µs).",
      "extra": "Si pulseIn devuelve 0, se retorna −1 (lectura inválida)."
    },
    {
      "id": 19,
      "diff": "intermedio",
      "cat": "UMBRALES",
      "img": "../REPOSITORIO-WEB/assets/componentes/luces_led.jpg",
      "q": "¿Cuáles son los 4 umbrales del nivel del río en la maqueta?",
      "simple": "Menos de 5 cm: Normal (verde). De 5 a 10: Precaución (amarillo). De 10 a 15: Alerta (rojo + pitido). 15 o más: Crítico (rojo + pitido agudo).",
      "tech": "<5 cm NORMAL; 5≤n<10 cm PRECAUCIÓN; 10≤n<15 cm ALERTA (1000 Hz); ≥15 cm CRÍTICO (2000 Hz).",
      "extra": "Son parámetros del prototipo, no alertas hidrológicas oficiales."
    },
    {
      "id": 20,
      "diff": "intermedio",
      "cat": "HISTÉRESIS",
      "img": "../REPOSITORIO-WEB/assets/componentes/servomotor_sg90.jpg",
      "q": "¿Cuáles son los umbrales con histéresis de la compuerta SG90?",
      "simple": "Se abre cuando el río llega a 5 cm, pero no se vuelve a cerrar hasta que el agua baja a 4.5 cm, así no queda temblando.",
      "tech": "Histéresis de compuerta en GPIO 13: abre en ≥5.0 cm (90°) y cierra en ≤4.5 cm (0°).",
      "extra": "Entre 4.5 y 5.0 cm mantiene su estado anterior."
    },
    {
      "id": 21,
      "diff": "intermedio",
      "cat": "HISTÉRESIS",
      "img": "../REPOSITORIO-WEB/assets/componentes/bomba_agua.jpg",
      "q": "¿Cuáles son los umbrales con histéresis de la bomba de agua?",
      "simple": "Prende cuando el tanque auxiliar llega a 17 cm y sigue sacando agua hasta bajar a 10 cm; ahí recién se apaga.",
      "tech": "Control en GPIO 23: enciende en ≥17 cm y apaga en ≤10 cm; ante lectura inválida del HC-SR04 #2 se apaga automáticamente.",
      "extra": "Evita encendidos y apagados repetitivos que dañan la bomba."
    },
    {
      "id": 22,
      "diff": "intermedio",
      "cat": "TURBIDEZ",
      "img": "../REPOSITORIO-WEB/fotos/sensor-turbidez.jpg",
      "q": "¿Cómo convierte el ESP32 la lectura de turbidez a porcentaje y estado?",
      "simple": "Lee un número de 0 a 4095, lo pasa a 0–100 % y dice: menos de 30 % es Limpia, entre 30 y 70 es Moderada, y 70 o más es Turbia.",
      "tech": "turbidez = (analogRead(34) / 4095.0) * 100.0 → <30% LIMPIA, <70% MODERADA, ≥70% TURBIA.",
      "extra": "Indicador porcentual interno; requiere calibración para NTU."
    },
    {
      "id": 23,
      "diff": "intermedio",
      "cat": "PINES",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿A qué pines están conectados los dos sensores ultrasónicos?",
      "simple": "El del río usa los pines 5 y 18; el del tanque auxiliar usa los pines 19 y 21.",
      "tech": "HC-SR04 Río: TRIG GPIO 5, ECHO GPIO 18. HC-SR04 Tanque: TRIG GPIO 19, ECHO GPIO 21.",
      "extra": "Ambos pines ECHO requieren adaptación de 5 V a 3.3 V."
    },
    {
      "id": 24,
      "diff": "intermedio",
      "cat": "PINES",
      "img": "../REPOSITORIO-WEB/assets/componentes/luces_led.jpg",
      "q": "¿Qué pines controlan el semáforo LED y el buzzer?",
      "simple": "Los pines 25, 26 y 27 prenden los LEDs verde, amarillo y rojo, y el pin 14 controla la bocina (buzzer).",
      "tech": "GPIO 25 (LED verde), GPIO 26 (LED amarillo), GPIO 27 (LED rojo) con resistencias 220–330 Ω; GPIO 14 (Buzzer).",
      "extra": "Antes de clasificar el nivel, el programa apaga alertas previas."
    },
    {
      "id": 25,
      "diff": "intermedio",
      "cat": "PINES",
      "img": "../REPOSITORIO-WEB/assets/componentes/modulo_rele.jpg",
      "q": "¿Qué pines controlan los 3 actuadores principales (compuerta, bomba y luces)?",
      "simple": "Pin 13 mueve la compuerta, pin 23 prende la bomba y pin 22 activa el relé de las 6 luces solares.",
      "tech": "GPIO 13 (Servo SG90 PWM), GPIO 23 (etapa de potencia BC547 para bomba), GPIO 22 (módulo relé de iluminación).",
      "extra": "El sensor de luz HW-072 entra por GPIO 35."
    },
    {
      "id": 26,
      "diff": "intermedio",
      "cat": "PROGRAMACIÓN",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Qué hace el ESP32 al encenderse (en setup())?",
      "simple": "Prepara todos sus pines, inicia el termómetro, cierra la compuerta, se conecta al Wi-Fi, pide la hora exacta y se identifica con Firebase.",
      "tech": "Configura pinMode, inicia DS18B20, posiciona servo en 0°, conecta Wi-Fi, sincroniza NTP (UTC−5) y autentica con Firebase para obtener idToken.",
      "extra": "Después entra al loop() que repite cada ciclo."
    },
    {
      "id": 27,
      "diff": "intermedio",
      "cat": "FIREBASE",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿Qué diferencia hay entre el nodo /rio_jubones y /rio_jubones/historial?",
      "simple": "/rio_jubones siempre tiene la última foto del momento actual; /historial va guardando una lista de todas las mediciones pasadas para hacer la gráfica.",
      "tech": "El ESP32 hace HTTP PATCH en /rio_jubones.json (estado actual) y HTTP POST en /rio_jubones/historial.json (registros sucesivos).",
      "extra": "Separar ambos evita sobrescribir el historial."
    },
    {
      "id": 28,
      "diff": "intermedio",
      "cat": "PÁGINA WEB",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿Cuántas mediciones muestra la gráfica histórica de la web oficial?",
      "simple": "Toma las últimas 12 mediciones válidas y muestra solo la hora en el eje horizontal para que no se amontone el texto.",
      "tech": "En script.js, actualizarGrafica() filtra registros con nivel_agua numérico finito, aplica .slice(-12) y renderiza una línea en Chart.js.",
      "extra": "Si cambia Firebase, onValue() destruye y redibuja la gráfica."
    },
    {
      "id": 29,
      "diff": "intermedio",
      "cat": "FIREBASE",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Qué campos exactos envía el ESP32 dentro del JSON a Firebase?",
      "simple": "Manda distancia, nivel del río, estado, fecha/hora, nivel del tanque, temperatura, turbidez y su estado, compuerta, bomba e iluminación.",
      "tech": "distancia, nivel_agua, estado, fecha_hora, ultima_actualizacion, nivel_tanque_bomba, temperatura_agua, turbidez, estado_turbidez, estado_compuerta, estado_bomba, estado_iluminacion y luces_encendidas.",
      "extra": "Exactamente los mismos nombres que escucha script.js."
    },
    {
      "id": 30,
      "diff": "intermedio",
      "cat": "TIEMPO",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Cómo sabe el ESP32 la fecha y hora exacta de Ecuador?",
      "simple": "Al conectarse al Wi-Fi consulta un reloj oficial de Internet (NTP) ajustado a la zona horaria de Ecuador (UTC−5).",
      "tech": "configTime(-5 * 3600, 0, 'pool.ntp.org') y formateo con strftime('%d/%m/%Y %H:%M:%S').",
      "extra": "Si falla NTP, reporta 'Fecha no disponible'."
    },
    {
      "id": 31,
      "diff": "intermedio",
      "cat": "ELECTRÓNICA",
      "img": "../REPOSITORIO-WEB/assets/componentes/transistor_bc547_resistencias.jpg",
      "q": "¿Por qué la bomba no se conecta directo al pin 23 del ESP32?",
      "simple": "Porque el pin del ESP32 entrega muy poquita corriente y se quemaría; el transistor BC547 hace el trabajo pesado de darle corriente a la bomba.",
      "tech": "Los GPIO del ESP32 entregan baja corriente (~12–40 mA); el transistor BC547 actúa como etapa de potencia/conmutación hacia la carga.",
      "extra": "Protege el microcontrolador y da fuerza estable a la bomba."
    },
    {
      "id": 32,
      "diff": "intermedio",
      "cat": "PROGRAMACIÓN",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿En qué lenguajes de programación se desarrolló JUBONES ALERT?",
      "simple": "El algoritmo se diseñó en PSeInt, se pasó a Java, se programó en C++ para el ESP32 y la página web usa HTML, CSS y JavaScript.",
      "tech": "PSeInt (JubonesAlert.psc), Java (Main.java), C++/Arduino (Jubones-Alert.ino) y Web (HTML5, CSS3, JS ES Modules + Firebase SDK + Chart.js).",
      "extra": "Todo el código público está en GitHub y en codigo.html."
    },
    {
      "id": 33,
      "diff": "intermedio",
      "cat": "ILUMINACIÓN",
      "img": "../REPOSITORIO-WEB/fotos/proceso/panel-solar-pruebas.jpg",
      "q": "¿Qué envía Firebase para el estado de iluminación y cómo lo muestra la web?",
      "simple": "Envía si es DÍA o NOCHE y si las luces están encendidas (true) o apagadas (false); la web muestra un sol o una luna.",
      "tech": "Campos estado_iluminacion ('DIA'/'NOCHE') y luces_encendidas (booleano true/false) leídos en script.js.",
      "extra": "Relaciona la lectura del LDR con el estado del relé."
    },
    {
      "id": 34,
      "diff": "experto",
      "cat": "PREGUNTA TRAMPA",
      "img": "../REPOSITORIO-WEB/assets/componentes/panel_solar.jpg",
      "q": "¿El panel solar de 6 V alimenta al ESP32?",
      "simple": "No. El panel solar y la batería 18650 son solo para prender las 6 luces de noche. El ESP32 tiene su propia alimentación aparte de 5 V.",
      "tech": "En la configuración descrita, el circuito solar (Panel 6 V → HW-736 → 18650 → relé → 6 LEDs) es independiente de la fuente de 5 V del ESP32.",
      "extra": "Pregunta clásica del jurado: nunca confundir ambas fuentes."
    },
    {
      "id": 35,
      "diff": "experto",
      "cat": "ALGORITMO",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "¿Por qué se usa un doble filtro de mediana y no un promedio simple?",
      "simple": "Si el sensor da 4 medidas buenas y 1 medida loca enorme, el promedio se arruina; la mediana ignora el valor loco y se queda con el valor real del medio.",
      "tech": "El HC-SR04 ejecuta 5 intentos (mínimo 3 válidos), calcula la mediana y un segundo buffer de 5 medianas vuelve a calcular la mediana, eliminando outliers.",
      "extra": "Estabiliza lecturas ante olas o rebotes falsos."
    },
    {
      "id": 36,
      "diff": "experto",
      "cat": "DIAGNÓSTICO",
      "img": "../REPOSITORIO-WEB/fotos/sensor-ds18b20.jpg",
      "q": "Si la temperatura muestra −127 °C en la exposición, ¿qué ocurrió?",
      "simple": "El termómetro DS18B20 se desconectó o tiene un cable flojo; nunca hay que inventar un número, se explica que −127 °C es el aviso de desconexión.",
      "tech": "Valor de error DEVICE_DISCONNECTED_C (−127 °C) de la librería DallasTemperature por fallo en GPIO 4 o ausencia de pull-up 4.7 kΩ a 3.3 V.",
      "extra": "Mostrar honestidad técnica suma puntos ante el jurado."
    },
    {
      "id": 37,
      "diff": "experto",
      "cat": "ELECTRÓNICA",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "¿Qué pasa si conectas ECHO del HC-SR04 directo al ESP32 sin adaptador?",
      "simple": "El sensor manda 5 voltios y las patitas del ESP32 solo aguantan 3.3 voltios, así que podrías dañar el ESP32. Por eso se baja de 5 V a 3.3 V.",
      "tech": "Los GPIO del ESP32 no son tolerantes a 5 V; se requiere divisor resistivo o level shifter en GPIO 18 y GPIO 21.",
      "extra": "Lo mismo aplica al voltaje analógico máximo en GPIO 34 (3.3 V)."
    },
    {
      "id": 38,
      "diff": "experto",
      "cat": "SEGURIDAD",
      "img": "../REPOSITORIO-WEB/assets/componentes/servomotor_sg90.jpg",
      "q": "¿Qué hace el programa si falla la lectura de alguno de los dos ultrasónicos?",
      "simple": "Por seguridad cierra la compuerta, apaga alertas, apaga la bomba y no envía datos malos a Firebase para no ensuciar la gráfica.",
      "tech": "Si distancia <0 o >referencia: cierra servo (0°), apaga LEDs/buzzer o apaga bomba (GPIO 23 LOW) y omite enviarDatosFirebase().",
      "extra": "Comportamiento fail-safe (fallo seguro)."
    },
    {
      "id": 39,
      "diff": "experto",
      "cat": "FIREBASE",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Cómo maneja el ESP32 un token vencido (HTTP 401 o 403) en Firebase?",
      "simple": "Si Firebase rechaza el permiso porque venció el pase (token), el ESP32 lo borra y vuelve a iniciar sesión solo en el siguiente envío.",
      "tech": "Ante código HTTP 401 o 403, limpia idToken = '' para forzar autenticarFirebase() en la siguiente iteración.",
      "extra": "Garantiza continuidad sin reiniciar manualmente el ESP32."
    },
    {
      "id": 40,
      "diff": "experto",
      "cat": "CONECTIVIDAD",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿Qué pasa si se cae el Wi-Fi durante la demostración?",
      "simple": "La maqueta sigue funcionando normal (luces, alarmas, compuerta y bomba siguen respondiendo), solo se pausa el envío a la página web.",
      "tech": "El control local en el ESP32 es autónomo; solo se interrumpe la sincronización remota hacia Firebase. No se debe afirmar 'tiempo real' sin red.",
      "extra": "Por eso conviene tener una captura de respaldo identificada como captura."
    },
    {
      "id": 41,
      "diff": "experto",
      "cat": "DIAGNÓSTICO",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "Si la página web no actualiza, ¿en qué orden exacto debes revisar?",
      "simple": "1) Energía del ESP32 → 2) Wi-Fi → 3) Permiso de Firebase → 4) Nodo /rio_jubones → 5) La página web.",
      "tech": "Diagnóstico en cadena: alimentación 5 V del ESP32 → conexión Wi-Fi → autenticación Firebase (idToken) → actualización de /rio_jubones → listener onValue() en web.",
      "extra": "Que la web abra no garantiza que el ESP32 esté enviando."
    },
    {
      "id": 42,
      "diff": "experto",
      "cat": "ALCANCE",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿El estado CRÍTICO significa que el sistema predice inundaciones reales?",
      "simple": "No. Es solo una etiqueta de prueba de la maqueta; no predice inundaciones ni reemplaza a Defensa Civil o instituciones oficiales.",
      "tech": "Categoría definida por umbrales experimentales del prototipo académico; para uso operativo exige calibración, validación hidrológica y protección ambiental.",
      "extra": "Regla clave de comunicación responsable."
    },
    {
      "id": 43,
      "diff": "experto",
      "cat": "CALIDAD DEL AGUA",
      "img": "../REPOSITORIO-WEB/fotos/sensor-turbidez.jpg",
      "q": "¿Por qué no debemos decir que la turbidez medida está en NTU?",
      "simple": "Porque el sensor solo da un porcentaje aproximado interno; para dar NTU oficiales se necesita un equipo calibrado en laboratorio.",
      "tech": "El firmware calcula un porcentaje lineal del ADC (0–4095); expresar NTU confiables requiere curva de calibración contra estándares de formazina.",
      "extra": "Evitar sobreprometer análisis certificados de laboratorio."
    },
    {
      "id": 44,
      "diff": "experto",
      "cat": "ELECTRÓNICA",
      "img": "../REPOSITORIO-WEB/assets/componentes/servomotor_sg90.jpg",
      "q": "¿Por qué el servo SG90 necesita una fuente adecuada de 5 V?",
      "simple": "Porque cuando gira jala bastante corriente de golpe; si la fuente es débil, el ESP32 puede reiniciarse.",
      "tech": "Los picos de corriente de arranque del servomotor provocan caídas de tensión (brownout) si no se cuenta con una fuente de 5 V estable.",
      "extra": "El pin GPIO 13 solo envía la señal PWM, no la potencia principal."
    },
    {
      "id": 45,
      "diff": "experto",
      "cat": "PINES",
      "img": "../REPOSITORIO-WEB/assets/componentes/ldr.jpg",
      "q": "¿Por qué GPIO 34 y GPIO 35 solo se usan para sensores y nunca para LEDs?",
      "simple": "Porque en el ESP32 esos dos pines solo saben 'escuchar' (entradas), no pueden enviar voltaje hacia afuera.",
      "tech": "En la arquitectura del ESP32, GPIO 34 y GPIO 35 son pines estrictamente input-only (sin etapa de salida ni pull-up interno).",
      "extra": "Por eso GPIO 34 lee turbidez (ADC) y GPIO 35 lee el LDR (DO)."
    },
    {
      "id": 46,
      "diff": "experto",
      "cat": "CONCEPTO",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Qué se necesitaría como 'trabajo futuro' para llevar esto a un río real?",
      "simple": "Calibrar sensores con equipos oficiales, proteger la electrónica contra lluvia y sol, asegurar señal celular/Wi-Fi y validar los umbrales con expertos.",
      "tech": "Calibración metrológica, contraste con instrumentos de referencia, encapsulado IP, conectividad robusta, pruebas prolongadas y validación hidrológica.",
      "extra": "Excelente respuesta para cerrar preguntas difíciles del jurado."
    },
    {
      "id": 47,
      "diff": "experto",
      "cat": "EXPOSICIÓN",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿Qué regla de oro debes seguir al mostrar la página web en la exposición?",
      "simple": "Nombrar únicamente los botones, valores y gráficas que realmente se ven en pantalla, y compararlos en vivo con lo que pasa en la maqueta.",
      "tech": "Veracidad demostrativa: señalar indicadores reales visibles, verificar la marca de tiempo antes de hablar de 'en vivo' y no inventar funciones inexistentes.",
      "extra": "Duración sugerida para explicar la web: 3 minutos."
    },
    {
      "id": 48,
      "diff": "experto",
      "cat": "HISTÉRESIS",
      "img": "../REPOSITORIO-WEB/assets/componentes/bomba_agua.jpg",
      "q": "Si el tanque auxiliar está en 13 cm, ¿la bomba está encendida o apagada?",
      "simple": "¡Depende de dónde venía! Si venía subiendo desde 8 cm, sigue apagada; si venía bajando desde 18 cm, sigue encendida hasta llegar a 10 cm.",
      "tech": "13 cm cae dentro de la banda muerta de histéresis (10 cm < nivel < 17 cm), por lo que el sistema conserva su estado previo (memoria de estado).",
      "extra": "Gran pregunta para demostrar que entiendes histéresis de verdad."
    },
    {
      "id": 49,
      "diff": "experto",
      "cat": "ENERGÍA SOLAR",
      "img": "../REPOSITORIO-WEB/fotos/proceso/panel-solar-pruebas.jpg",
      "q": "Si la batería 18650 se descarga a 0 % de noche, ¿el ESP32 se apaga?",
      "simple": "No. Solo se apagan las 6 luces solares; el ESP32 sigue midiendo, sonando alarmas y mandando datos porque tiene su propia fuente de 5 V.",
      "tech": "Desacoplamiento energético: la descarga de la batería 18650 afecta exclusivamente a la carga conmutada por el relé (6 LEDs), no al microcontrolador.",
      "extra": "Confirma la independencia del circuito solar."
    }
  ],
  "quiz": [
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Qué es JUBONES ALERT?",
      "options": [
        "Un videojuego sobre ríos",
        "Un prototipo académico IoT de monitoreo y automatización del río Jubones",
        "Una central hidroeléctrica comercial",
        "Un satélite meteorológico"
      ],
      "correct": 1,
      "explain": "JUBONES ALERT es un prototipo académico que integra sensores, ESP32, automatización, energía solar para iluminación, Firebase y página web."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Cuál es el recorrido correcto de la información en el proyecto?",
      "options": [
        "Web → Firebase → ESP32 → Sensores",
        "Sensores → ESP32 → Actuadores / Wi-Fi → Firebase → Página web",
        "Panel solar → ESP32 → Web → Sensores",
        "Bomba → Relé → Firebase → Sensores"
      ],
      "correct": 1,
      "explain": "Los sensores miden, el ESP32 procesa y acciona localmente, envía por Wi-Fi a Firebase y la web consulta esa base de datos."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Cuál es el microcontrolador principal ('cerebro') del sistema?",
      "options": [
        "Arduino UNO sin Wi-Fi",
        "ESP32",
        "Raspberry Pi Pico sin red",
        "Un televisor"
      ],
      "correct": 1,
      "explain": "El ESP32 integra procesamiento, múltiples pines GPIO y Wi-Fi incorporado."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Cuáles son las 6 capacidades que combina JUBONES ALERT?",
      "options": [
        "Medir, procesar, clasificar, actuar, almacenar y visualizar",
        "Comprar, vender, imprimir, editar, borrar y apagar",
        "Volar, nadar, correr, saltar, girar y frenar",
        "Llamar, chatear, grabar, publicar, comentar y compartir"
      ],
      "correct": 0,
      "explain": "La guía resume el sistema en esas 6 capacidades integradas."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "¿Qué sensor mide la distancia hasta la superficie del agua?",
      "options": [
        "DS18B20",
        "HC-SR04 (ultrasónico)",
        "HW-736",
        "Transistor BC547"
      ],
      "correct": 1,
      "explain": "El HC-SR04 emite ultrasonido y mide el tiempo de retorno del eco para calcular distancia."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "¿Cuántos sensores ultrasónicos HC-SR04 utiliza la maqueta?",
      "options": [
        "1 unidad",
        "2 unidades (uno para el río y otro para el tanque auxiliar)",
        "5 unidades",
        "Ninguno"
      ],
      "correct": 1,
      "explain": "Uno supervisa el Tanque Principal (río) y el segundo supervisa el Tanque Auxiliar de bombeo."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/sensor-ds18b20.jpg",
      "q": "¿Qué variable mide la sonda impermeable DS18B20?",
      "options": [
        "Nivel del tanque",
        "Turbidez del agua",
        "Temperatura del agua en grados Celsius",
        "Luz solar"
      ],
      "correct": 2,
      "explain": "El DS18B20 es una sonda digital que mide la temperatura del agua en °C."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/sensor-turbidez.jpg",
      "q": "¿Qué evalúa el sensor de turbidez?",
      "options": [
        "La claridad del agua según partículas suspendidas",
        "La altura de la montaña",
        "La carga de la batería 18650",
        "La velocidad del Wi-Fi"
      ],
      "correct": 0,
      "explain": "La turbidez indica pérdida de claridad del agua por partículas suspendidas."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/assets/componentes/ldr.jpg",
      "q": "¿Qué detecta el módulo LDR (HW-072)?",
      "options": [
        "Temperatura del agua",
        "Nivel de luz ambiental (día o noche)",
        "Nivel del río",
        "Voltaje del panel"
      ],
      "correct": 1,
      "explain": "El HW-072 detecta el umbral de luz para automatizar el encendido nocturno de las luces."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/assets/componentes/servomotor_sg90.jpg",
      "q": "¿Qué actuador mueve la compuerta de la maqueta?",
      "options": [
        "Servomotor SG90",
        "Buzzer",
        "Sensor DS18B20",
        "Panel solar"
      ],
      "correct": 0,
      "explain": "El servomotor SG90 abre (90°) y cierra (0°) la compuerta."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/assets/componentes/bomba_agua.jpg",
      "q": "¿Qué hace la bomba de agua cuando el tanque auxiliar se llena?",
      "options": [
        "Se apaga para siempre",
        "Trasvasa el agua del tanque auxiliar hacia el tanque de reserva",
        "Enciende el LED verde",
        "Desconecta el Wi-Fi"
      ],
      "correct": 1,
      "explain": "La bomba evacua el agua del tanque auxiliar hacia el tanque de reserva cuando supera el umbral alto."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Cuántos tanques tiene el circuito hidráulico de la maqueta?",
      "options": [
        "Solo 1",
        "2 tanques",
        "3 tanques (Principal/Río, Auxiliar y Reserva)",
        "6 tanques"
      ],
      "correct": 2,
      "explain": "El agua pasa del Tanque Principal al Auxiliar por la compuerta, y del Auxiliar al de Reserva por la bomba."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/assets/componentes/luces_led.jpg",
      "q": "¿Qué significa cuando el LED verde está encendido?",
      "options": [
        "Estado CRÍTICO",
        "Estado NORMAL",
        "Falla de Wi-Fi",
        "Batería agotada"
      ],
      "correct": 1,
      "explain": "El LED verde indica que el nivel del río está en estado NORMAL."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/assets/componentes/luces_led.jpg",
      "q": "¿Qué color de LED corresponde al estado PRECAUCIÓN?",
      "options": [
        "Verde",
        "Amarillo",
        "Azul",
        "Morado"
      ],
      "correct": 1,
      "explain": "El LED amarillo (GPIO 26) indica estado PRECAUCIÓN."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/assets/componentes/luces_led.jpg",
      "q": "¿Qué color de LED se enciende en ALERTA y CRÍTICO?",
      "options": [
        "Verde",
        "Amarillo",
        "Rojo (acompañado del buzzer)",
        "Blanco"
      ],
      "correct": 2,
      "explain": "El LED rojo (GPIO 27) junto con el buzzer advierten estados ALERTA y CRÍTICO."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/proceso/montaje-esp32-protoboard.jpg",
      "q": "¿Cuál es la función del buzzer en la maqueta?",
      "options": [
        "Medir la temperatura",
        "Emitir una alarma sonora cuando el nivel del río es alto",
        "Cargar la batería",
        "Abrir la compuerta"
      ],
      "correct": 1,
      "explain": "El buzzer en GPIO 14 emite alertas sonoras de 1000 Hz (ALERTA) y 2000 Hz (CRÍTICO)."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/assets/componentes/panel_solar.jpg",
      "q": "¿Qué alimenta el panel solar de 6 V en esta configuración?",
      "options": [
        "Al ESP32 y a la computadora",
        "Al subsistema independiente de 6 luces LED (vía cargador HW-736, batería 18650 y relé)",
        "Solo al buzzer",
        "A la base de datos Firebase"
      ],
      "correct": 1,
      "explain": "El panel solar carga la batería 18650 que alimenta únicamente las 6 luces mediante el relé."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/assets/componentes/luces_led.jpg",
      "q": "¿Cuántas luces LED conforman el alumbrado solar de la maqueta?",
      "options": [
        "2 luces",
        "3 luces",
        "6 luces LED",
        "20 luces"
      ],
      "correct": 2,
      "explain": "El subsistema solar alimenta 6 luces LED controladas por el relé."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/assets/componentes/modulo_rele.jpg",
      "q": "¿Qué función cumple el módulo relé en el circuito?",
      "options": [
        "Medir distancia",
        "Actuar como interruptor controlado eléctricamente para encender o apagar las 6 luces",
        "Guardar el historial",
        "Medir turbidez"
      ],
      "correct": 1,
      "explain": "El relé en GPIO 22 conecta o desconecta las 6 luces solares cuando el ESP32 lo ordena."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/proceso/panel-solar-pruebas.jpg",
      "q": "¿En qué elemento se almacena la energía del panel solar para usarla de noche?",
      "options": [
        "En una batería recargable 18650",
        "En el sensor HC-SR04",
        "En el servomotor",
        "En la página web"
      ],
      "correct": 0,
      "explain": "El módulo HW-736 gestiona la carga de la batería 18650."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿La página web mide directamente el río?",
      "options": [
        "Sí, desde el navegador",
        "No; los sensores miden, el ESP32 procesa, Firebase almacena y la web solo consulta y muestra",
        "Sí, con el micrófono del celular",
        "No, usa fotos satelitales"
      ],
      "correct": 1,
      "explain": "La página web es la ventana digital de consulta sobre Firebase."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿Cuál es la dirección oficial de la página web de JUBONES ALERT?",
      "options": [
        "https://riojubones.com",
        "https://monitoreoriojubones.web.app/",
        "https://esp32jubones.org",
        "https://firebase.com/jubones"
      ],
      "correct": 1,
      "explain": "La plataforma oficial está publicada en https://monitoreoriojubones.web.app/."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿Se puede abrir la página web oficial desde un teléfono celular?",
      "options": [
        "No, solo en computadoras de escritorio",
        "Sí, desde cualquier navegador con conexión a Internet (incluso escaneando el QR)",
        "Solo si está conectado por cable USB",
        "Solo en modo avión"
      ],
      "correct": 1,
      "explain": "El sitio es responsivo y cuenta con código QR para abrirlo directo desde el celular."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Qué tecnología inalámbrica usa el ESP32 para enviar datos a Firebase?",
      "options": [
        "Infrarrojo",
        "Wi-Fi",
        "NFC",
        "Cable telefónico"
      ],
      "correct": 1,
      "explain": "El ESP32 se conecta por Wi-Fi a Internet para publicar en Firebase."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Qué base de datos en la nube utiliza el proyecto?",
      "options": [
        "Excel local",
        "Firebase Realtime Database",
        "Bloc de notas",
        "Pendrive USB"
      ],
      "correct": 1,
      "explain": "Utiliza Firebase Realtime Database (proyecto monitoreoriojubones)."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Qué significa IoT?",
      "options": [
        "Internet de las Cosas (dispositivos físicos que capturan y comparten datos por red)",
        "Impresión de Objetos Técnicos",
        "Información de Oficina Total",
        "Índice de Oscuridad Térmica"
      ],
      "correct": 0,
      "explain": "IoT (Internet of Things) conecta dispositivos físicos con sensores a la red."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "Si el nivel del agua del río SUBE, ¿qué pasa con la distancia que mide el sensor ultrasónico?",
      "options": [
        "La distancia también sube",
        "La distancia disminuye (el agua está más cerca del sensor)",
        "La distancia se queda igual",
        "El sensor se apaga"
      ],
      "correct": 1,
      "explain": "Al subir el agua, se reduce el espacio vacío entre el sensor y la superficie."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/assets/componentes/ldr.jpg",
      "q": "Cuando es de DÍA y hay buena luz, ¿cómo deben estar las 6 luces solares?",
      "options": [
        "Encendidas",
        "Apagadas",
        "Parpadeando en rojo",
        "Girando a 90°"
      ],
      "correct": 1,
      "explain": "El LDR detecta luz (DÍA) y el ESP32 mantiene el relé apagado."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/assets/componentes/ldr.jpg",
      "q": "Cuando anochece y el LDR detecta oscuridad, ¿qué ordena el ESP32?",
      "options": [
        "Abrir la compuerta",
        "Activar el relé para encender las 6 luces solares",
        "Encender la bomba",
        "Borrar Firebase"
      ],
      "correct": 1,
      "explain": "En modo NOCHE, el ESP32 activa el relé en GPIO 22 para encender las 6 luces."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿A qué universidad pertenece el Proyecto Integrador JUBONES ALERT?",
      "options": [
        "Universidad Técnica de Machala",
        "Universidad de Quito",
        "Universidad de Madrid",
        "Escuela Naval"
      ],
      "correct": 0,
      "explain": "Es un Proyecto Integrador de Nivelación de la Universidad Técnica de Machala."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Quién es el docente de Técnicas de Programación que acompaña el proyecto?",
      "options": [
        "Ing. Carlos Vargas",
        "Ing. Richard Sucuy",
        "Mgtr. Elmer Gallardo",
        "Dr. Juan Pérez"
      ],
      "correct": 0,
      "explain": "Ing. Carlos Vargas (Técnicas de Programación), Ing. Richard Sucuy (Lógica Matemática) y Mgtr. Elmer Gallardo (Lenguaje y Comunicación)."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Qué asignatura acompaña el Ing. Richard Sucuy?",
      "options": [
        "Lógica Matemática",
        "Técnicas de Programación",
        "Lenguaje y Comunicación",
        "Química"
      ],
      "correct": 0,
      "explain": "El Ing. Richard Sucuy es el docente responsable de Lógica Matemática."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Qué asignatura acompaña el Mgtr. Elmer Gallardo?",
      "options": [
        "Electrónica",
        "Lenguaje y Comunicación",
        "Física",
        "Cálculo"
      ],
      "correct": 1,
      "explain": "El Mgtr. Elmer Gallardo acompaña el área de Lenguaje y Comunicación."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Quién diseñó el algoritmo en PSeInt según los aportes del equipo?",
      "options": [
        "Keneth Renato García Herrera",
        "Dereck Jahir Vivero Solorzano",
        "María Celeste Díaz Guartatanga",
        "Winston Joel Espinoza Zari"
      ],
      "correct": 0,
      "explain": "Keneth Renato García Herrera diseñó el algoritmo en PSeInt."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Quién estuvo a cargo del diseño del algoritmo C++ para ESP32 (con apoyo de IA) y armado electrónico?",
      "options": [
        "Ayrton Jimmy Rodríguez Bravo",
        "Ashlly Yamilexy Torres Parra",
        "María Celeste Díaz Guartatanga",
        "Dereck Jahir Vivero Solorzano"
      ],
      "correct": 0,
      "explain": "Ayrton Jimmy Rodríguez Bravo realizó el algoritmo C++ para ESP32 y el armado del sistema electrónico."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Quién realizó el diseño del sistema electrónico?",
      "options": [
        "Jean Sebastián Rey Hidalgo",
        "Winston Joel Espinoza Zari",
        "Keneth Renato García Herrera",
        "María Celeste Díaz Guartatanga"
      ],
      "correct": 0,
      "explain": "Jean Sebastián Rey Hidalgo estuvo a cargo del diseño del sistema electrónico."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Quiénes deben conocer el funcionamiento completo del proyecto para la exposición?",
      "options": [
        "Solo el programador",
        "Solo quien armó la maqueta",
        "TODOS los integrantes del equipo",
        "Solo el líder"
      ],
      "correct": 2,
      "explain": "La guía establece claramente que todos los integrantes deben poder explicar el proyecto completo."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Cuál es el correo oficial de contacto del equipo en la web?",
      "options": [
        "info@rio.com",
        "jubonesalert@gmail.com",
        "esp32@hotmail.com",
        "machala@alert.ec"
      ],
      "correct": 1,
      "explain": "En la sección Contacto de index.html figura jubonesalert@gmail.com."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Qué sucede en el Tanque Principal cuando la compuerta SG90 se abre?",
      "options": [
        "El agua sube más rápido",
        "El agua pasa hacia el Tanque Auxiliar y baja el nivel del Tanque Principal",
        "Se prende el panel solar",
        "El agua se congela"
      ],
      "correct": 1,
      "explain": "La compuerta deriva el exceso de agua desde el Tanque Principal hacia el Tanque Auxiliar."
    },
    {
      "diff": "basico",
      "img": "../REPOSITORIO-WEB/assets/componentes/panel_solar.jpg",
      "q": "¿Qué módulo se encarga de gestionar la carga desde el panel solar hacia la batería 18650?",
      "options": [
        "Módulo cargador HW-736",
        "Sensor DS18B20",
        "Servomotor SG90",
        "Buzzer"
      ],
      "correct": 0,
      "explain": "El flujo solar es: Panel 6 V → cargador HW-736 → batería 18650 → relé → 6 LEDs."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "¿Cuál es la altura de referencia y la corrección de distancia configuradas en la maqueta física?",
      "options": [
        "40.0 cm y 0 cm",
        "23.0 cm de referencia y 0.17 cm de corrección",
        "100 cm y 5 cm",
        "10.0 cm y 1.0 cm"
      ],
      "correct": 1,
      "explain": "En la guía integral de la maqueta: altura de referencia = 23.0 cm y corrección = 0.17 cm."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "Si la altura de referencia es 23.0 cm y la distancia corregida medida es 11.0 cm, ¿cuál es el nivel y el estado?",
      "options": [
        "11.0 cm → PRECAUCIÓN",
        "12.0 cm → ALERTA (LED rojo + buzzer 1000 Hz)",
        "12.0 cm → CRÍTICO (2000 Hz)",
        "23.0 cm → NORMAL"
      ],
      "correct": 1,
      "explain": "Nivel = 23.0 − 11.0 = 12.0 cm. Como 10 ≤ 12.0 < 15 cm, es ALERTA con tono de 1000 Hz."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "Si la distancia corregida en la maqueta baja a 7.0 cm (ref. 23.0 cm), ¿en qué estado entra el río?",
      "options": [
        "NORMAL",
        "PRECAUCIÓN",
        "ALERTA",
        "CRÍTICO (nivel 16.0 cm, buzzer 2000 Hz)"
      ],
      "correct": 3,
      "explain": "Nivel = 23.0 − 7.0 = 16.0 cm. Como ≥15 cm, entra en CRÍTICO con LED rojo y buzzer a 2000 Hz."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "Si la distancia corregida es 19.5 cm (ref. 23.0 cm), ¿cuál es el nivel del río y qué LED enciende?",
      "options": [
        "3.5 cm → NORMAL (LED verde)",
        "7.5 cm → PRECAUCIÓN (LED amarillo)",
        "19.5 cm → CRÍTICO (LED rojo)",
        "0 cm → SIN LECTURA"
      ],
      "correct": 0,
      "explain": "Nivel = 23.0 − 19.5 = 3.5 cm (<5 cm), corresponde a NORMAL con LED verde."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "Si el nivel del río es 7.2 cm en la maqueta, ¿qué respuesta local se activa?",
      "options": [
        "LED verde y compuerta cerrada",
        "LED amarillo (PRECAUCIÓN), buzzer apagado y compuerta ABIERTA",
        "LED rojo y buzzer 2000 Hz",
        "Bomba encendida"
      ],
      "correct": 1,
      "explain": "7.2 cm está entre 5 y 10 cm (PRECAUCIÓN, LED amarillo) y supera 5.0 cm (compuerta abierta)."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/assets/componentes/servomotor_sg90.jpg",
      "q": "¿En qué umbrales exactos abre y cierra la compuerta SG90 en la maqueta?",
      "options": [
        "Abre ≥5.0 cm y cierra ≤4.5 cm",
        "Abre ≥15 cm y cierra ≤14 cm",
        "Abre ≥1 cm y cierra en 0 cm",
        "Abre y cierra en 10 cm exactos"
      ],
      "correct": 0,
      "explain": "La compuerta usa histéresis 5.0 / 4.5 cm para evitar aperturas y cierres repetitivos."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/assets/componentes/servomotor_sg90.jpg",
      "q": "¿Qué ángulos exactos usa el servomotor SG90 para CERRADA y ABIERTA?",
      "options": [
        "0° cerrada y 90° abierta",
        "45° cerrada y 180° abierta",
        "90° cerrada y 0° abierta",
        "10° cerrada y 20° abierta"
      ],
      "correct": 0,
      "explain": "En el firmware: SERVO_CERRADO = 0° y SERVO_ABIERTO = 90° (PWM 50 Hz)."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/assets/componentes/bomba_agua.jpg",
      "q": "¿En qué niveles exactos del tanque auxiliar enciende y apaga la bomba en la maqueta?",
      "options": [
        "Enciende ≥17 cm y apaga ≤10 cm",
        "Enciende ≥5 cm y apaga ≤4 cm",
        "Enciende ≥20 cm y apaga ≤19 cm",
        "Enciende en 10 cm y apaga en 17 cm"
      ],
      "correct": 0,
      "explain": "La bomba usa histéresis 17 / 10 cm sobre el nivel del tanque auxiliar."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/assets/componentes/bomba_agua.jpg",
      "q": "¿Cómo se llama la técnica de usar un umbral para activar y otro distinto para desactivar?",
      "options": [
        "Histéresis",
        "Turbidez",
        "OneWire",
        "NTP"
      ],
      "correct": 0,
      "explain": "La histéresis evita conmutaciones repetitivas cuando la señal oscila cerca del umbral."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/proceso/montaje-esp32-protoboard.jpg",
      "q": "¿Qué frecuencias de sonido produce el buzzer en ALERTA y en CRÍTICO?",
      "options": [
        "500 Hz y 800 Hz",
        "1000 Hz en ALERTA y 2000 Hz en CRÍTICO",
        "2000 Hz en ALERTA y 1000 Hz en CRÍTICO",
        "100 Hz en ambos"
      ],
      "correct": 1,
      "explain": "En clasificarNivel(): tone(BUZZER, 1000) para ALERTA y tone(BUZZER, 2000) para CRÍTICO."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/sensor-turbidez.jpg",
      "q": "¿Cómo convierte el código la lectura analógica de GPIO 34 en porcentaje de turbidez?",
      "options": [
        "(analogRead(34) / 4095.0) * 100.0",
        "analogRead(34) * 10",
        "23.0 - analogRead(34)",
        "analogRead(34) / 2"
      ],
      "correct": 0,
      "explain": "El ADC del ESP32 es de 12 bits (0 a 4095), por eso se divide para 4095.0 y se multiplica por 100."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/sensor-turbidez.jpg",
      "q": "¿Cuáles son los rangos de clasificación de turbidez en el código?",
      "options": [
        "<30% LIMPIA, 30–69.9% MODERADA, ≥70% TURBIA",
        "<50% LIMPIA, ≥50% TURBIA",
        "<10% LIMPIA, <20% MODERADA, ≥20% TURBIA",
        "<80% LIMPIA, ≥80% TURBIA"
      ],
      "correct": 0,
      "explain": "El código clasifica <30% como LIMPIA, <70% como MODERADA y ≥70% como TURBIA."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/sensor-turbidez.jpg",
      "q": "Si la lectura de turbidez es 62 %, ¿qué estado envía el ESP32 y qué debes aclarar?",
      "options": [
        "MODERADA, aclarando que es un porcentaje interno y NO son NTU",
        "TURBIA y son 62 NTU",
        "LIMPIA y es agua potable certificada",
        "CRÍTICO y abre la compuerta"
      ],
      "correct": 0,
      "explain": "62 % cae entre 30 % y 69.9 % (MODERADA) y siempre debe aclararse que no son NTU certificadas."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/sensor-ds18b20.jpg",
      "q": "¿En qué pin GPIO está conectado el sensor de temperatura DS18B20?",
      "options": [
        "GPIO 4",
        "GPIO 13",
        "GPIO 22",
        "GPIO 34"
      ],
      "correct": 0,
      "explain": "DS18B20 DATA se conecta a GPIO 4 con resistencia pull-up de 4.7 kΩ a 3.3 V."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/sensor-ds18b20.jpg",
      "q": "¿Qué protocolo digital y qué resistencia utiliza el DS18B20?",
      "options": [
        "OneWire y resistencia pull-up de 4.7 kΩ a 3.3 V",
        "Bluetooth y resistencia de 1 Ω",
        "I2C sin resistencias",
        "USB 2.0"
      ],
      "correct": 0,
      "explain": "Usa OneWire en GPIO 4 con pull-up obligatorio de 4.7 kΩ a 3.3 V."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "¿Qué pines GPIO corresponden al HC-SR04 del río (principal)?",
      "options": [
        "TRIG GPIO 5 y ECHO GPIO 18",
        "TRIG GPIO 19 y ECHO GPIO 21",
        "GPIO 25 y GPIO 26",
        "GPIO 34 y GPIO 35"
      ],
      "correct": 0,
      "explain": "El ultrasónico principal del río usa GPIO 5 (TRIG) y GPIO 18 (ECHO)."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "¿Qué pines GPIO corresponden al HC-SR04 del tanque auxiliar?",
      "options": [
        "TRIG GPIO 5 y ECHO GPIO 18",
        "TRIG GPIO 19 y ECHO GPIO 21",
        "GPIO 13 y GPIO 14",
        "GPIO 22 y GPIO 23"
      ],
      "correct": 1,
      "explain": "El segundo ultrasónico (tanque auxiliar) usa GPIO 19 (TRIG) y GPIO 21 (ECHO)."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/assets/componentes/servomotor_sg90.jpg",
      "q": "¿A qué pin GPIO está conectada la señal del servomotor SG90?",
      "options": [
        "GPIO 4",
        "GPIO 13",
        "GPIO 22",
        "GPIO 35"
      ],
      "correct": 1,
      "explain": "El pin de señal PWM del servo SG90 es GPIO 13."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/proceso/montaje-esp32-protoboard.jpg",
      "q": "¿A qué pin GPIO está conectado el buzzer?",
      "options": [
        "GPIO 14",
        "GPIO 5",
        "GPIO 34",
        "GPIO 21"
      ],
      "correct": 0,
      "explain": "El buzzer se conecta a GPIO 14."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/assets/componentes/modulo_rele.jpg",
      "q": "¿A qué pin GPIO se conecta el control del relé de luces solares?",
      "options": [
        "GPIO 22",
        "GPIO 23",
        "GPIO 4",
        "GPIO 18"
      ],
      "correct": 0,
      "explain": "El relé de iluminación se controla desde GPIO 22."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/assets/componentes/bomba_agua.jpg",
      "q": "¿A qué pin GPIO está conectada la etapa de control de la bomba (BC547)?",
      "options": [
        "GPIO 22",
        "GPIO 23",
        "GPIO 13",
        "GPIO 35"
      ],
      "correct": 1,
      "explain": "GPIO 23 envía la señal de control hacia el transistor BC547 de la bomba."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/assets/componentes/luces_led.jpg",
      "q": "¿Qué pines GPIO controlan los LEDs verde, amarillo y rojo respectivamente?",
      "options": [
        "25, 26 y 27",
        "1, 2 y 3",
        "18, 19 y 21",
        "34, 35 y 36"
      ],
      "correct": 0,
      "explain": "GPIO 25 = verde, GPIO 26 = amarillo, GPIO 27 = rojo."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/assets/componentes/luces_led.jpg",
      "q": "¿Qué valor de resistencia serie se recomienda por cada LED del semáforo?",
      "options": [
        "220–330 Ω",
        "1 MΩ",
        "0 Ω (directo sin resistencia)",
        "100 kΩ"
      ],
      "correct": 0,
      "explain": "Cada LED lleva resistencia serie de 220–330 Ω para limitar corriente."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/sensor-turbidez.jpg",
      "q": "¿En qué pin analógico del ESP32 entra la señal del sensor de turbidez?",
      "options": [
        "GPIO 34",
        "GPIO 4",
        "GPIO 14",
        "GPIO 22"
      ],
      "correct": 0,
      "explain": "Turbidez OUT/AO entra en GPIO 34 (máximo 3.3 V)."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/assets/componentes/ldr.jpg",
      "q": "¿En qué pin digital del ESP32 entra la salida DO del módulo LDR HW-072?",
      "options": [
        "GPIO 35",
        "GPIO 23",
        "GPIO 13",
        "GPIO 5"
      ],
      "correct": 0,
      "explain": "HW-072 DO se conecta al pin de entrada GPIO 35."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/assets/componentes/ldr.jpg",
      "q": "¿Qué nivel lógico lee GPIO 35 cuando es de NOCHE?",
      "options": [
        "HIGH (enciende luces)",
        "LOW (apaga luces)",
        "−127",
        "4095"
      ],
      "correct": 0,
      "explain": "En controlarLuces(): if (estadoLDR == HIGH) → NOCHE: LUCES ENCENDIDAS."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "¿Cuál es la fórmula física que usa medirDistancia() con el tiempo del eco?",
      "options": [
        "tiempo * 0.0343 / 2",
        "tiempo * 23",
        "tiempo + 0.17",
        "tiempo / 4095"
      ],
      "correct": 0,
      "explain": "La velocidad del sonido es ~0.0343 cm/µs y se divide para 2 por ida y vuelta."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "¿Cuánto dura el pulso HIGH en el pin TRIG para disparar el HC-SR04?",
      "options": [
        "10 microsegundos (µs)",
        "10 segundos",
        "5 minutos",
        "1 hora"
      ],
      "correct": 0,
      "explain": "digitalWrite(trigPin, HIGH); delayMicroseconds(10); digitalWrite(trigPin, LOW);"
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Qué zona horaria configura el ESP32 al sincronizar con NTP?",
      "options": [
        "UTC−5 (Ecuador)",
        "UTC+9",
        "UTC+0",
        "No usa hora"
      ],
      "correct": 0,
      "explain": "configTime(-5 * 3600, 0, 'pool.ntp.org') sincroniza con UTC−5."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿Cuál es el nombre exacto del proyecto en Firebase Realtime Database?",
      "options": [
        "monitoreoriojubones",
        "jubones_test",
        "esp32_agua",
        "rio_machala"
      ],
      "correct": 0,
      "explain": "El proyecto en Firebase se llama monitoreoriojubones."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿En qué nodo de Firebase se guardan los valores ACTUALES?",
      "options": [
        "/rio_jubones",
        "/rio_jubones/historial",
        "/sensores/actual",
        "/esp32/temp"
      ],
      "correct": 0,
      "explain": "El nodo principal /rio_jubones contiene la última medición vigente."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿En qué nodo de Firebase se agregan los registros del HISTORIAL?",
      "options": [
        "/rio_jubones/historial",
        "/rio_jubones/hoy",
        "/historial_web",
        "/grafica"
      ],
      "correct": 0,
      "explain": "Los registros sucesivos se insertan en /rio_jubones/historial."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Qué métodos HTTP usa el ESP32 para actualizar el dato actual y guardar en el historial?",
      "options": [
        "PATCH para /rio_jubones.json y POST para /rio_jubones/historial.json",
        "DELETE para ambos",
        "GET para escribir",
        "FTP"
      ],
      "correct": 0,
      "explain": "PATCH actualiza el nodo actual sin borrar /historial; POST crea una entrada nueva en /historial."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿Qué función del SDK de Firebase JS escucha cambios en vivo en script.js?",
      "options": [
        "onValue()",
        "alert()",
        "console.log()",
        "setTimeout()"
      ],
      "correct": 0,
      "explain": "onValue(ref(database, 'rio_jubones'), ...) actualiza la web automáticamente ante cada cambio."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿Qué librería dibuja la gráfica histórica del nivel del agua en la web oficial?",
      "options": [
        "Chart.js (últimas 12 mediciones válidas)",
        "Photoshop",
        "Excel",
        "AutoCAD"
      ],
      "correct": 0,
      "explain": "script.js usa Chart.js sobre el canvas graficaHistorial con .slice(-12)."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Cada cuánto tiempo repite el ciclo principal loop() en el firmware?",
      "options": [
        "Cada 2 segundos (delay(2000))",
        "Cada 2 horas",
        "Una vez al mes",
        "Cada 10 minutos"
      ],
      "correct": 0,
      "explain": "Al final de loop() el ESP32 espera delay(2000) antes del siguiente ciclo."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿Qué campo booleano envía el ESP32 para indicar si las 6 luces solares están encendidas?",
      "options": [
        "luces_encendidas (true/false)",
        "panel_voltaje",
        "sol_activo",
        "rele_hz"
      ],
      "correct": 0,
      "explain": "Envía estado_iluminacion ('DIA'/'NOCHE') y luces_encendidas (true/false)."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/assets/componentes/transistor_bc547_resistencias.jpg",
      "q": "¿Qué componente electrónico se usa como etapa de potencia para accionar la bomba desde GPIO 23?",
      "options": [
        "Transistor BC547",
        "Sensor DS18B20",
        "Panel solar",
        "Fotoresistencia LDR"
      ],
      "correct": 0,
      "explain": "El transistor BC547 y sus resistencias permiten accionar la bomba sin sobrecargar el pin del ESP32."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Cuál es la duración sugerida para explicar la página web durante una exposición de 20 minutos?",
      "options": [
        "3 minutos",
        "18 minutos",
        "10 segundos",
        "30 minutos"
      ],
      "correct": 0,
      "explain": "La guía de estudio de la plataforma web sugiere 3 minutos bien estructurados."
    },
    {
      "diff": "intermedio",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Qué librería de C++ se usa para construir el documento JSON en el ESP32?",
      "options": [
        "ArduinoJson",
        "jQuery",
        "Bootstrap",
        "Pandas"
      ],
      "correct": 0,
      "explain": "El firmware incluye #include <ArduinoJson.h> y usa StaticJsonDocument para serializar el JSON."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/panel_solar.jpg",
      "q": "El jurado pregunta: '¿El panel solar alimenta al ESP32?' ¿Cuál es la respuesta exacta?",
      "options": [
        "Sí, alimenta todo el sistema",
        "No en esta configuración: el circuito solar alimenta solo las 6 luces LED; el ESP32 tiene alimentación independiente de 5 V",
        "Solo cuando el río está en CRÍTICO",
        "Sí, pero solo por la noche"
      ],
      "correct": 1,
      "explain": "Es una de las aclaraciones más importantes de toda la guía: el circuito solar es independiente para la iluminación."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "¿Por qué el HC-SR04 realiza 5 intentos (mínimo 3 válidos) y aplica un doble filtro de mediana?",
      "options": [
        "Para gastar más batería",
        "Para eliminar lecturas aisladas anómalas (ruido o rebotes) y estabilizar la medición",
        "Para subir el voltaje a 5 V",
        "Para que Firebase borre el historial"
      ],
      "correct": 1,
      "explain": "La mediana ignora picos atípicos que distorsionarían un promedio simple."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "Si el HC-SR04 obtiene 5 lecturas [10.1, 10.2, 10.0, 29.8, 10.1] cm, ¿qué valor elige la mediana?",
      "options": [
        "14.04 cm (promedio distorsionado)",
        "10.1 cm (descarta el pico anómalo de 29.8 cm)",
        "29.8 cm",
        "0 cm"
      ],
      "correct": 1,
      "explain": "Ordenadas: [10.0, 10.1, 10.1, 10.2, 29.8]. El valor central es 10.1 cm, ignorando completamente el ruido."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/sensor-ds18b20.jpg",
      "q": "Si durante la demostración en vivo aparece −127 °C en temperatura, ¿qué significa?",
      "options": [
        "Que el agua está congelada",
        "Que el sensor DS18B20 no está siendo detectado (falla de conexión o pull-up 4.7 kΩ)",
        "Que la turbidez es 100 %",
        "Que Firebase está en grados Kelvin"
      ],
      "correct": 1,
      "explain": "−127 °C es el código estándar de error de DallasTemperature cuando no detecta la sonda en GPIO 4."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "¿Qué precaución eléctrica es obligatoria en GPIO 18 y GPIO 21 (ECHO de ambos HC-SR04)?",
      "options": [
        "Adaptar el nivel de 5 V a 3.3 V para no dañar el ESP32",
        "Conectarlos al panel solar de 6 V",
        "Quitarles GND",
        "Unirlos al buzzer"
      ],
      "correct": 0,
      "explain": "Los HC-SR04 entregan 5 V en ECHO, mientras los pines del ESP32 toleran máximo 3.3 V."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/sensor-turbidez.jpg",
      "q": "¿Cuál es el voltaje máximo permitido en el pin analógico GPIO 34?",
      "options": [
        "3.3 V",
        "12 V",
        "24 V",
        "110 V"
      ],
      "correct": 0,
      "explain": "GPIO 34 es una entrada analógica del ESP32 con máximo absoluto de 3.3 V."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/ldr.jpg",
      "q": "¿Por qué GPIO 34 y GPIO 35 no pueden usarse para controlar LEDs o relés?",
      "options": [
        "Porque en el ESP32 son pines estrictamente de solo entrada (input-only)",
        "Porque están rotos de fábrica",
        "Porque solo sirven para Wi-Fi",
        "Porque trabajan a 12 V"
      ],
      "correct": 0,
      "explain": "En el ESP32, los pines 34–39 son exclusivamente de entrada."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/bomba_agua.jpg",
      "q": "El tanque auxiliar está en 14 cm (banda entre 10 y 17 cm). Si venía bajando desde 18 cm, ¿cómo está la bomba?",
      "options": [
        "APAGADA",
        "ENCENDIDA (sigue vaciando hacia la reserva hasta llegar a ≤10 cm)",
        "En error −127",
        "Se invierte"
      ],
      "correct": 1,
      "explain": "Por histéresis (17/10 cm), al encender en ≥17 cm permanece encendida hasta bajar a ≤10 cm."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/bomba_agua.jpg",
      "q": "El tanque auxiliar está en 14 cm, pero venía subiendo desde 6 cm. ¿Cómo está la bomba?",
      "options": [
        "ENCENDIDA",
        "APAGADA (no encenderá hasta llegar a ≥17 cm)",
        "Parpadeando",
        "Abriendo la compuerta"
      ],
      "correct": 1,
      "explain": "En la banda muerta (10–17 cm) el sistema conserva su estado previo (APAGADA)."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/servomotor_sg90.jpg",
      "q": "El río está en 4.7 cm. Si venía bajando desde 6.0 cm, ¿cómo está la compuerta SG90 en la maqueta?",
      "options": [
        "CERRADA",
        "ABIERTA (no cierra hasta bajar a ≤4.5 cm por histéresis)",
        "Gira a 180°",
        "Enciende el buzzer"
      ],
      "correct": 1,
      "explain": "La compuerta abre en ≥5.0 cm y mantiene su estado abierto hasta bajar a ≤4.5 cm."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/servomotor_sg90.jpg",
      "q": "¿Qué acción de seguridad toma el código si falla la lectura del HC-SR04 principal del río?",
      "options": [
        "Abre la compuerta al máximo",
        "Apaga alertas, cierra la compuerta (0°) y omite el envío a Firebase",
        "Enciende la bomba",
        "Envía −1 al historial"
      ],
      "correct": 1,
      "explain": "El firmware aplica cierre seguro (compuerta cerrada, alertas apagadas) y no sube lecturas corruptas."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/bomba_agua.jpg",
      "q": "¿Qué hace el programa si el HC-SR04 del tanque auxiliar devuelve una lectura inválida?",
      "options": [
        "Deja la bomba encendida",
        "Apaga la bomba por seguridad (GPIO 23 LOW) y omite el envío a Firebase",
        "Reinicia el panel solar",
        "Sube el buzzer a 2000 Hz"
      ],
      "correct": 1,
      "explain": "En controlarBomba(), lectura inválida apaga la salida para evitar que la bomba trabaje en seco."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "Si Firebase responde HTTP 401 o 403 al intentar enviar datos, ¿qué hace el ESP32?",
      "options": [
        "Se bloquea hasta desconectar la corriente",
        "Descarta el idToken vencido (idToken = '') para reautenticarse automáticamente en el siguiente ciclo",
        "Borra /rio_jubones",
        "Apaga los LEDs"
      ],
      "correct": 1,
      "explain": "Así el ESP32 renueva automáticamente su sesión sin intervención humana."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "Si se pierde la conexión Wi-Fi, ¿deja de funcionar la automatización local de la maqueta?",
      "options": [
        "Sí, todo se paraliza",
        "No; los sensores y actuadores locales siguen funcionando, solo se detiene el envío a Firebase y la web",
        "Sí, la compuerta se rompe",
        "Se apagan las 6 luces solares"
      ],
      "correct": 1,
      "explain": "El ESP32 ejecuta las decisiones localmente; el Wi-Fi solo afecta la publicación remota."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "Si la página web no actualiza datos durante la exposición, ¿cuál es el orden correcto de diagnóstico?",
      "options": [
        "Alimentación ESP32 → Wi-Fi → Autenticación Firebase → Nodo /rio_jubones → Lectura en la web",
        "Cambiar el color CSS → Reiniciar celular → Quitar panel solar",
        "Borrar el código → Reinstalar Windows",
        "Apagar el buzzer → Mover el servo a mano"
      ],
      "correct": 0,
      "explain": "Siempre diagnosticar desde el origen físico hasta la visualización web."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "Un docente pregunta: '¿Entonces su proyecto predice inundaciones en el río Jubones?' ¿Qué respondes?",
      "options": [
        "Sí, con 100 % de exactitud",
        "No; es un prototipo académico de monitoreo y automatización con umbrales de demostración, no un sistema oficial de predicción",
        "Sí, reemplaza a las autoridades",
        "Solo los lunes"
      ],
      "correct": 1,
      "explain": "Comunicar con responsabilidad el alcance académico evita críticas del jurado."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/sensor-turbidez.jpg",
      "q": "¿Qué se necesita para expresar la turbidez en unidades NTU confiables?",
      "options": [
        "Cambiar la palabra '%' por 'NTU' en HTML",
        "Un sensor adecuado y calibración contra patrones certificados de referencia",
        "Poner más LEDs",
        "Aumentar el delay a 10 segundos"
      ],
      "correct": 1,
      "explain": "Las NTU certificadas requieren calibración metrológica real, no solo cambiar la etiqueta."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/proceso/panel-solar-pruebas.jpg",
      "q": "De noche, si la batería 18650 se queda en 0 %, ¿qué ocurre con el ESP32 y con las 6 luces?",
      "options": [
        "Se apaga todo incluido el ESP32",
        "Se apagan las 6 luces solares, pero el ESP32 sigue funcionando porque tiene su fuente de 5 V independiente",
        "Las luces se prenden más fuerte",
        "El ESP32 carga la batería"
      ],
      "correct": 1,
      "explain": "Ambos circuitos tienen alimentaciones independientes separadas por el relé."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/servomotor_sg90.jpg",
      "q": "¿Por qué el servomotor SG90 puede causar reinicios del ESP32 si la fuente es insuficiente?",
      "options": [
        "Por picos de corriente al arrancar el motor que producen caídas de tensión (brownout)",
        "Porque el servo usa Wi-Fi",
        "Porque el servo emite ultrasonido",
        "Porque gira en sentido contrario"
      ],
      "correct": 0,
      "explain": "El servo necesita alimentación de 5 V estable; GPIO 13 solo entrega la señal de control."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/modulo_rele.jpg",
      "q": "¿Por qué es mejor usar un relé para las 6 luces solares en lugar de conectarlas directo al ESP32?",
      "options": [
        "Porque el relé aísla eléctricamente la carga solar (batería 18650) de la lógica de 3.3 V del ESP32",
        "Porque el relé mide temperatura",
        "Porque el relé guarda historial en Firebase",
        "Porque reduce la altura de referencia"
      ],
      "correct": 0,
      "explain": "El relé actúa como interruptor aislado controlado por baja señal desde GPIO 22."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿Por qué NO debes decir 'datos en tiempo real' si la hora de última actualización está detenida?",
      "options": [
        "Porque una página abierta no garantiza que el ESP32 esté enviando; hay que confirmar una lectura nueva",
        "Porque la web nunca funciona",
        "Porque Firebase tarda 1 día",
        "Porque el navegador no muestra horas"
      ],
      "correct": 0,
      "explain": "La guía de exposición exige comprobar una actualización nueva antes de hablar de datos en vivo."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "Si usas una captura de pantalla de respaldo porque falló el Wi-Fi del aula, ¿cómo debes presentarla?",
      "options": [
        "Fingir que está en vivo",
        "Identificarla con honestidad como captura de respaldo y no como dato en vivo",
        "Cerrar la presentación",
        "Decir que Firebase está caído a nivel mundial"
      ],
      "correct": 1,
      "explain": "Transparencia total: mostrarla explícitamente como respaldo visual."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Para qué sirve el endpoint identitytoolkit.googleapis.com en el firmware del ESP32?",
      "options": [
        "Para autenticarse con correo/contraseña y obtener el idToken de Firebase",
        "Para medir la temperatura",
        "Para descargar Chart.js",
        "Para girar el servo"
      ],
      "correct": 0,
      "explain": "autenticarFirebase() hace POST a Identity Toolkit y extrae idToken para firmar las peticiones a RTDB."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Por qué el firmware hace PATCH en /rio_jubones.json en lugar de PUT?",
      "options": [
        "Porque PATCH actualiza los campos del estado actual sin borrar el subnodo /rio_jubones/historial",
        "Porque PUT no existe",
        "Porque PATCH es solo para imágenes",
        "Porque PUT apaga el Wi-Fi"
      ],
      "correct": 0,
      "explain": "Si hicieras PUT en /rio_jubones.json, sobrescribirías y borrarías todo el nodo historial interno."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿Qué hace la función mostrarValor() en script.js si recibe null, undefined o NaN desde Firebase?",
      "options": [
        "Muestra '--' para evitar errores visuales en la interfaz",
        "Bloquea el navegador",
        "Muestra 9999",
        "Enciende el buzzer"
      ],
      "correct": 0,
      "explain": "Valida Number.isFinite(numero) y muestra '--' cuando no hay un dato numérico válido."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "¿Qué significa que pulseIn(echoPin, HIGH, 30000) devuelva 0?",
      "options": [
        "Que el agua está a 0 cm",
        "Que venció el tiempo de espera (30 ms) sin recibir eco; el código devuelve −1 (lectura inválida)",
        "Que la batería está llena",
        "Que es de noche"
      ],
      "correct": 1,
      "explain": "Timeout de 30 000 µs sin eco indica ausencia de retorno válido."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/sensor-ds18b20.jpg",
      "q": "¿Qué sucede si olvidas la resistencia pull-up de 4.7 kΩ en el bus OneWire del DS18B20?",
      "options": [
        "El bus no mantiene nivel HIGH en reposo y las lecturas fallan (típicamente −127 °C)",
        "El sensor mide turbidez",
        "El panel solar entrega 12 V",
        "Nada, funciona igual a 100 metros"
      ],
      "correct": 0,
      "explain": "OneWire es open-drain y requiere la resistencia pull-up para operar correctamente."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Qué pasos clave exige el 'trabajo futuro' antes de instalar un sistema similar en un río real?",
      "options": [
        "Calibrar sensores, contrastar con instrumentos de referencia, proteger electrónica, asegurar conectividad y validar umbrales",
        "Solo pintarlo de azul",
        "Quitar la batería y poner más cables",
        "Cambiar el nombre de la web"
      ],
      "correct": 0,
      "explain": "Esos son los requisitos técnicos para pasar de prototipo académico a despliegue real."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Qué ocurre en loop() si el sensor del río es válido pero el del tanque auxiliar es inválido?",
      "options": [
        "Envía ambos a Firebase igualmente",
        "Se omite el envío a Firebase porque exige ambas mediciones ultrasónicas dentro de rango válido",
        "Abre la compuerta a 180°",
        "Desconecta el NTP"
      ],
      "correct": 1,
      "explain": "La condición antes de enviarDatosFirebase() verifica tanto distancia como distanciaTanqueBomba."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿Cómo protege la seguridad de Firebase Realtime Database si el apiKey está en el JavaScript público?",
      "options": [
        "El apiKey solo identifica el proyecto; la seguridad real está en las Reglas de Realtime Database y la autenticación del ESP32",
        "No hay ninguna seguridad posible",
        "Ocultando el HTML",
        "Usando solo Wi-Fi sin contraseña"
      ],
      "correct": 0,
      "explain": "LEEME.txt aclara que la configuración web identifica el proyecto y la seguridad recae en las reglas y autenticación."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/sensor-hc-sr04.jpg",
      "q": "¿Por qué la corrección de 0.17 cm se aplica en el cálculo del nivel de la maqueta?",
      "options": [
        "Para compensar un pequeño desfase físico de calibración del montaje del sensor",
        "Para multiplicar por 17 la altura",
        "Porque el sonido viaja a 0.17 m/s",
        "Para apagar el LED verde"
      ],
      "correct": 0,
      "explain": "Compensa el error sistemático medido en el prototipo físico (Nivel = 23.0 − distancia_corregida)."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/luces_led.jpg",
      "q": "¿Por qué cada LED del semáforo lleva su propia resistencia de 220–330 Ω?",
      "options": [
        "Para limitar la corriente y evitar quemar el LED o dañar el pin del ESP32",
        "Para subir el voltaje a 6 V",
        "Para cambiar el color del LED",
        "Para almacenar energía solar"
      ],
      "correct": 0,
      "explain": "Un LED sin resistencia limitadora puede absorber corriente excesiva."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿Qué hace script.js con el campo fecha_hora al dibujar las etiquetas del eje X de la gráfica?",
      "options": [
        "Separa fecha y hora por espacio y muestra solo la hora para que las etiquetas no se amontonen",
        "Borra todas las horas",
        "Convierte la fecha a números romanos",
        "Muestra el año únicamente"
      ],
      "correct": 0,
      "explain": "const partes = String(item.fecha_hora).split(' '); return partes.length > 1 ? partes[1] : partes[0];"
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Qué pasa si el ESP32 arranca sin conexión Wi-Fi disponible?",
      "options": [
        "Imprime 'Sistema funcionando sin Internet' y continúa ejecutando medición y control local en loop()",
        "Se quema el procesador",
        "Borra el firmware",
        "No enciende el DS18B20"
      ],
      "correct": 0,
      "explain": "setup() contempla el modo sin Internet y mantiene activo el control local."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "En la cadena de 3 tanques, ¿qué ocurre justo después de que el Tanque Principal baja de 5.0 cm a 4.4 cm?",
      "options": [
        "La compuerta SG90 cierra a 0° (≤4.5 cm) y deja de pasar agua al Tanque Auxiliar",
        "La bomba se enciende al máximo",
        "El LED rojo se enciende",
        "El Tanque de Reserva se vacía"
      ],
      "correct": 0,
      "explain": "Al caer por debajo de 4.5 cm se cumple el umbral inferior de histéresis de la compuerta."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/bomba_agua.jpg",
      "q": "En la cadena de 3 tanques, si el Tanque Auxiliar sube a 17.5 cm y la bomba empieza a vaciarlo hacia Reserva, ¿cuándo se detiene la bomba?",
      "options": [
        "Apenas baja a 16.9 cm",
        "Cuando el Tanque Auxiliar baja hasta ≤10.0 cm",
        "Nunca se detiene",
        "Cuando el río llega a 5 cm"
      ],
      "correct": 1,
      "explain": "Por histéresis (17/10 cm), la bomba vacía hasta alcanzar ≤10.0 cm."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/proceso/prueba-circuito-iluminado.jpg",
      "q": "¿Por qué la guía advierte no mencionar botones o gráficas que no aparezcan en la web publicada?",
      "options": [
        "Para mantener coherencia total entre lo que se dice y lo que el jurado ve en pantalla",
        "Porque no se debe abrir la web",
        "Porque la web no tiene gráfica",
        "Porque solo existe en papel"
      ],
      "correct": 0,
      "explain": "Durante la exposición siempre se deben señalar únicamente los elementos reales visibles."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/esp32.jpg",
      "q": "¿Qué diferencia de rol cumple el algoritmo en PSeInt/Java frente al firmware C++ del ESP32?",
      "options": [
        "PSeInt y Java modelan y validan la lógica del monitoreo; C++ ejecuta esa lógica sobre el hardware real, actuadores y Firebase",
        "PSeInt corre directamente dentro del HC-SR04",
        "Java alimenta el panel solar",
        "Son exactamente el mismo archivo"
      ],
      "correct": 0,
      "explain": "El proyecto integra las asignaturas: lógica algorítmica (PSeInt/Java) + implementación electrónica IoT (ESP32 C++ y web)."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/assets/componentes/ldr.jpg",
      "q": "Si el sensor HW-072 está mal calibrado en su potenciómetro de sensibilidad, ¿qué problema verías?",
      "options": [
        "Podría marcar NOCHE a plena luz del día (o DÍA en oscuridad), activando el relé a destiempo",
        "El agua cambiaría de temperatura",
        "El HC-SR04 mediría en metros",
        "Firebase cambiaría de URL"
      ],
      "correct": 0,
      "explain": "El comparador del HW-072 define el umbral en el que su salida digital DO cambia entre LOW y HIGH."
    },
    {
      "diff": "experto",
      "img": "../REPOSITORIO-WEB/fotos/maqueta-final-jubones-alert.jpg",
      "q": "¿Cuál es la frase de cierre más sólida para presentar JUBONES ALERT como producto académico?",
      "options": [
        "Integra medición, procesamiento, automatización, energía solar y visualización remota como propuesta modular con potencial de adaptación tras calibración",
        "Es un sistema oficial certificado que impide cualquier inundación",
        "Es solo una maqueta decorativa sin electrónica",
        "Reemplaza laboratorios certificados de agua"
      ],
      "correct": 0,
      "explain": "Resume las fortalezas técnicas reales sin exagerar ni sobreprometer."
    }
  ]
};
