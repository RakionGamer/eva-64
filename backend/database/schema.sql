-- =============================================================================
-- SISTEMA EVA 64 - ESQUEMA DE BASE DE DATOS RELACIONAL (MySQL 8.0+)
-- Proyecto: Entorno Virtual de Aprendizaje para la simulación de ensamblaje
--           y diagnóstico de fallas en arquitecturas de 64 bits.
-- =============================================================================

CREATE DATABASE IF NOT EXISTS eva64_db 
    CHARACTER SET utf8mb4 
    COLLATE utf8mb4_unicode_ci;

USE eva64_db;

-- 1. Catálogo de Roles del Sistema
CREATE TABLE IF NOT EXISTS roles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL UNIQUE COMMENT 'ESTUDIANTE, DOCENTE, ADMINISTRADOR',
    descripcion VARCHAR(255) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Usuarios del Sistema
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    rol_id INT NOT NULL,
    identificador_academico VARCHAR(30) NOT NULL UNIQUE COMMENT 'Matrícula, RUT o Cédula',
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_usuarios_roles FOREIGN KEY (rol_id) REFERENCES roles(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 3. Módulos de Aprendizaje
CREATE TABLE IF NOT EXISTS modulos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(50) NOT NULL UNIQUE,
    titulo VARCHAR(120) NOT NULL,
    descripcion TEXT NULL,
    orden INT NOT NULL DEFAULT 1,
    activo BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB;

-- 4. Pasos Preconfigurados del Checklist de Ensamble
CREATE TABLE IF NOT EXISTS pasos_ensamble (
    id INT AUTO_INCREMENT PRIMARY KEY,
    modulo_id INT NOT NULL,
    orden_secuencia INT NOT NULL,
    codigo_componente VARCHAR(80) NOT NULL,
    nombre VARCHAR(120) NOT NULL,
    instruccion TEXT NOT NULL,
    snap_transform_target JSON NOT NULL COMMENT 'Vector3 posición y cuaternión objetivo en 3D',
    tolerancias_validacion JSON NOT NULL COMMENT 'Distancia y ángulo de desviación tolerada',
    pistas_pedagogicas JSON NOT NULL COMMENT 'Array ordenado de pistas contextuales',
    CONSTRAINT fk_pasos_modulo FOREIGN KEY (modulo_id) REFERENCES modulos(id) ON DELETE CASCADE,
    UNIQUE KEY uq_modulo_orden (modulo_id, orden_secuencia)
) ENGINE=InnoDB;

-- 5. Sesiones Globales de Ensamble
CREATE TABLE IF NOT EXISTS sesiones_ensamble (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    estado ENUM('EN_PROGRESO', 'COMPLETADO', 'ABANDONADO') DEFAULT 'EN_PROGRESO',
    tiempo_total_segundos INT DEFAULT 0,
    total_intentos_fallidos INT DEFAULT 0,
    total_pistas_usadas INT DEFAULT 0,
    puntaje_final DECIMAL(5,2) DEFAULT 0.00,
    calificacion_estrellas TINYINT UNSIGNED DEFAULT 0,
    fecha_inicio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_fin TIMESTAMP NULL,
    KEY idx_sesiones_ensamble_usuario (usuario_id, estado),
    CONSTRAINT fk_sesion_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. Detalle Paso a Paso de Ensamble (Métricas Granulares)
CREATE TABLE IF NOT EXISTS detalles_paso_ensamble (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sesion_ensamble_id INT NOT NULL,
    paso_id INT NOT NULL,
    tiempo_segundos INT DEFAULT 0,
    intentos_fallidos INT DEFAULT 0,
    pistas_solicitadas INT DEFAULT 0,
    completado BOOLEAN DEFAULT FALSE,
    timestamp_fin TIMESTAMP NULL,
    KEY idx_detalles_paso_sesion (sesion_ensamble_id),
    CONSTRAINT fk_detalle_sesion FOREIGN KEY (sesion_ensamble_id) REFERENCES sesiones_ensamble(id) ON DELETE CASCADE,
    CONSTRAINT fk_detalle_paso FOREIGN KEY (paso_id) REFERENCES pasos_ensamble(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- 7. Catálogo de Escenarios de Diagnóstico de Averías
CREATE TABLE IF NOT EXISTS escenarios_diagnostico (
    id INT AUTO_INCREMENT PRIMARY KEY,
    modulo_id INT NOT NULL,
    codigo VARCHAR(60) NOT NULL UNIQUE,
    titulo VARCHAR(150) NOT NULL,
    severidad ENUM('BAJA', 'MEDIA', 'CRITICA') DEFAULT 'MEDIA',
    sintoma_visible TEXT NOT NULL,
    beep_code VARCHAR(100) NULL,
    estado_hardware_inicial JSON NOT NULL,
    solucion_esperada JSON NOT NULL,
    tiempo_limite_segundos INT DEFAULT 600,
    CONSTRAINT fk_escenario_modulo FOREIGN KEY (modulo_id) REFERENCES modulos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 8. Sesiones y Resultados de Diagnóstico
CREATE TABLE IF NOT EXISTS sesiones_diagnostico (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    escenario_id INT NOT NULL,
    estado ENUM('EN_PROGRESO', 'EXITO', 'FALLO_TIEMPO', 'FALLO_ACCION') DEFAULT 'EN_PROGRESO',
    tiempo_resolucion_segundos INT DEFAULT 0,
    intentos_fallidos INT DEFAULT 0,
    pistas_usadas INT DEFAULT 0,
    herramientas_empleadas JSON NULL,
    puntaje_obtenido DECIMAL(5,2) DEFAULT 0.00,
    calificacion_estrellas TINYINT UNSIGNED DEFAULT 0,
    retroalimentacion_docente TEXT NULL,
    fecha_inicio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_fin TIMESTAMP NULL,
    KEY idx_sesiones_diag_usuario (usuario_id, estado),
    CONSTRAINT fk_diag_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    CONSTRAINT fk_diag_escenario FOREIGN KEY (escenario_id) REFERENCES escenarios_diagnostico(id) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Vista para el Dashboard Docente
CREATE OR REPLACE VIEW vista_monitoreo_docente AS
SELECT 
    u.id AS usuario_id,
    u.identificador_academico,
    CONCAT(u.apellidos, ', ', u.nombres) AS estudiante,
    u.email,
    COUNT(DISTINCT se.id) AS sesiones_ensamble_completadas,
    COALESCE(AVG(se.puntaje_final), 0) AS promedio_puntaje_ensamble,
    COALESCE(AVG(se.calificacion_estrellas), 0) AS promedio_estrellas_ensamble,
    COALESCE(SUM(se.total_intentos_fallidos), 0) AS total_errores_ensamble,
    COUNT(DISTINCT sd.id) AS sesiones_diagnostico_completadas,
    COALESCE(AVG(sd.puntaje_obtenido), 0) AS promedio_puntaje_diag
FROM usuarios u
LEFT JOIN sesiones_ensamble se ON u.id = se.usuario_id AND se.estado = 'COMPLETADO'
LEFT JOIN sesiones_diagnostico sd ON u.id = sd.usuario_id AND sd.estado = 'EXITO'
WHERE u.rol_id = 1
GROUP BY u.id, u.identificador_academico, u.apellidos, u.nombres, u.email;
