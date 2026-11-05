# EVA 64: Entorno Virtual de Aprendizaje para la Simulación de Ensamblaje y Diagnóstico en Arquitecturas de 64 Bits

Sistema interactivo web 3D desarrollado como requerimiento de titulación para la carrera de **Ingeniería en Informática**, fundamentado en los principios de **Edumática**, andamiaje cognitivo (*scaffolding*) y experimentación bajo el paradigma de **"riesgo cero"** (*Zero-Risk Simulation*).

---

## 1. Arquitectura General del Sistema

```
                   [ Navegador Web del Estudiante / Docente ]
                                      │
            ┌─────────────────────────┴─────────────────────────┐
            ▼                                                   ▼
┌───────────────────────────────┐               ┌───────────────────────────────┐
│       CAPA VISUAL 2D          │               │      MOTOR GRÁFICO 3D         │
│  - React 19 (Componentes UI)  │◄─────────────►│  - Three.js / WebGL           │
│  - Zustand State Engine       │  Sincroniza   │  - @react-three/fiber         │
│  - Web Audio API (Beep Codes) │  Estados en   │  - @react-three/drei          │
│  - Checklist & Telemetría     │  Tiempo Real  │  - Validación Snap-to-Socket  │
└───────────────────────────────┘               └───────────────────────────────┘
            │                                                   │
            └─────────────────────────┬─────────────────────────┘
                                      ▼
                        [ API RESTful (Express.js) ]
                                      │
                                      ▼
                      [ Base de Datos MySQL 8.0 / InnoDB ]
                     - Roles, Usuarios, Pasos, Escenarios
                     - Sesiones de Ensamble y Diagnóstico
                     - Vistas Analíticas para el Panel Docente
```

---

## 2. Módulos Implementados

### Módulo 1: Ensamblaje Guiado Paso a Paso (Snap-to-Socket)
- **Visualizador 3D Interactivo:** Inspección 360°, paneo y zoom en componentes de arquitectura de 64 bits sobre una mesa con manta antiestática ESD y retícula milimétrica.
- **Validación Mecánica Espacial (Snap-to-Socket):**
  - **Palanca ZIF del Socket AM4:** Exige levantar la palanca a 90° antes de admitir la CPU; impide montar el procesador con la palanca abajo para prevenir el doblado de pines.
  - **Identificación de Pin 1:** Marca triangular dorada en la esquina del silicio alineada con la serigrafía del zócalo.
  - **Pasta Térmica:** Dispensado homogéneo sobre el difusor térmico (IHS) antes de fijar el disipador.
  - **Refrigeración PWM:** Instalación del disipador circular Wraith con aspas giratorias animadas e interconexión al cabezal `CPU_FAN1`.
  - **Memorias DDR4 Dual Channel:** Mecanismo interactivo de apertura de seguros en los slots A2 y B2; muesca asimétrica anti-inversión y bus ampliado de 128 bits.
  - **SSD M.2 NVMe PCIe:** Montaje en ángulo de 30° fijado con tornillo separador.
  - **Tarjeta Gráfica PCIe 4.0 x16:** Encaje en el primer puerto con líneas directas del microprocesador.
  - **Alimentación Eléctrica:** Cable ATX de 24 pines y cable auxiliar EPS 12V de 8 pines para las fases VRM.
- **Checklist Secuencial Obligatorio:** Bloqueo dinámico de etapas posteriores hasta la verificación del paso en curso.

### Módulo 2: Simulación y Diagnóstico de Averías (Troubleshooting)
- **Escenarios de Fallas Reales:**
  1. *Falla de Inicialización RAM (1 Beep Largo, 2 Cortos):* Pantalla negra ("Sin Señal"), bucle de reinicio por suciedad u óxido en pistas doradas.
  2. *Equipo Completamente Inerte (Sin Alimentación):* Cable ATX de 24 pines suelto e interruptor de la fuente en estado OFF.
  3. *Bucle de Reinicio Infinito (Boot Loop por BIOS corrupta):* Restablecimiento seguro mediante puenteado del Jumper CLRTC (Clear CMOS).
  4. *Apagado Repentino por Corte Térmico (30s):* Desconexión del ventilador en el puerto `CPU_FAN1` y protección térmica del silicio.
- **Banco de Herramientas Interactivas:**
  - Multímetro Digital con lectura de voltajes (+12.08V, +5.0V, 0.00V).
  - Spray limpiador de contactos dieléctrico / isopropílico.
  - Manipulación de jumpers de la BIOS.
  - Extracción y reinserción de módulos de memoria.
  - Sintetizador procedural de Beep Codes de la BIOS (Web Audio API a 880 Hz).
  - Interruptor maestro de fuente e interruptor frontal de encendido del chasis.
- **Prevención de Riesgo Físico (Riesgo Cero):** Alertas pedagógicas críticas ante maniobras peligrosas (ej. retirar memorias con la fuente encendida).

### Módulo 3: Métricas de Evaluación y Panel de Gestión Docente
- **Algoritmo Pedagógico de Calificación:**
  $$\text{Puntaje} = \max\left(10, \; 100 - (\text{Intentos Fallidos} \times 5.5) - (\text{Pistas Usadas} \times 3.5) - \text{Penalización Tiempo}\right)$$
  - Conversión a Escala de Estrellas (1 a 5 estrellas):
    - **5 Estrellas:** $\ge 90$ puntos (Excelente competencia técnica).
    - **4 Estrellas:** $78 - 89$ puntos (Buen desempeño procedimental).
    - **3 Estrellas:** $65 - 77$ puntos (Aceptable; requiere práctica).
    - **2 Estrellas:** $50 - 64$ puntos (Dificultades en secuencias mecánicas).
    - **1 Estrella:** $< 50$ puntos (Refuerzo conceptual necesario).
- **Panel Docente en Tiempo Real:**
  - Conexión directa a MySQL (`vista_monitoreo_docente`).
  - Matriz de estudiantes: nombre, matrícula, sesiones de ensamble completadas, promedio de calificación, estrellas promedio, fallos en snap y diagnósticos superados.
  - Filtro interactivo de búsqueda de alumnos.

---

## 3. Estructura del Proyecto

```text
blender/
├── backend/
│   ├── database/
│   │   ├── db.js             # Conector MySQL con fallback autónomo en memoria
│   │   ├── migrate.js        # Script de migración automática
│   │   ├── schema.sql        # DDL completo MySQL 8.0 (Tablas, Índices y Vistas)
│   │   └── seed.sql          # Datos iniciales de prueba (Alumnos, Docente, Pasos, Averías)
│   ├── routes/
│   │   ├── assembly.js       # Endpoints /api/ensamble
│   │   ├── auth.js           # Endpoints /api/auth
│   │   ├── diagnostics.js    # Endpoints /api/diagnostico
│   │   └── metrics.js        # Endpoints /api/metricas
│   ├── package.json
│   ├── server.js             # Servidor Express.js (Puerto 4000)
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js     # Cliente Fetch a la API RESTful
│   │   ├── components/
│   │   │   ├── 3d/
│   │   │   │   ├── HardwareParts.jsx    # Modelado procedural PBR 3D de piezas x64
│   │   │   │   ├── InteractiveScene.jsx # Canvas Three.js, Luces de estudio y Órbita
│   │   │   │   ├── Motherboard.jsx       # Placa base ATX con palanca ZIF y slots interactivos
│   │   │   │   └── Workbench.jsx         # Mesa de laboratorio y manta ESD
│   │   │   └── ui/
│   │   │       ├── AssemblyHUD.jsx       # Checklist secuencial, alertas y modal de 5 estrellas
│   │   │       ├── DiagnosticsPanel.jsx  # Herramientas virtuales, multímetro y beep codes
│   │   │       ├── Navbar.jsx            # Navegación y selector de roles (Estudiante/Docente)
│   │   │       └── TeacherDashboard.jsx  # Tabla relacional y KPIs analíticos docentes
│   │   ├── store/
│   │   │   ├── useAssemblyStore.js       # Máquina de estados de ensamble y Snap-to-Socket
│   │   │   ├── useAuthStore.js           # Sesión del usuario y conmutación de rol
│   │   │   └── useDiagnosticsStore.js    # Lógica de resolución de averías
│   │   ├── utils/
│   │   │   └── soundEffects.js          # Síntesis Web Audio API (Clicks, latches, beeps)
│   │   ├── App.jsx
│   │   ├── index.css                    # Sistema de diseño UI oscuro para laboratorio
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── package.json
├── start-all.js              # Ejecución simultánea de Frontend y Backend
└── README.md
```

---

## 4. Guía de Ejecución

### Requisitos Previos
- **Node.js:** v18.0 o superior (verificado con v24.14).
- **MySQL Server:** v8.0 o superior (ejecutándose en `localhost:3306`). *Nota: Si no se detecta MySQL, el backend inicia automáticamente en modo de simulación en memoria sin detener la ejecución*.

### Paso 1: Migrar la Base de Datos MySQL
Ejecute la creación del esquema y datos iniciales:
```bash
npm run migrate
```
*Salida esperada:*
```text
[MIGRATION] Ejecutando migración de esquema y datos semilla en MySQL...
[MIGRATION] Creando base de datos y tablas...
[MIGRATION] Tablas creadas con éxito.
[MIGRATION] Insertando datos semilla...
[MIGRATION] Datos semilla insertados con éxito.
[MIGRATION] Migración completada exitosamente.
```

### Paso 2: Iniciar el Sistema Completo
Para arrancar el backend y el frontend simultáneamente:
```bash
npm start
```
O de manera individual en terminales separadas:
- **Terminal 1 (Backend Express):** `npm run backend` (http://localhost:4000)
- **Terminal 2 (Frontend Vite):** `npm run frontend` (http://localhost:5173)

Abra su navegador en **`http://localhost:5173`** para interactuar con la plataforma.
