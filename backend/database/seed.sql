-- =============================================================================
-- SISTEMA EVA 64 - DATOS SEMILLA INICIALES (SEED DATA)
-- =============================================================================

USE eva64_db;

-- 1. Roles
INSERT INTO roles (id, nombre, descripcion) VALUES
(1, 'ESTUDIANTE', 'Acceso a simulaciones de ensamble 3D y resolución de averías'),
(2, 'DOCENTE', 'Supervisión de métricas, rendimiento y analíticas grupales'),
(3, 'ADMINISTRADOR', 'Gestión global de la plataforma')
ON DUPLICATE KEY UPDATE nombre=VALUES(nombre);

-- 2. Usuarios Iniciales (Contraseña de demostración: "eva64pass")
INSERT INTO usuarios (id, rol_id, identificador_academico, nombres, apellidos, email, password_hash, activo) VALUES
(1, 2, 'DOC-2026-01', 'Carlos', 'Méndez Valenzuela', 'docente@eva64.edu', 'eva64pass', TRUE),
(2, 1, 'EST-2026-101', 'Juan', 'Pérez Morales', 'estudiante@eva64.edu', 'eva64pass', TRUE),
(3, 1, 'EST-2026-102', 'María', 'Rodríguez Silva', 'maria.rodriguez@eva64.edu', 'eva64pass', TRUE),
(4, 1, 'EST-2026-103', 'Andrés', 'Castro Benítez', 'andres.castro@eva64.edu', 'eva64pass', TRUE)
ON DUPLICATE KEY UPDATE email=VALUES(email);

-- 3. Módulos
INSERT INTO modulos (id, codigo, titulo, descripcion, orden, activo) VALUES
(1, 'MOD_ENSAMBLE_64', 'Módulo 1: Ensamblaje de Hardware de 64 Bits', 'Montaje guiado e interactivo de microarquitectura x86-64 paso a paso con validación espacial 3D y riesgo cero.', 1, TRUE),
(2, 'MOD_DIAGNOSTICO_64', 'Módulo 2: Simulación y Diagnóstico de Fallas', 'Detección, aislamiento y resolución práctica de problemas físicos y lógicos basados en síntomas reales.', 2, TRUE)
ON DUPLICATE KEY UPDATE codigo=VALUES(codigo);

-- 4. Pasos del Checklist de Ensamble (12 Pasos)
DELETE FROM pasos_ensamble WHERE modulo_id = 1;

INSERT INTO pasos_ensamble (id, modulo_id, orden_secuencia, codigo_componente, nombre, instruccion, snap_transform_target, tolerancias_validacion, pistas_pedagogicas) VALUES
(1, 1, 1, 'PLACE_MOTHERBOARD', 'Posicionamiento de la Placa Base en la Manta ESD', 'Tome la placa base de la bandeja de desempaque y colóquela centrada sobre la alfombrilla antiestática (ESD Mat) para iniciar el montaje con riesgo cero de descargas.', 
 '{"position": [0.12, 0, 0], "rotation": [0, 0, 0]}', 
 '{"maxDistance": 0.08, "maxAngleDeviationRad": 0.25}',
 '["Haga clic sobre la placa base situada a la derecha para posicionarla en el área de trabajo.", "La alfombrilla azul disipa la electricidad estática antes de manipular microcomponentes sensibles."]'
),
(2, 1, 2, 'CPU_SOCKET_OPEN', 'Apertura de la Palanca del Socket ZIF', 'Antes de manipular el procesador, levante la palanca metálica lateral del Socket AM4 a 90° para liberar los orificios del mecanismo ZIF.', 
 '{"position": [0.07, 0.05, -0.06], "rotation": [1.57, 0, 0]}', 
 '{"maxDistance": 0.05, "maxAngleDeviationRad": 0.25}',
 '["La palanca metálica lateral en el borde derecho desbloquea la placa móvil del socket.", "No intente insertar la CPU con la palanca abajo, podría doblar los pines."]'
),
(3, 1, 3, 'CPU_AM4', 'Instalación de la CPU de 64 bits (AMD Ryzen AM4)', 'Tome el microprocesador por los bordes e insértelo cuidando la alineación del triángulo dorado (Pin 1) con la esquina marcada en el socket.', 
 '{"position": [0.07, 0.022, -0.06], "rotation": [0, 0, 0]}', 
 '{"maxDistance": 0.035, "maxAngleDeviationRad": 0.12}',
 '["El microprocesador x64 solo entra en una única orientación sin aplicar fuerza (Zero Insertion Force).", "Observe el pequeño triángulo dorado en la esquina inferior izquierda.", "Alinee la flecha de la CPU con la marca en relieve del zócalo."]'
),
(4, 1, 4, 'CPU_SOCKET_LOCK', 'Bloqueo Seguro de la Palanca del Socket', 'Baje la palanca de retención y asegúrela debajo de la pestaña plástica para fijar los contactos mecánicos y eléctricos.', 
 '{"position": [0.07, 0.01, -0.06], "rotation": [0, 0, 0]}', 
 '{"maxDistance": 0.03, "maxAngleDeviationRad": 0.20}',
 '["Empuje la palanca hacia abajo hasta que quede nivelada con la placa base.", "Un clic suave confirmará que la placa de pines ha hecho contacto uniforme."]'
),
(5, 1, 5, 'THERMAL_PASTE', 'Aplicación de Compuesto Térmico', 'Aplique una pequeña cantidad de pasta térmica (tamaño de un grano de arroz o gota central) en el difusor térmico integrado (IHS) de la CPU.', 
 '{"position": [0.07, 0.027, -0.06], "rotation": [0, 0, 0]}', 
 '{"maxDistance": 0.04, "maxAngleDeviationRad": 0.50}',
 '["El compuesto térmico rellena las micro-imperfecciones microscópicas entre el metal del IHS y la base del disipador.", "Evite excederse para impedir que la pasta desborde hacia el PCB."]'
),
(6, 1, 6, 'CPU_COOLER', 'Instalación del Disipador y Conexión CPU_FAN', 'Monte el disipador térmico sobre la CPU, ajuste los anclajes y conecte el cable PWM de 4 pines al header rotulado CPU_FAN1.', 
 '{"position": [0.07, 0.065, -0.06], "rotation": [0, 0, 0]}', 
 '{"maxDistance": 0.045, "maxAngleDeviationRad": 0.15}',
 '["Ajuste los tornillos en forma de cruz (patrón en X) para una presión homogénea.", "Recuerde conectar el conector del ventilador en el puerto CPU_FAN1 de la placa base."]'
),
(7, 1, 7, 'RAM_DDR4_SLOT_A2', 'Instalación de Módulo RAM DDR4 (Canal A2)', 'Abra los pestillos del slot DDR4 A2. Alinee la muesca central asimétrica e inserte el módulo hasta escuchar el doble clic.', 
 '{"position": [0.239, 0.065, -0.06], "rotation": [0, 0, 0]}', 
 '{"maxDistance": 0.04, "maxAngleDeviationRad": 0.12}',
 '["Las memorias DDR4 poseen una muesca ligeramente descentrada que impide su conexión invertida.", "Para habilitar Dual Channel óptimo con un módulo, la placa recomienda el slot A2."]'
),
(8, 1, 8, 'RAM_DDR4_SLOT_B2', 'Instalación de Segundo Módulo RAM (Dual Channel B2)', 'Inserte el segundo módulo DDR4 en la ranura B2 para completar la configuración de doble canal simétrico de 128 bits de ancho de banda.', 
 '{"position": [0.283, 0.065, -0.06], "rotation": [0, 0, 0]}', 
 '{"maxDistance": 0.04, "maxAngleDeviationRad": 0.12}',
 '["La arquitectura Dual Channel duplica el ancho de banda teórico de transferencia a 128 bits.", "Asegúrese de que ambos pestillos cierren de forma autónoma con la presión."]'
),
(9, 1, 9, 'SSD_M2_NVME', 'Instalación de SSD NVMe M.2 PCIe 64-bit', 'Inserte la tarjeta SSD M.2 a un ángulo de 30° en la ranura M2_1, bájela y fíjela con el tornillo separador hexagonal.', 
 '{"position": [0.08, 0.02, 0.04], "rotation": [0, 0, 0]}', 
 '{"maxDistance": 0.04, "maxAngleDeviationRad": 0.15}',
 '["El bus PCIe x4 del zócalo M.2 comunica directamente con las líneas de la CPU.", "Ajuste el tornillo sin apretar excesivamente para no arquear la placa PCB del SSD."]'
),
(10, 1, 10, 'GPU_PCIE_X16', 'Instalación de Tarjeta Gráfica en Ranura PCIe x16', 'Inserte la tarjeta gráfica dedicada en la ranura PCIe 3.0/4.0 x16 principal hasta trabar el clip de retención posterior.', 
 '{"position": [0.08, 0.065, 0.12], "rotation": [0, 0, 0]}', 
 '{"maxDistance": 0.05, "maxAngleDeviationRad": 0.10}',
 '["Utilice siempre la primera ranura PCIe x16 conectada a las líneas directas de la CPU.", "Verifique que la chapa posterior quede blindada con Steel Armor."]'
),
(11, 1, 11, 'PSU_ATX_24PIN', 'Conexión de Alimentación Principal ATX 24 Pines', 'Conecte el mazo principal ATX de 24 pines en el lateral derecho de la placa base, verificando el encaje de la pestaña de seguridad.', 
 '{"position": [0.34, 0.03, 0.06], "rotation": [0, 0, 0]}', 
 '{"maxDistance": 0.04, "maxAngleDeviationRad": 0.15}',
 '["Suministra rieles de +12V, +5V, +3.3V y -12V, además de las señales PS_ON# y PWR_OK.", "La pestaña plástica externa previene desconexiones accidentales."]'
),
(12, 1, 12, 'PSU_EPS_8PIN', 'Conexión de Alimentación Auxiliar CPU EPS 12V', 'Conecte el cable de 8 pines (o 4+4) EPS en la esquina superior izquierda cerca de los módulos reguladores de voltaje (VRM).', 
 '{"position": [-0.06, 0.03, -0.26], "rotation": [0, 0, 0]}', 
 '{"maxDistance": 0.04, "maxAngleDeviationRad": 0.15}',
 '["Este cable alimenta directamente el convertidor VRM que nutre de energía precisa al microprocesador.", "Sin este conector auxiliar, el ventilador girará pero el sistema no iniciará el POST."]'
);

-- 5. Escenarios de Diagnóstico de Fallas
DELETE FROM escenarios_diagnostico WHERE modulo_id = 2;

INSERT INTO escenarios_diagnostico (id, modulo_id, codigo, titulo, severidad, sintoma_visible, beep_code, estado_hardware_inicial, solucion_esperada, tiempo_limite_segundos) VALUES
(1, 2, 'SCEN_RAM_FAULT', 'Falla de Arranque: Pantalla Negra y Pitido de Alarma', 'CRITICA', 
 'El usuario enciende el equipo; los ventiladores funcionan al 100%, pero el monitor muestra "Sin Señal". El zumbador piezoeléctrico de la placa emite un código sonoro repetitivo.',
 '1 Largo, 2 Cortos (Error de Inicialización de Memoria RAM)',
 '{"ram_seated": false, "ram_contact_clean": false, "power_connected": true, "gpu_ok": true}',
 '["APAGAR_PSU", "RETIRAR_RAM", "LIMPIAR_CONTACTOS_RAM", "REINSERTAR_RAM_SLOT_A2", "ENCENDER_EQUIPO"]',
 480
),
(2, 2, 'SCEN_NO_POWER', 'Equipo Completamente Inerte (Sin Alimentación)', 'ALTA',
 'Al pulsar el botón de encendido frontal, la computadora no responde: ningún ventilador gira, no hay luces LED ni sonido alguno.',
 'Sin sonido (Inerte)',
 '{"psu_switch_on": false, "atx_24pin_connected": false, "power_cable_plugged": true}',
 '["CONECTAR_ATX_24PIN", "ACTIVAR_SWITCH_PSU", "PULSAR_BOTON_POWER"]',
 360
),
(3, 2, 'SCEN_CMOS_CORRUPT', 'Bucle Infinito de Reinicio (Boot Loop tras overclock erróneo)', 'MEDIA',
 'El equipo inicia durante 3 segundos, se apaga de golpe y vuelve a encenderse indefinidamente sin llegar a cargar la BIOS ni el cargador de arranque.',
 'Pitido continuo corto intermitente',
 '{"cmos_corrupted": true, "jumper_clrtc": "NORMAL", "battery_voltage": 3.1}',
 '["DESCONECTAR_ENERGIA", "COLOCAR_JUMPER_CLRTC_CLEAR", "ESPERAR_10_SEGUNDOS", "RETORNAR_JUMPER_NORMAL", "ENCENDER_EQUIPO"]',
 420
),
(4, 2, 'SCEN_THERMAL_SHUTDOWN', 'Apagado Repentino a los 30 Segundos de Carga', 'CRITICA',
 'La máquina inicia correctamente el sistema operativo de 64 bits, pero tras 20-30 segundos se apaga repentinamente para proteger el hardware.',
 'Sin sonido de error inicial, pero el LED CPU de la placa destella en rojo',
 '{"cpu_fan_plugged": false, "cpu_temp_celsius": 98.5, "thermal_paste_present": true}',
 '["VERIFICAR_HEADER_FAN", "CONECTAR_CABLE_CPU_FAN", "REINICIAR_SISTEMA"]',
 300
);
