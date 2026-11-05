// backend/database/sqliteSchema.js
// Esquema DDL y datos semilla para SQLite 3 (EVA 64)

export const SQLITE_SCHEMA = `
PRAGMA foreign_keys = ON;

-- 1. Catálogo de Roles
CREATE TABLE IF NOT EXISTS roles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL UNIQUE,
  descripcion TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Usuarios del Sistema
CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  rol_id INTEGER NOT NULL,
  identificador_academico TEXT NOT NULL UNIQUE,
  nombres TEXT NOT NULL,
  apellidos TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  activo INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (rol_id) REFERENCES roles(id) ON DELETE RESTRICT
);

-- 3. Módulos de Aprendizaje
CREATE TABLE IF NOT EXISTS modulos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo TEXT NOT NULL UNIQUE,
  titulo TEXT NOT NULL,
  descripcion TEXT,
  orden INTEGER NOT NULL DEFAULT 1,
  activo INTEGER DEFAULT 1
);

-- 4. Pasos del Checklist de Ensamble 3D
CREATE TABLE IF NOT EXISTS pasos_ensamble (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  modulo_id INTEGER NOT NULL,
  orden_secuencia INTEGER NOT NULL,
  codigo_componente TEXT NOT NULL,
  nombre TEXT NOT NULL,
  instruccion TEXT NOT NULL,
  snap_transform_target TEXT NOT NULL,
  tolerancias_validacion TEXT NOT NULL,
  pistas_pedagogicas TEXT NOT NULL,
  FOREIGN KEY (modulo_id) REFERENCES modulos(id) ON DELETE CASCADE,
  UNIQUE (modulo_id, orden_secuencia)
);

-- 5. Sesiones Globales de Ensamble
CREATE TABLE IF NOT EXISTS sesiones_ensamble (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL,
  estado TEXT DEFAULT 'EN_PROGRESO',
  tiempo_total_segundos INTEGER DEFAULT 0,
  total_intentos_fallidos INTEGER DEFAULT 0,
  total_pistas_usadas INTEGER DEFAULT 0,
  puntaje_final REAL DEFAULT 0.00,
  calificacion_estrellas INTEGER DEFAULT 0,
  fecha_inicio DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_fin DATETIME,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- 6. Detalles Paso a Paso
CREATE TABLE IF NOT EXISTS detalles_paso_ensamble (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sesion_ensamble_id INTEGER NOT NULL,
  paso_id INTEGER NOT NULL,
  tiempo_segundos INTEGER DEFAULT 0,
  intentos_fallidos INTEGER DEFAULT 0,
  pistas_solicitadas INTEGER DEFAULT 0,
  completado INTEGER DEFAULT 0,
  timestamp_fin DATETIME,
  FOREIGN KEY (sesion_ensamble_id) REFERENCES sesiones_ensamble(id) ON DELETE CASCADE,
  FOREIGN KEY (paso_id) REFERENCES pasos_ensamble(id) ON DELETE RESTRICT
);

-- 7. Catálogo de Escenarios de Diagnóstico de Averías
CREATE TABLE IF NOT EXISTS escenarios_diagnostico (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  modulo_id INTEGER NOT NULL,
  codigo TEXT NOT NULL UNIQUE,
  titulo TEXT NOT NULL,
  severidad TEXT DEFAULT 'MEDIA',
  sintoma_visible TEXT NOT NULL,
  beep_code TEXT,
  estado_hardware_inicial TEXT,
  solucion_esperada TEXT,
  tiempo_limite_segundos INTEGER DEFAULT 300,
  FOREIGN KEY (modulo_id) REFERENCES modulos(id) ON DELETE RESTRICT
);

-- 8. Sesiones de Diagnóstico
CREATE TABLE IF NOT EXISTS sesiones_diagnostico (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL,
  escenario_id INTEGER NOT NULL,
  estado TEXT DEFAULT 'EN_CURSO',
  tiempo_resolucion_segundos INTEGER DEFAULT 0,
  intentos_fallidos INTEGER DEFAULT 0,
  pistas_usadas INTEGER DEFAULT 0,
  herramientas_empleadas TEXT,
  puntaje_obtenido REAL DEFAULT 0.0,
  calificacion_estrellas INTEGER DEFAULT 0,
  fecha_inicio DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_fin DATETIME,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (escenario_id) REFERENCES escenarios_diagnostico(id) ON DELETE RESTRICT
);

-- Índices de Rendimiento
CREATE INDEX IF NOT EXISTS idx_usuarios_email ON usuarios(email);
CREATE INDEX IF NOT EXISTS idx_usuarios_ident ON usuarios(identificador_academico);
CREATE INDEX IF NOT EXISTS idx_sesiones_ensamble_usuario ON sesiones_ensamble(usuario_id, estado);
CREATE INDEX IF NOT EXISTS idx_sesiones_diagnostico_usuario ON sesiones_diagnostico(usuario_id, estado);

-- Vista Analítica para el Panel del Docente
DROP VIEW IF EXISTS vista_monitoreo_docente;
CREATE VIEW vista_monitoreo_docente AS
SELECT 
  u.id AS usuario_id,
  u.identificador_academico,
  (u.apellidos || ', ' || u.nombres) AS estudiante,
  u.email,
  COUNT(DISTINCT se.id) AS sesiones_ensamble_completadas,
  ROUND(COALESCE(AVG(se.puntaje_final), 0), 1) AS promedio_puntaje_ensamble,
  ROUND(COALESCE(AVG(se.calificacion_estrellas), 0), 1) AS promedio_estrellas_ensamble,
  COALESCE(SUM(se.total_intentos_fallidos), 0) AS total_errores_ensamble,
  COUNT(DISTINCT sd.id) AS sesiones_diagnostico_completadas,
  ROUND(COALESCE(AVG(sd.puntaje_obtenido), 0), 1) AS promedio_puntaje_diag
FROM usuarios u
LEFT JOIN sesiones_ensamble se ON u.id = se.usuario_id AND se.estado = 'COMPLETADO'
LEFT JOIN sesiones_diagnostico sd ON u.id = sd.usuario_id AND sd.estado = 'EXITO'
WHERE u.rol_id = 1
GROUP BY u.id, u.identificador_academico, u.apellidos, u.nombres, u.email;
`;

export const SEED_ROLES = [
  { id: 1, nombre: 'ESTUDIANTE', descripcion: 'Acceso a simulaciones de ensamble 3D y resolución de averías' },
  { id: 2, nombre: 'DOCENTE', descripcion: 'Supervisión de métricas, rendimiento y analíticas grupales' },
  { id: 3, nombre: 'ADMINISTRADOR', descripcion: 'Gestión global de la plataforma' }
];

export const SEED_USUARIOS = [
  { id: 1, rol_id: 2, identificador_academico: 'DOC-2026-01', nombres: 'Carlos', apellidos: 'Méndez Valenzuela', email: 'docente@eva64.edu', password_hash: 'eva64pass' },
  { id: 2, rol_id: 1, identificador_academico: 'EST-2026-101', nombres: 'Juan', apellidos: 'Pérez Morales', email: 'estudiante@eva64.edu', password_hash: 'eva64pass' },
  { id: 3, rol_id: 1, identificador_academico: 'EST-2026-102', nombres: 'María', apellidos: 'Rodríguez Silva', email: 'maria.rodriguez@eva64.edu', password_hash: 'eva64pass' },
  { id: 4, rol_id: 1, identificador_academico: 'EST-2026-103', nombres: 'Andrés', apellidos: 'Castro Benítez', email: 'andres.castro@eva64.edu', password_hash: 'eva64pass' }
];

export const SEED_MODULOS = [
  { id: 1, codigo: 'MOD_ENSAMBLE_64', titulo: 'Módulo 1: Ensamblaje de Hardware de 64 Bits', descripcion: 'Montaje guiado e interactivo de microarquitectura x86-64 paso a paso con validación espacial 3D y riesgo cero.', orden: 1 },
  { id: 2, codigo: 'MOD_DIAGNOSTICO_64', titulo: 'Módulo 2: Simulación y Diagnóstico de Fallas', descripcion: 'Detección, aislamiento y resolución práctica de problemas físicos y lógicos basados en síntomas reales.', orden: 2 }
];

export const SEED_PASOS_ENSAMBLE = [
  {
    id: 1, modulo_id: 1, orden_secuencia: 1, codigo_componente: 'CPU_SOCKET_OPEN',
    nombre: 'Apertura de la Palanca del Socket ZIF',
    instruccion: 'Antes de manipular el procesador, levante la palanca metálica lateral del Socket AM4 a 90° para liberar los orificios del mecanismo ZIF.',
    snap_transform_target: JSON.stringify({ position: [-0.018, 0.05, -0.012], rotation: [1.57, 0, 0] }),
    tolerancias_validacion: JSON.stringify({ maxDistance: 0.05, maxAngleDeviationRad: 0.25 }),
    pistas_pedagogicas: JSON.stringify([
      'La palanca metálica lateral en el borde derecho desbloquea la placa móvil del socket.',
      'No intente insertar la CPU con la palanca abajo, podría doblar los pines.'
    ])
  },
  {
    id: 2, modulo_id: 1, orden_secuencia: 2, codigo_componente: 'CPU_AM4',
    nombre: 'Instalación de la CPU de 64 bits (AMD Ryzen AM4)',
    instruccion: 'Tome el microprocesador por los bordes e insértelo cuidando la alineación del triángulo dorado (Pin 1) con la esquina marcada en el socket.',
    snap_transform_target: JSON.stringify({ position: [-0.08, 0.022, -0.06], rotation: [0, 0, 0] }),
    tolerancias_validacion: JSON.stringify({ maxDistance: 0.035, maxAngleDeviationRad: 0.12 }),
    pistas_pedagogicas: JSON.stringify([
      'El microprocesador x64 solo entra en una única orientación sin aplicar fuerza (Zero Insertion Force).',
      'Observe el pequeño triángulo dorado en la esquina inferior izquierda.',
      'Alinee la flecha de la CPU con la marca en relieve del zócalo.'
    ])
  },
  {
    id: 3, modulo_id: 1, orden_secuencia: 3, codigo_componente: 'CPU_SOCKET_LOCK',
    nombre: 'Bloqueo Seguro de la Palanca del Socket',
    instruccion: 'Baje la palanca de retención y asegúrela debajo de la pestaña plástica para fijar los contactos mecánicos y eléctricos.',
    snap_transform_target: JSON.stringify({ position: [-0.018, 0.01, -0.012], rotation: [0, 0, 0] }),
    tolerancias_validacion: JSON.stringify({ maxDistance: 0.03, maxAngleDeviationRad: 0.20 }),
    pistas_pedagogicas: JSON.stringify([
      'Empuje la palanca hacia abajo hasta que quede nivelada con la placa base.',
      'Un clic suave confirmará que la placa de pines ha hecho contacto uniforme.'
    ])
  },
  {
    id: 4, modulo_id: 1, orden_secuencia: 4, codigo_componente: 'THERMAL_PASTE',
    nombre: 'Aplicación de Compuesto Térmico',
    instruccion: 'Aplique una pequeña cantidad de pasta térmica (tamaño de un grano de arroz o gota central) en el difusor térmico integrado (IHS) de la CPU.',
    snap_transform_target: JSON.stringify({ position: [-0.08, 0.027, -0.06], rotation: [0, 0, 0] }),
    tolerancias_validacion: JSON.stringify({ maxDistance: 0.04, maxAngleDeviationRad: 0.50 }),
    pistas_pedagogicas: JSON.stringify([
      'El compuesto térmico rellena las micro-imperfecciones microscópicas entre el metal del IHS y la base del disipador.',
      'Evite excederse para impedir que la pasta desborde hacia el PCB.'
    ])
  },
  {
    id: 5, modulo_id: 1, orden_secuencia: 5, codigo_componente: 'CPU_COOLER',
    nombre: 'Instalación del Disipador y Conexión CPU_FAN',
    instruccion: 'Monte el disipador térmico sobre la CPU, ajuste los anclajes y conecte el cable PWM de 4 pines al header rotulado CPU_FAN1.',
    snap_transform_target: JSON.stringify({ position: [-0.08, 0.065, -0.06], rotation: [0, 0, 0] }),
    tolerancias_validacion: JSON.stringify({ maxDistance: 0.045, maxAngleDeviationRad: 0.15 }),
    pistas_pedagogicas: JSON.stringify([
      'Ajuste los tornillos en forma de cruz (patrón en X) para una presión homogénea.',
      'Recuerde conectar el conector del ventilador en el puerto CPU_FAN1 de la placa base.'
    ])
  },
  {
    id: 6, modulo_id: 1, orden_secuencia: 6, codigo_componente: 'RAM_DDR4_SLOT_A2',
    nombre: 'Instalación de Módulo RAM DDR4 (Canal A2)',
    instruccion: 'Abra los pestillos del slot DDR4 A2. Alinee la muesca central asimétrica e inserte el módulo hasta escuchar el doble clic.',
    snap_transform_target: JSON.stringify({ position: [0.089, 0.065, -0.06], rotation: [0, 0, 0] }),
    tolerancias_validacion: JSON.stringify({ maxDistance: 0.04, maxAngleDeviationRad: 0.12 }),
    pistas_pedagogicas: JSON.stringify([
      'Las memorias DDR4 poseen una muesca ligeramente descentrada que impide su conexión invertida.',
      'Para habilitar Dual Channel óptimo con un módulo, la placa recomienda el slot A2.'
    ])
  },
  {
    id: 7, modulo_id: 1, orden_secuencia: 7, codigo_componente: 'RAM_DDR4_SLOT_B2',
    nombre: 'Instalación de Segundo Módulo RAM (Dual Channel B2)',
    instruccion: 'Inserte el segundo módulo DDR4 en la ranura B2 para completar la configuración de doble canal simétrico de 128 bits de ancho de banda.',
    snap_transform_target: JSON.stringify({ position: [0.133, 0.065, -0.06], rotation: [0, 0, 0] }),
    tolerancias_validacion: JSON.stringify({ maxDistance: 0.04, maxAngleDeviationRad: 0.12 }),
    pistas_pedagogicas: JSON.stringify([
      'La arquitectura Dual Channel duplica el ancho de banda teórico de transferencia a 128 bits.',
      'Asegúrese de que ambos pestillos cierren de forma autónoma con la presión.'
    ])
  },
  {
    id: 8, modulo_id: 1, orden_secuencia: 8, codigo_componente: 'SSD_M2_NVME',
    nombre: 'Instalación de SSD NVMe M.2 PCIe 64-bit',
    instruccion: 'Inserte la tarjeta SSD M.2 a un ángulo de 30° en la ranura M2_1, bájela y fíjela con el tornillo separador hexagonal.',
    snap_transform_target: JSON.stringify({ position: [-0.08, 0.02, 0.04], rotation: [0, 0, 0] }),
    tolerancias_validacion: JSON.stringify({ maxDistance: 0.04, maxAngleDeviationRad: 0.15 }),
    pistas_pedagogicas: JSON.stringify([
      'El bus PCIe x4 del zócalo M.2 comunica directamente con las líneas de la CPU.',
      'Ajuste el tornillo sin apretar excesivamente para no arquear la placa PCB del SSD.'
    ])
  },
  {
    id: 9, modulo_id: 1, orden_secuencia: 9, codigo_componente: 'GPU_PCIE_X16',
    nombre: 'Instalación de Tarjeta Gráfica en Ranura PCIe x16',
    instruccion: 'Inserte la tarjeta gráfica dedicada en la ranura PCIe 3.0/4.0 x16 principal hasta trabar el clip de retención posterior.',
    snap_transform_target: JSON.stringify({ position: [-0.06, 0.065, 0.12], rotation: [0, 0, 0] }),
    tolerancias_validacion: JSON.stringify({ maxDistance: 0.05, maxAngleDeviationRad: 0.10 }),
    pistas_pedagogicas: JSON.stringify([
      'Utilice siempre la primera ranura PCIe x16 conectada a las líneas directas de la CPU.',
      'Verifique que la chapa posterior quede blindada con Steel Armor.'
    ])
  },
  {
    id: 10, modulo_id: 1, orden_secuencia: 10, codigo_componente: 'MOUNT_PSU',
    nombre: 'Montaje de la Fuente de Poder ATX (650W)',
    instruccion: 'Tome la fuente de poder ATX 650W de la bandeja y colóquela en la bahía de montaje del chasis para habilitar la distribución eléctrica.',
    snap_transform_target: JSON.stringify({ position: [0.48, 0.06, -0.25], rotation: [0, 0, 0] }),
    tolerancias_validacion: JSON.stringify({ maxDistance: 0.08, maxAngleDeviationRad: 0.15 }),
    pistas_pedagogicas: JSON.stringify([
      'La fuente de poder debe fijarse primero en el chasis antes de enrutar los mazos de cables.',
      'Suministra energía estable y eficiente certificada 80 PLUS Gold a todos los componentes.'
    ])
  },
  {
    id: 11, modulo_id: 1, orden_secuencia: 11, codigo_componente: 'PSU_ATX_24PIN',
    nombre: 'Conexión de Alimentación Principal ATX 24 Pines',
    instruccion: 'Conecte el mazo principal ATX de 24 pines en el lateral derecho de la placa base, verificando el encaje de la pestaña de seguridad.',
    snap_transform_target: JSON.stringify({ position: [0.22, 0.03, 0.06], rotation: [0, 0, 0] }),
    tolerancias_validacion: JSON.stringify({ maxDistance: 0.04, maxAngleDeviationRad: 0.15 }),
    pistas_pedagogicas: JSON.stringify([
      'Suministra rieles de +12V, +5V, +3.3V y -12V, además de las señales PS_ON# y PWR_OK.',
      'La pestaña plástica externa previene desconexiones accidentales.'
    ])
  },
  {
    id: 12, modulo_id: 1, orden_secuencia: 12, codigo_componente: 'PSU_EPS_8PIN',
    nombre: 'Conexión de Alimentación Auxiliar CPU EPS 12V',
    instruccion: 'Conecte el cable de 8 pines (o 4+4) EPS en la esquina superior izquierda cerca de los módulos reguladores de voltaje (VRM).',
    snap_transform_target: JSON.stringify({ position: [-0.20, 0.03, -0.26], rotation: [0, 0, 0] }),
    tolerancias_validacion: JSON.stringify({ maxDistance: 0.04, maxAngleDeviationRad: 0.15 }),
    pistas_pedagogicas: JSON.stringify([
      'Este cable alimenta directamente el convertidor VRM que nutre de energía precisa al microprocesador.',
      'Sin este conector auxiliar, el ventilador girará pero el sistema no iniciará el POST.'
    ])
  }
];

export const SEED_ESCENARIOS_DIAGNOSTICO = [
  {
    id: 1, modulo_id: 2, codigo: 'SCEN_RAM_FAULT',
    titulo: 'Falla de Arranque: Pantalla Negra y Pitido de Alarma',
    severidad: 'CRITICA',
    sintoma_visible: 'El usuario enciende el equipo; los ventiladores funcionan al 100%, pero el monitor muestra "Sin Señal". El zumbador piezoeléctrico emite código sonoro repetitivo.',
    beep_code: '1 Largo, 2 Cortos (Error de Inicialización de Memoria RAM)',
    estado_hardware_inicial: JSON.stringify({ ram_seated: false, ram_contact_clean: false, power_connected: true, gpu_ok: true }),
    solucion_esperada: JSON.stringify(['APAGAR_PSU', 'RETIRAR_RAM', 'LIMPIAR_CONTACTOS_RAM', 'REINSERTAR_RAM_SLOT_A2', 'ENCENDER_EQUIPO']),
    tiempo_limite_segundos: 480
  },
  {
    id: 2, modulo_id: 2, codigo: 'SCEN_NO_POWER',
    titulo: 'Equipo Completamente Inerte (Sin Alimentación)',
    severidad: 'ALTA',
    sintoma_visible: 'Al pulsar el botón de encendido frontal, la computadora no responde: ningún ventilador gira, no hay luces LED ni sonido alguno.',
    beep_code: 'Sin sonido (Inerte)',
    estado_hardware_inicial: JSON.stringify({ psu_switch_on: false, atx_24pin_connected: false, power_cable_plugged: true }),
    solucion_esperada: JSON.stringify(['CONECTAR_ATX_24PIN', 'ACTIVAR_SWITCH_PSU', 'PULSAR_BOTON_POWER']),
    tiempo_limite_segundos: 360
  },
  {
    id: 3, modulo_id: 2, codigo: 'SCEN_CMOS_CORRUPT',
    titulo: 'Bucle Infinito de Reinicio (Boot Loop tras overclock erróneo)',
    severidad: 'MEDIA',
    sintoma_visible: 'El equipo inicia durante 3 segundos, se apaga de golpe y vuelve a encenderse indefinidamente sin llegar a cargar la BIOS.',
    beep_code: 'Pitido continuo corto intermitente',
    estado_hardware_inicial: JSON.stringify({ cmos_corrupted: true, jumper_clrtc: 'NORMAL', battery_voltage: 3.1 }),
    solucion_esperada: JSON.stringify(['DESCONECTAR_ENERGIA', 'COLOCAR_JUMPER_CLRTC_CLEAR', 'ESPERAR_10_SEGUNDOS', 'RETORNAR_JUMPER_NORMAL', 'ENCENDER_EQUIPO']),
    tiempo_limite_segundos: 420
  },
  {
    id: 4, modulo_id: 2, codigo: 'SCEN_THERMAL_SHUTDOWN',
    titulo: 'Apagado Repentino a los 30 Segundos de Carga',
    severidad: 'CRITICA',
    sintoma_visible: 'La máquina inicia correctamente el sistema operativo de 64 bits, pero tras 20-30 segundos se apaga repentinamente para proteger el hardware.',
    beep_code: 'Sin sonido de error inicial, pero el LED CPU de la placa destella en rojo',
    estado_hardware_inicial: JSON.stringify({ cpu_fan_plugged: false, cpu_temp_celsius: 98.5, thermal_paste_present: true }),
    solucion_esperada: JSON.stringify(['VERIFICAR_HEADER_FAN', 'CONECTAR_CABLE_CPU_FAN', 'REINICIAR_SISTEMA']),
    tiempo_limite_segundos: 300
  }
];

export const SEED_SESIONES_ENSAMBLE = [
  { id: 1, usuario_id: 2, estado: 'COMPLETADO', tiempo_total_segundos: 195, total_intentos_fallidos: 1, total_pistas_usadas: 0, puntaje_final: 94.0, calificacion_estrellas: 5 },
  { id: 2, usuario_id: 3, estado: 'COMPLETADO', tiempo_total_segundos: 280, total_intentos_fallidos: 3, total_pistas_usadas: 2, puntaje_final: 74.0, calificacion_estrellas: 3 }
];

export const SEED_SESIONES_DIAGNOSTICO = [
  { id: 1, usuario_id: 2, escenario_id: 1, estado: 'EXITO', tiempo_resolucion_segundos: 140, intentos_fallidos: 0, pistas_usadas: 0, puntaje_obtenido: 98.0, calificacion_estrellas: 5 }
];
