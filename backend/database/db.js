// backend/database/db.js
// Capa de Abstracción de Base de Datos para EVA 64
// Soporta MySQL 8.0 nativo y modo fallback local para demostración académica inmediata

import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mysqlPool = null;
let isUsingMySQL = false;

// Estado en memoria precargado (Fallback autónomo)
let localMemoryState = {
  usuarios: [
    { id: 1, rol_id: 2, identificador_academico: 'DOC-2026-01', nombres: 'Carlos', apellidos: 'Méndez Valenzuela', email: 'docente@eva64.edu', password_hash: 'eva64pass', rol_nombre: 'DOCENTE' },
    { id: 2, rol_id: 1, identificador_academico: 'EST-2026-101', nombres: 'Juan', apellidos: 'Pérez Morales', email: 'estudiante@eva64.edu', password_hash: 'eva64pass', rol_nombre: 'ESTUDIANTE' },
    { id: 3, rol_id: 1, identificador_academico: 'EST-2026-102', nombres: 'María', apellidos: 'Rodríguez Silva', email: 'maria.rodriguez@eva64.edu', password_hash: 'eva64pass', rol_nombre: 'ESTUDIANTE' },
    { id: 4, rol_id: 1, identificador_academico: 'EST-2026-103', nombres: 'Andrés', apellidos: 'Castro Benítez', email: 'andres.castro@eva64.edu', password_hash: 'eva64pass', rol_nombre: 'ESTUDIANTE' }
  ],
  modulos: [
    { id: 1, codigo: 'MOD_ENSAMBLE_64', titulo: 'Módulo 1: Ensamblaje de Hardware de 64 Bits', descripcion: 'Montaje guiado con validación espacial 3D y riesgo cero.', orden: 1 },
    { id: 2, codigo: 'MOD_DIAGNOSTICO_64', titulo: 'Módulo 2: Simulación y Diagnóstico de Fallas', descripcion: 'Aislamiento y reparación práctica de averías de 64 bits.', orden: 2 }
  ],
  pasos_ensamble: [
    {
      id: 1,
      modulo_id: 1,
      orden_secuencia: 1,
      codigo_componente: 'CPU_SOCKET_OPEN',
      nombre: 'Apertura de Palanca del Socket ZIF',
      instruccion: 'Levante la palanca metálica de retención del Socket AM4 a 90° para habilitar el mecanismo de inserción sin fuerza.',
      pistas_pedagogicas: ['La palanca lateral desbloquea la placa móvil del socket.', 'No intente forzar la CPU con la palanca abajo; dañaría los pines.']
    },
    {
      id: 2,
      modulo_id: 1,
      orden_secuencia: 2,
      codigo_componente: 'CPU_AM4',
      nombre: 'Instalación de CPU AMD Ryzen AM4',
      instruccion: 'Alinee el triángulo dorado (Pin 1) de la CPU con la esquina marcada del zócalo AM4 y déjelo asentar suavemente.',
      pistas_pedagogicas: ['Busque el pequeño triángulo dorado en una de las esquinas.', 'Bajo el principio ZIF, la gravedad basta para colocarlo en su posición.']
    },
    {
      id: 3,
      modulo_id: 1,
      orden_secuencia: 3,
      codigo_componente: 'CPU_SOCKET_LOCK',
      nombre: 'Fijación de la Palanca del Socket',
      instruccion: 'Baje la palanca de retención y trabe la cabeza bajo la pestaña plástica para asegurar el contacto eléctrico.',
      pistas_pedagogicas: ['Empuje suavemente hasta oír o sentir el bloqueo mecánico.']
    },
    {
      id: 4,
      modulo_id: 1,
      orden_secuencia: 4,
      codigo_componente: 'THERMAL_PASTE',
      nombre: 'Aplicación de Compuesto Térmico',
      instruccion: 'Dispense una gota moderada de pasta térmica en el centro del difusor metálico (IHS) del procesador.',
      pistas_pedagogicas: ['Una cantidad del tamaño de un guisante es suficiente.', 'Evita bolsas de aire microscópicas entre el metal y el disipador.']
    },
    {
      id: 5,
      modulo_id: 1,
      orden_secuencia: 5,
      codigo_componente: 'CPU_COOLER',
      nombre: 'Montaje del Disipador y Conexión CPU_FAN',
      instruccion: 'Fije el disipador térmico sobre la CPU y conecte el cable PWM de 4 pines al cabezal CPU_FAN.',
      pistas_pedagogicas: ['Ajuste los tornillos en forma de X.', 'Sin la conexión eléctrica del ventilador ocurrirá sobrecalentamiento instantáneo.']
    },
    {
      id: 6,
      modulo_id: 1,
      orden_secuencia: 6,
      codigo_componente: 'RAM_DDR4_SLOT_A2',
      nombre: 'Instalación de RAM DDR4 (Canal A2)',
      instruccion: 'Abra los seguros del slot A2, alinee la muesca asimétrica e inserte el módulo hasta que traben los pestillos.',
      pistas_pedagogicas: ['La muesca está desplazada del centro para impedir inserción invertida.']
    },
    {
      id: 7,
      modulo_id: 1,
      orden_secuencia: 7,
      codigo_componente: 'RAM_DDR4_SLOT_B2',
      nombre: 'Segundo Módulo RAM (Dual Channel B2)',
      instruccion: 'Monte el segundo módulo en la ranura B2 para habilitar el bus de 128 bits en modo Dual Channel.',
      pistas_pedagogicas: ['El uso de ranuras alternadas (A2 y B2) activa el bus de doble canal.']
    },
    {
      id: 8,
      modulo_id: 1,
      orden_secuencia: 8,
      codigo_componente: 'SSD_M2_NVME',
      nombre: 'Unidad de Estado Sólido M.2 NVMe',
      instruccion: 'Inserte el SSD M.2 a 30° en la ranura M2_1 y atornille el extremo en el poste separador.',
      pistas_pedagogicas: ['Comunica directamente mediante líneas PCIe x4 con la CPU.']
    },
    {
      id: 9,
      modulo_id: 1,
      orden_secuencia: 9,
      codigo_componente: 'GPU_PCIE_X16',
      nombre: 'Tarjeta Gráfica Dedicada PCIe x16',
      instruccion: 'Inserte la GPU en la primera ranura PCIe x16 hasta que el clip de sujeción se cierre.',
      pistas_pedagogicas: ['La primera ranura tiene acceso a las 16 líneas PCIe directas del microprocesador.']
    },
    {
      id: 10,
      modulo_id: 1,
      orden_secuencia: 10,
      codigo_componente: 'MOUNT_PSU',
      nombre: 'Montaje de Fuente de Poder ATX (650W 80+ Gold)',
      instruccion: 'Coloque la fuente de poder ATX en la bahía de montaje del chasis para energizar los subsistemas del ordenador.',
      pistas_pedagogicas: ['La fuente debe asegurarse en su bahía antes de conectar los mazos de alimentación.', 'Suministra los rieles de +12V, +5V y +3.3V.']
    },
    {
      id: 11,
      modulo_id: 1,
      orden_secuencia: 11,
      codigo_componente: 'PSU_ATX_24PIN',
      nombre: 'Cable Principal ATX de 24 Pines',
      instruccion: 'Conecte el mazo de 24 pines al conector lateral derecho de la placa base verificando la traba plástica.',
      pistas_pedagogicas: ['Aporta los rieles de +12V, +5V, +3.3V y señal PWR_OK.']
    },
    {
      id: 12,
      modulo_id: 1,
      orden_secuencia: 12,
      codigo_componente: 'PSU_EPS_8PIN',
      nombre: 'Cable Auxiliar EPS 12V para CPU (8 Pines)',
      instruccion: 'Conecte el cable de 8 pines (4+4) en la esquina superior izquierda cerca de los VRM de la placa.',
      pistas_pedagogicas: ['Alimenta directamente las fases de poder del procesador de 64 bits.']
    }
  ],
  escenarios_diagnostico: [
    {
      id: 1,
      modulo_id: 2,
      codigo: 'SCEN_RAM_FAULT',
      titulo: 'Falla de Arranque: Pantalla Negra y Pitidos (Beep Code)',
      severidad: 'CRITICA',
      sintoma_visible: 'El equipo enciende, ventiladores giran al máximo pero la pantalla queda en negro ("Sin Señal"). La placa emite 1 beep largo y 2 cortos continuamente.',
      beep_code: '1 Largo, 2 Cortos (Error de Memoria RAM)',
      solucion_esperada: ['APAGAR_PSU', 'RETIRAR_RAM', 'LIMPIAR_CONTACTOS_RAM', 'REINSERTAR_RAM_SLOT_A2', 'ENCENDER_EQUIPO'],
      tiempo_limite_segundos: 480
    },
    {
      id: 2,
      modulo_id: 2,
      codigo: 'SCEN_NO_POWER',
      titulo: 'Equipo Completamente Inerte (Sin Alimentación)',
      severidad: 'ALTA',
      sintoma_visible: 'Al pulsar el interruptor frontal de encendido, el sistema no emite luz ni sonido; ningún ventilador gira.',
      beep_code: 'Silencio Total (Ausencia de Tensión)',
      solucion_esperada: ['CONECTAR_ATX_24PIN', 'ACTIVAR_SWITCH_PSU', 'PULSAR_BOTON_POWER'],
      tiempo_limite_segundos: 360
    },
    {
      id: 3,
      modulo_id: 2,
      codigo: 'SCEN_CMOS_CORRUPT',
      titulo: 'Bucle Infinito de Reinicio (Boot Loop tras error BIOS)',
      severidad: 'MEDIA',
      sintoma_visible: 'El ordenador enciende durante 3 segundos, se corta la energía y reinicia sucesivamente en ciclo infinito sin dar video.',
      beep_code: 'Pitido corto repetitivo',
      solucion_esperada: ['DESCONECTAR_ENERGIA', 'COLOCAR_JUMPER_CLRTC_CLEAR', 'ESPERAR_10_SEGUNDOS', 'RETORNAR_JUMPER_NORMAL', 'ENCENDER_EQUIPO'],
      tiempo_limite_segundos: 420
    },
    {
      id: 4,
      modulo_id: 2,
      codigo: 'SCEN_THERMAL_SHUTDOWN',
      titulo: 'Apagado Repentino por Protección Térmica (30s)',
      severidad: 'CRITICA',
      sintoma_visible: 'El sistema arranca pero se apaga bruscamente al poco tiempo. El indicador LED de CPU de la placa destella en rojo.',
      beep_code: 'Alarma de temperatura previa al corte térmico',
      solucion_esperada: ['VERIFICAR_HEADER_FAN', 'CONECTAR_CABLE_CPU_FAN', 'REINICIAR_SISTEMA'],
      tiempo_limite_segundos: 300
    }
  ],
  sesiones_ensamble: [
    {
      id: 1,
      usuario_id: 2,
      estado: 'COMPLETADO',
      tiempo_total_segundos: 195,
      total_intentos_fallidos: 1,
      total_pistas_usadas: 0,
      puntaje_final: 94.0,
      calificacion_estrellas: 5,
      fecha_inicio: new Date(Date.now() - 3600000).toISOString(),
      fecha_fin: new Date(Date.now() - 3405000).toISOString()
    },
    {
      id: 2,
      usuario_id: 3,
      estado: 'COMPLETADO',
      tiempo_total_segundos: 280,
      total_intentos_fallidos: 3,
      total_pistas_usadas: 2,
      puntaje_final: 74.0,
      calificacion_estrellas: 3,
      fecha_inicio: new Date(Date.now() - 7200000).toISOString(),
      fecha_fin: new Date(Date.now() - 6920000).toISOString()
    }
  ],
  sesiones_diagnostico: [
    {
      id: 1,
      usuario_id: 2,
      escenario_id: 1,
      estado: 'EXITO',
      tiempo_resolucion_segundos: 140,
      intentos_fallidos: 0,
      pistas_usadas: 0,
      puntaje_obtenido: 98.0,
      calificacion_estrellas: 5,
      fecha_inicio: new Date(Date.now() - 1800000).toISOString(),
      fecha_fin: new Date(Date.now() - 1660000).toISOString()
    }
  ]
};

// Inicialización de la conexión
export async function initDatabase() {
  const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'eva64_db',
    port: parseInt(process.env.DB_PORT || '3306')
  };

  try {
    const testConnection = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password,
      port: dbConfig.port
    });

    console.log('[EVA64 DB] Conexión establecida con servidor MySQL.');
    await testConnection.query(`CREATE DATABASE IF NOT EXISTS \`${dbConfig.database}\``);
    await testConnection.end();

    mysqlPool = mysql.createPool({
      ...dbConfig,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    isUsingMySQL = true;
    console.log(`[EVA64 DB] Operando en modo Nativo MySQL: ${dbConfig.database}@${dbConfig.host}`);
  } catch (error) {
    console.warn('[EVA64 DB] Servidor MySQL local no detectado o credenciales no configuradas.');
    console.log('[EVA64 DB] Activando motor de persistencia integrado con esquema relacional en memoria (Demostración autónoma).');
    isUsingMySQL = false;
  }
}

export const db = {
  isUsingMySQL: () => isUsingMySQL,

  async getUsuarios() {
    if (isUsingMySQL) {
      const [rows] = await mysqlPool.query('SELECT u.id, u.rol_id, u.identificador_academico, u.nombres, u.apellidos, u.email, r.nombre AS rol_nombre FROM usuarios u JOIN roles r ON u.rol_id = r.id');
      return rows;
    }
    return localMemoryState.usuarios;
  },

  async getUsuarioByEmail(email) {
    if (isUsingMySQL) {
      const [rows] = await mysqlPool.query(
        'SELECT u.*, r.nombre AS rol_nombre FROM usuarios u JOIN roles r ON u.rol_id = r.id WHERE u.email = ? OR u.identificador_academico = ?',
        [email, email]
      );
      return rows[0] || null;
    }
    return localMemoryState.usuarios.find(
      u => u.email.toLowerCase() === email.toLowerCase() || u.identificador_academico.toLowerCase() === email.toLowerCase()
    ) || null;
  },

  async getPasosEnsamble() {
    if (isUsingMySQL) {
      const [rows] = await mysqlPool.query('SELECT * FROM pasos_ensamble ORDER BY orden_secuencia ASC');
      return rows;
    }
    return localMemoryState.pasos_ensamble;
  },

  async getEscenariosDiagnostico() {
    if (isUsingMySQL) {
      const [rows] = await mysqlPool.query('SELECT * FROM escenarios_diagnostico ORDER BY id ASC');
      return rows;
    }
    return localMemoryState.escenarios_diagnostico;
  },

  async crearSesionEnsamble({ usuario_id }) {
    if (isUsingMySQL) {
      const [res] = await mysqlPool.query('INSERT INTO sesiones_ensamble (usuario_id, estado, fecha_inicio) VALUES (?, "EN_PROGRESO", NOW())', [usuario_id]);
      return { id: res.insertId, usuario_id, estado: 'EN_PROGRESO' };
    }
    const newSession = {
      id: localMemoryState.sesiones_ensamble.length + 1,
      usuario_id,
      estado: 'EN_PROGRESO',
      tiempo_total_segundos: 0,
      total_intentos_fallidos: 0,
      total_pistas_usadas: 0,
      puntaje_final: 0.0,
      calificacion_estrellas: 0,
      fecha_inicio: new Date().toISOString(),
      fecha_fin: null
    };
    localMemoryState.sesiones_ensamble.push(newSession);
    return newSession;
  },

  async finalizarSesionEnsamble({ id, tiempoTotal, intentosFallidos, pistasUsadas, puntaje, estrellas }) {
    if (isUsingMySQL) {
      await mysqlPool.query(`
        UPDATE sesiones_ensamble 
        SET estado = "COMPLETADO",
            tiempo_total_segundos = ?,
            total_intentos_fallidos = ?,
            total_pistas_usadas = ?,
            puntaje_final = ?,
            calificacion_estrellas = ?,
            fecha_fin = NOW()
        WHERE id = ?
      `, [tiempoTotal, intentosFallidos, pistasUsadas, puntaje, estrellas, id]);
      return { success: true };
    }

    const session = localMemoryState.sesiones_ensamble.find(s => s.id === Number(id));
    if (session) {
      session.estado = 'COMPLETADO';
      session.tiempo_total_segundos = tiempoTotal;
      session.total_intentos_fallidos = intentosFallidos;
      session.total_pistas_usadas = pistasUsadas;
      session.puntaje_final = puntaje;
      session.calificacion_estrellas = estrellas;
      session.fecha_fin = new Date().toISOString();
    }
    return { success: true };
  },

  async registrarSesionDiagnostico({ usuario_id, escenario_id, estado, tiempo_resolucion_segundos, intentos_fallidos, pistas_usadas, herramientas_empleadas, puntaje_obtenido, calificacion_estrellas }) {
    if (isUsingMySQL) {
      const [res] = await mysqlPool.query(`
        INSERT INTO sesiones_diagnostico 
        (usuario_id, escenario_id, estado, tiempo_resolucion_segundos, intentos_fallidos, pistas_usadas, herramientas_empleadas, puntaje_obtenido, calificacion_estrellas, fecha_inicio, fecha_fin)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `, [
        usuario_id, escenario_id, estado, tiempo_resolucion_segundos, intentos_fallidos, pistas_usadas,
        JSON.stringify(herramientas_empleadas || []), puntaje_obtenido, calificacion_estrellas
      ]);
      return { id: res.insertId };
    }

    const newDiagSession = {
      id: localMemoryState.sesiones_diagnostico.length + 1,
      usuario_id,
      escenario_id,
      estado,
      tiempo_resolucion_segundos,
      intentos_fallidos,
      pistas_usadas,
      herramientas_empleadas,
      puntaje_obtenido,
      calificacion_estrellas,
      fecha_inicio: new Date().toISOString(),
      fecha_fin: new Date().toISOString()
    };
    localMemoryState.sesiones_diagnostico.push(newDiagSession);
    return newDiagSession;
  },

  async getMetricasDocente() {
    if (isUsingMySQL) {
      const [rows] = await mysqlPool.query('SELECT * FROM vista_monitoreo_docente');
      return rows;
    }

    const estudiantes = localMemoryState.usuarios.filter(u => u.rol_nombre === 'ESTUDIANTE');
    return estudiantes.map(est => {
      const ensambleSessions = localMemoryState.sesiones_ensamble.filter(s => s.usuario_id === est.id && s.estado === 'COMPLETADO');
      const diagSessions = localMemoryState.sesiones_diagnostico.filter(s => s.usuario_id === est.id && s.estado === 'EXITO');

      const avgEnsambleScore = ensambleSessions.length 
        ? ensambleSessions.reduce((acc, s) => acc + s.puntaje_final, 0) / ensambleSessions.length 
        : 0;
      
      const avgEnsambleStars = ensambleSessions.length 
        ? ensambleSessions.reduce((acc, s) => acc + s.calificacion_estrellas, 0) / ensambleSessions.length 
        : 0;

      const totalFails = ensambleSessions.reduce((acc, s) => acc + s.total_intentos_fallidos, 0);

      const avgDiagScore = diagSessions.length
        ? diagSessions.reduce((acc, s) => acc + s.puntaje_obtenido, 0) / diagSessions.length
        : 0;

      return {
        usuario_id: est.id,
        identificador_academico: est.identificador_academico,
        estudiante: `${est.apellidos}, ${est.nombres}`,
        email: est.email,
        sesiones_ensamble_completadas: ensambleSessions.length,
        promedio_puntaje_ensamble: Math.round(avgEnsambleScore * 10) / 10,
        promedio_estrellas_ensamble: Math.round(avgEnsambleStars * 10) / 10,
        total_errores_ensamble: totalFails,
        sesiones_diagnostico_completadas: diagSessions.length,
        promedio_puntaje_diag: Math.round(avgDiagScore * 10) / 10
      };
    });
  }
};
