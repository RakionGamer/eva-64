// backend/routes/ai.js
// Motor de Inteligencia Artificial Pedagógica para EVA 64
// Integra Google Gemini API con Fallback Experto Local de Arquitectura x86-64

import express from 'express';

const router = express.Router();

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

async function callGemini(prompt, expectJson = false) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: expectJson ? 0.75 : 0.45,
      maxOutputTokens: expectJson ? 900 : 350,
      ...(expectJson ? { responseMimeType: 'application/json' } : {})
    }
  };

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API HTTP ${response.status}: ${errText}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Respuesta vacía desde Gemini API');
  }
  return text.trim();
}

// Motor Experto Local (Fallback determinista/contextual cuando no hay API Key o conexión)
function buildLocalTutorReply(question, context = {}) {
  const q = (question || '').toLowerCase();
  const stepCode = context.stepCode || '';

  if (q.includes('pin 1') || q.includes('triángulo') || q.includes('triangulo') || q.includes('cpu') || q.includes('ryzen')) {
    return 'El microprocesador AMD Ryzen (AM4) utiliza arquitectura x86-64 con 1331 pines PGA. El triángulo dorado (Pin 1) indica la única orientación válida para que las líneas de alimentación y buses de datos de 64 bits coincidan con el zócalo sin doblar pines.';
  }
  if (q.includes('zif') || q.includes('palanca')) {
    return 'El mecanismo ZIF (Zero Insertion Force) libera la tensión de los contactos internos del socket al levantar la palanca a 90°. Esto permite que la CPU asiente por su propio peso sin aplicar fuerza mecánica.';
  }
  if (q.includes('dual channel') || q.includes('ram') || q.includes('ddr4') || q.includes('a2') || q.includes('b2')) {
    return 'Cada módulo DDR4 maneja un bus de datos de 64 bits. Al instalar módulos pareados en los canales A2 y B2, el controlador de memoria activa el modo Dual Channel, duplicando el ancho de banda a 128 bits y optimizando la integridad de señal.';
  }
  if (q.includes('pasta') || q.includes('térmica') || q.includes('termica') || q.includes('disipador') || q.includes('cooler')) {
    return 'La pasta térmica rellena las micro-imperfecciones entre el difusor térmico (IHS) y el bloque del disipador, eliminando bolsas de aire aislantes. El conector PWM de 4 pines en CPU_FAN1 permite regular dinámicamente las RPM según la temperatura.';
  }
  if (q.includes('m.2') || q.includes('nvme') || q.includes('ssd')) {
    return 'La ranura M.2 NVMe conecta el almacenamiento directamente a 4 líneas PCIe de la CPU, evitando el cuello de botella del antiguo bus SATA y ofreciendo latencias mínimas para sistemas operativos de 64 bits.';
  }
  if (q.includes('gpu') || q.includes('gráfica') || q.includes('grafica') || q.includes('pcie')) {
    return 'La primera ranura PCIe 4.0 x16 cuenta con blindaje Steel Armor y conexión directa al procesador. Ofrece 16 carriles de alta velocidad y soporte de direccionamiento de memoria de 64 bits.';
  }
  if (q.includes('eps') || q.includes('vrm') || q.includes('24') || q.includes('atx') || q.includes('fuente') || q.includes('psu')) {
    return 'El conector ATX de 24 pines alimenta la placa base y envía la señal PWR_OK, mientras que el conector auxiliar EPS 12V de 8 pines nutre directamente a las fases VRM de la CPU. Sin el EPS de 8 pines, los ventiladores giran pero el equipo no completa el POST.';
  }
  if (q.includes('cmos') || q.includes('bios') || q.includes('uefi') || q.includes('jumper') || q.includes('beep')) {
    return 'Los códigos sonoros (Beep Codes) durante el POST indican fallas tempranas antes de inicializar el video. Si la configuración UEFI queda corrupta tras un overclock, puentear el jumper CLRTC descarga la memoria CMOS y restaura los valores seguros de fábrica.';
  }

  if (stepCode) {
    return `En este paso (${context.componentName || stepCode}), recuerda validar la orientación física y las precondiciones mecánicas antes de insertar la pieza. En arquitecturas de 64 bits, cada bus y riel de voltaje (+12V/+5V/+3.3V) requiere contacto firme para superar el auto-diagnóstico POST.`;
  }

  return 'Soy EVA-IA, tu tutor de arquitecturas de 64 bits. Puedes preguntarme sobre el rol de cualquier componente (CPU AM4, Dual Channel DDR4, PCIe x16, NVMe, VRM/EPS 8-Pin) o sobre cómo interpretar códigos Beep y fallas de hardware.';
}

const LOCAL_AI_SCENARIOS = [
  {
    code: 'AI_SCEN_STATIC_LOCK',
    title: 'Desafío IA: Bloqueo Eléctrico y Falla de Memoria Post-Tormenta',
    symptom: 'Tras una fluctuación eléctrica, el equipo enciende ventiladores brevemente pero emite 1 pitido largo y 2 cortos sin dar video. Además, el voltaje en placa luce inestable.',
    beepPattern: '1_LONG_2_SHORT',
    beepDescription: '1 Pitido Largo, 2 Cortos (Error crítico de inicialización RAM DDR4)',
    requiredSequence: ['TURN_OFF_PSU', 'REMOVE_RAM', 'APPLY_CLEANER', 'RESEAT_RAM', 'TURN_ON_PSU', 'PRESS_POWER'],
    explanation: 'La descarga electrostática corrompió la lectura del bus de 64 bits en los contactos del módulo DIMM. Aislar la fuente, limpiar los contactos dorados y reasentar la RAM restauró el POST.'
  },
  {
    code: 'AI_SCEN_UEFI_DEADLOCK',
    title: 'Desafío IA: Deadlock de Firmware UEFI tras Perfil XMP Inválido',
    symptom: 'El estudiante activó un perfil de frecuencia extremo en la memoria de 64 bits. Ahora el PC intenta arrancar cada 3 segundos en bucle infinito con pitidos cortos repetitivos.',
    beepPattern: 'CONTINUOUS_SHORT',
    beepDescription: 'Pitidos cortos continuos (Falla de sincronización de reloj CMOS/UEFI)',
    requiredSequence: ['TURN_OFF_PSU', 'SET_JUMPER_CLEAR', 'WAIT_CMOS_DISCHARGE', 'SET_JUMPER_NORMAL', 'TURN_ON_PSU', 'PRESS_POWER'],
    explanation: 'Los parámetros de latencia excedieron la tolerancia del controlador de memoria integrado (IMC) de la CPU. Limpiar el CMOS con el jumper CLRTC devolvió los relojes a su estado base.'
  },
  {
    code: 'AI_SCEN_THERMAL_VRM',
    title: 'Desafío IA: Corte Térmico Preventivo Bajo Carga de 64 Bits',
    symptom: 'El computador logra mostrar el logotipo del sistema operativo de 64 bits, pero se apaga abruptamente a los 25 segundos sin emitir pitidos previos.',
    beepPattern: 'POST_SUCCESS',
    beepDescription: 'POST exitoso inicial seguido de protección térmica crítica (>100°C)',
    requiredSequence: ['CHECK_FAN_HEADER', 'PLUG_CPU_FAN', 'PRESS_POWER'],
    explanation: 'El cabezal PWM de 4 pines (CPU_FAN1) estaba desconectado. Sin flujo de aire activo sobre el disipador, el sensor térmico interno de la CPU ejecutó un apagado de emergencia.'
  }
];

// 1. Endpoint: Tutor IA Contextual
router.post('/tutor', async (req, res) => {
  try {
    const { question, context } = req.body;
    if (!question || !question.trim()) {
      return res.status(400).json({ error: 'La pregunta es requerida.' });
    }

    const systemPrompt = `Eres EVA-IA, un profesor experto en Arquitectura de Computadores de 64 bits (x86-64) y Soporte Técnico en el Entorno Virtual de Aprendizaje EVA 64.
Contexto actual del estudiante:
- Módulo: ${context?.module || 'Ensamblaje Guiado 3D'}
- Paso o Escenario actual: ${context?.stepTitle || context?.scenarioTitle || 'Exploración libre'}
- Componente enfocado: ${context?.componentName || 'General'}
- Intentos fallidos en la sesión: ${context?.failedAttempts ?? 0}

Pregunta del estudiante: "${question}"

Responde en español, con rigor técnico universitario, de forma clara, didáctica y concisa (máximo 90 palabras). Explica el "por qué" físico o lógico en arquitecturas de 64 bits.`;

    try {
      const geminiReply = await callGemini(systemPrompt, false);
      if (geminiReply) {
        return res.json({ success: true, reply: geminiReply, source: 'gemini' });
      }
    } catch (geminiErr) {
      console.warn('[EVA-IA] Fallback local activado para /tutor:', geminiErr.message);
    }

    const fallbackReply = buildLocalTutorReply(question, context);
    res.json({ success: true, reply: fallbackReply, source: 'local-expert' });
  } catch (error) {
    console.error('[EVA-IA Error /tutor]:', error);
    res.status(500).json({ error: 'No se pudo procesar la consulta del Tutor IA.' });
  }
});

// 2. Endpoint: Generador Dinámico de Escenarios de Falla (Complejidad en Módulo 2)
router.post('/generate-scenario', async (req, res) => {
  try {
    const { existingCount = 4 } = req.body || {};

    const prompt = `Genera un escenario inédito y realista de diagnóstico de fallas en un computador de arquitectura de 64 bits (x86-64).
Devuelve EXCLUSIVAMENTE un objeto JSON válido con esta estructura exacta:
{
  "title": "Desafío IA: <título técnico breve>",
  "symptom": "<descripción clínica detallada de 2 oraciones que observa el técnico>",
  "beepPattern": "<elige UNO exacto: '1_LONG_2_SHORT' | 'SILENCE' | 'CONTINUOUS_SHORT' | 'POST_SUCCESS'>",
  "beepDescription": "<explicación del código sonoro>",
  "requiredSequence": [<lista ordenada de pasos válidos usando SOLO estas claves exactas: "TURN_OFF_PSU", "TURN_ON_PSU", "REMOVE_RAM", "APPLY_CLEANER", "RESEAT_RAM", "PRESS_POWER", "CHECK_MULTIMETER", "CONNECT_ATX_24PIN", "SET_JUMPER_CLEAR", "WAIT_CMOS_DISCHARGE", "SET_JUMPER_NORMAL", "CHECK_FAN_HEADER", "PLUG_CPU_FAN">],
  "explanation": "<explicación técnica de raíz de la avería resuelta>"
}
Asegúrate de que 'requiredSequence' sea lógicamente coherente con el 'beepPattern' y tenga entre 3 y 6 pasos terminando con "PRESS_POWER".`;

    try {
      const rawJson = await callGemini(prompt, true);
      if (rawJson) {
        const parsed = JSON.parse(rawJson);
        if (parsed.title && parsed.symptom && Array.isArray(parsed.requiredSequence) && parsed.requiredSequence.length >= 2) {
          return res.json({
            success: true,
            source: 'gemini',
            scenario: {
              id: Date.now(),
              code: `AI_SCEN_${existingCount + 1}`,
              isAIGenerated: true,
              ...parsed
            }
          });
        }
      }
    } catch (geminiErr) {
      console.warn('[EVA-IA] Fallback local activado para /generate-scenario:', geminiErr.message);
    }

    const template = LOCAL_AI_SCENARIOS[existingCount % LOCAL_AI_SCENARIOS.length];
    res.json({
      success: true,
      source: 'local-expert',
      scenario: {
        ...template,
        id: Date.now(),
        code: `${template.code}_${existingCount + 1}`,
        isAIGenerated: true
      }
    });
  } catch (error) {
    console.error('[EVA-IA Error /generate-scenario]:', error);
    res.status(500).json({ error: 'Error al generar escenario con IA.' });
  }
});

// 3. Endpoint: Dictamen Técnico Personalizado al Finalizar Práctica
router.post('/evaluate', async (req, res) => {
  try {
    const { moduleName = 'Ensamblaje 3D', score = 100, stars = 5, timerSeconds = 0, failedAttempts = 0, hintsRequested = 0 } = req.body || {};

    const prompt = `Actúa como evaluador académico de Ingeniería en Informática. Redacta un dictamen breve (máximo 55 palabras, en español) sobre el desempeño del estudiante en "${moduleName}":
- Puntaje: ${score}/100 (${stars} estrellas)
- Tiempo: ${timerSeconds} segundos
- Errores cometidos: ${failedAttempts}
- Pistas usadas: ${hintsRequested}
Destaca un aspecto positivo y una recomendación técnica concreta sobre hardware de 64 bits.`;

    try {
      const reply = await callGemini(prompt, false);
      if (reply) {
        return res.json({ success: true, dictamen: reply, source: 'gemini' });
      }
    } catch (geminiErr) {
      console.warn('[EVA-IA] Fallback local activado para /evaluate:', geminiErr.message);
    }

    let dictamen = '';
    if (score >= 90 && failedAttempts <= 1) {
      dictamen = `Desempeño sobresaliente (${score}/100 en ${timerSeconds}s). Demostraste dominio preciso de las tolerancias mecánicas, alineación de pines y protocolos de seguridad en arquitecturas de 64 bits sin depender de pistas.`;
    } else if (score >= 70) {
      dictamen = `Buen dominio procedimental (${score}/100). Se registraron ${failedAttempts} errores de secuencia y ${hintsRequested} pistas; refuerza la verificación previa de seguros ZIF/DIMM y rieles de alimentación VRM antes de energizar.`;
    } else {
      dictamen = `Práctica completada con áreas de mejora (${score}/100, ${failedAttempts} fallos). Se recomienda activar las "Etiquetas 3D" y consultar al Tutor IA antes de cada inserción para consolidar el orden técnico del POST.`;
    }

    res.json({ success: true, dictamen, source: 'local-expert' });
  } catch (error) {
    console.error('[EVA-IA Error /evaluate]:', error);
    res.status(500).json({ error: 'Error al generar dictamen IA.' });
  }
});

export default router;
