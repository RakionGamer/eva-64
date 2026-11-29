// frontend/src/data/hardwareCatalog.js
// Catálogo técnico y pedagógico de componentes de arquitectura de 64 bits (EVA 64)

export const HARDWARE_CATALOG = {
  MOTHERBOARD_ATX: {
    id: 'MOTHERBOARD_ATX',
    name: 'Placa Base ATX (Socket AM4 / B550)',
    category: 'Placa Principal',
    shortDesc: 'Circuito impreso multicapa que interconecta el procesador, memoria, almacenamiento y tarjetas de expansión mediante buses de alta velocidad.',
    bit64Role: 'Coordina las líneas de datos de 64 bits entre la CPU y los controladores PCIe/SATA/USB, gestionando el firmware UEFI de 64 bits.',
    specs: 'Factor ATX · Chipset B550 · Buses PCIe 4.0 · VRM Digital'
  },
  CPU_SOCKET_OPEN: {
    id: 'CPU_SOCKET_OPEN',
    name: 'Zócalo AM4 (Mecanismo ZIF)',
    category: 'Interfaz de Procesador',
    shortDesc: 'Socket de Fuerza de Inserción Nula (ZIF) con 1331 contactos y palanca metálica lateral para fijar el procesador sin doblar pines.',
    bit64Role: 'Asegura el contacto eléctrico preciso de los pines de datos, direcciones de memoria y alimentación hacia el microprocesador x86-64.',
    specs: '1331 Pines PGA · Retención por palanca 90°'
  },
  CPU_SOCKET_LOCK: {
    id: 'CPU_SOCKET_LOCK',
    name: 'Zócalo AM4 (Mecanismo ZIF)',
    category: 'Interfaz de Procesador',
    shortDesc: 'Socket de Fuerza de Inserción Nula (ZIF) con 1331 contactos y palanca metálica lateral para fijar el procesador sin doblar pines.',
    bit64Role: 'Asegura el contacto eléctrico preciso de los pines de datos, direcciones de memoria y alimentación hacia el microprocesador x86-64.',
    specs: '1331 Pines PGA · Retención por palanca 90°'
  },
  CPU_AM4: {
    id: 'CPU_AM4',
    name: 'Microprocesador AMD Ryzen (x86-64)',
    category: 'Unidad Central de Proceso',
    shortDesc: 'Cerebro del computador encargado de ejecutar instrucciones aritméticas, lógicas y de control del sistema operativo.',
    bit64Role: 'Opera con registros internos de 64 bits, permitiendo direccionar más de 4 GB de RAM y procesar instrucciones complejas en un ciclo.',
    specs: 'Arquitectura x86-64 · 64-bit Registers · Pin 1 (Triángulo Dorado)'
  },
  THERMAL_PASTE: {
    id: 'THERMAL_PASTE',
    name: 'Compuesto Térmico (Pasta Térmica)',
    category: 'Gestión Térmica',
    shortDesc: 'Material de alta conductividad térmica que elimina las micro-bolsas de aire entre el difusor de la CPU (IHS) y la base del disipador.',
    bit64Role: 'Evita el estrangulamiento térmico (Thermal Throttling) cuando el procesador de 64 bits trabaja bajo cargas intensivas.',
    specs: 'Conductividad > 8.5 W/m·K · No conductiva eléctricamente'
  },
  CPU_COOLER: {
    id: 'CPU_COOLER',
    name: 'Disipador Wraith Stealth + Conector CPU_FAN1',
    category: 'Refrigeración Activa',
    shortDesc: 'Bloque de aluminio con ventilador PWM que absorbe y expulsa el calor generado por el procesador mediante flujo de aire forzado.',
    bit64Role: 'Mantiene la temperatura operativa segura (< 80°C) y reporta las RPM a la placa base mediante el cabezal PWM de 4 pines.',
    specs: 'Cabezal PWM 4-Pin (CPU_FAN1) · Anclaje en cruz'
  },
  RAM_DDR4_SLOT_A2: {
    id: 'RAM_DDR4_SLOT_A2',
    name: 'Memoria RAM DDR4 (Canal A2)',
    category: 'Memoria Principal Volátil',
    shortDesc: 'Almacena temporalmente los programas y datos en ejecución para acceso ultrarrápido del procesador; posee muesca asimétrica anti-error.',
    bit64Role: 'Cada módulo DDR4 provee un bus de datos de 64 bits de ancho; al combinarse en Dual Channel alcanza 128 bits.',
    specs: 'DDR4 DIMM 288 Pines · Muesca asimétrica · Bus 64-bit'
  },
  RAM_DDR4_SLOT_B2: {
    id: 'RAM_DDR4_SLOT_B2',
    name: 'Memoria RAM DDR4 (Dual Channel B2)',
    category: 'Memoria Principal Volátil',
    shortDesc: 'Segundo módulo de memoria emparejado con el canal A2 para duplicar el ancho de banda de transferencia hacia la CPU.',
    bit64Role: 'Habilita el modo Dual Channel simétrico (128 bits totales), optimizando el rendimiento de aplicaciones y sistemas de 64 bits.',
    specs: 'Dual Channel 128-bit · Ranura B2 pareada con A2'
  },
  SSD_M2_NVME: {
    id: 'SSD_M2_NVME',
    name: 'Unidad SSD M.2 NVMe PCIe',
    category: 'Almacenamiento No Volátil',
    shortDesc: 'Disco de estado sólido compacto conectado directamente a la placa base sin cables, ofreciendo velocidades de lectura muy superiores al SATA.',
    bit64Role: 'Se comunica mediante 4 líneas PCIe directas con la CPU de 64 bits usando el protocolo NVMe de baja latencia.',
    specs: 'Factor M.2 2280 · Protocolo NVMe · Bus PCIe Gen4 x4'
  },
  GPU_PCIE_X16: {
    id: 'GPU_PCIE_X16',
    name: 'Tarjeta Gráfica Dedicada (PCIe x16)',
    category: 'Procesamiento Gráfico',
    shortDesc: 'Procesador paralelo especializado en renderizado 3D, aceleración visual y cómputo masivo, montado en la ranura blindada PCIe x16.',
    bit64Role: 'Utiliza 16 líneas PCIe de alta velocidad y direccionamiento de memoria de 64 bits (Resizable BAR) para transferir texturas y buffers.',
    specs: 'Interfaz PCIe 4.0 x16 · Blindaje Steel Armor'
  },
  MOUNT_PSU: {
    id: 'MOUNT_PSU',
    name: 'Fuente de Poder ATX 650W (80+ Gold)',
    category: 'Suministro Eléctrico',
    shortDesc: 'Convierte la corriente alterna (AC) del tomacorriente en corriente continua regulada (+12V, +5V, +3.3V) para todo el computador.',
    bit64Role: 'Garantiza estabilidad de voltaje con bajo rizado eléctrico, indispensable para la precisión lógica de transistores de 64 bits.',
    specs: '650W · Certificación 80 PLUS Gold · Rieles +12V/+5V/+3.3V'
  },
  PSU_ATX_24PIN: {
    id: 'PSU_ATX_24PIN',
    name: 'Conector Principal ATX 24 Pines',
    category: 'Cableado de Energía',
    shortDesc: 'Mazo principal que alimenta los circuitos lógicos de la placa madre, ranuras PCIe, memoria RAM y señales de encendido (PS_ON#).',
    bit64Role: 'Entrega los rieles +3.3V, +5V y +12V junto con la señal PWR_OK que autoriza a la CPU a iniciar el proceso POST.',
    specs: '24 Pines · Señales PS_ON# y PWR_OK'
  },
  PSU_EPS_8PIN: {
    id: 'PSU_EPS_8PIN',
    name: 'Conector Auxiliar CPU EPS 12V (8 Pines)',
    category: 'Cableado de Energía CPU',
    shortDesc: 'Cable dedicado de 12V ubicado en la esquina superior de la placa base para alimentar directamente las fases VRM del procesador.',
    bit64Role: 'Sin este conector, los ventiladores giran pero el procesador de 64 bits no recibe potencia para arrancar ni ejecutar el POST.',
    specs: '8 Pines (4+4) +12V · Alimentación directa a VRM'
  },
  CHIPSET_B550: {
    id: 'CHIPSET_B550',
    name: 'Chipset B550 (Puente de E/S)',
    category: 'Controlador de Placa',
    shortDesc: 'Circuito integrado bajo disipador pasivo que gestiona puertos USB, SATA, audio, red y ranuras PCIe secundarias.',
    bit64Role: 'Amplía la conectividad del sistema comunicándose con el procesador de 64 bits a través de un enlace dedicado.',
    specs: 'Disipación Pasiva · Controlador I/O SATA/USB/LAN'
  },
  CMOS_BATTERY: {
    id: 'CMOS_BATTERY',
    name: 'Pila CMOS (CR2032 3V) y Jumper CLRTC',
    category: 'Respaldo BIOS/UEFI',
    shortDesc: 'Batería de litio que mantiene energizada la memoria CMOS con la hora del sistema y la configuración del firmware UEFI.',
    bit64Role: 'Permite conservar o restablecer parámetros críticos de arranque de 64 bits, perfiles XMP de RAM y orden de boot.',
    specs: 'Litio 3.0V CR2032 · Reset mediante Jumper CLRTC'
  }
};

export function getCatalogItem(code) {
  return HARDWARE_CATALOG[code] || null;
}
