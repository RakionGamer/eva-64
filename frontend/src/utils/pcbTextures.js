// frontend/src/utils/pcbTextures.js
// Generador procedural de texturas industriales hiperrealistas para EVA 64
// Placa Base, Socket AM4, Microprocesador x64, RAM DDR4, GPU, PSU y SSD NVMe
import * as THREE from 'three';

let pcbTextureCache = null;
let socketTextureCache = null;
let cpuTextureCache = null;
let ramTextureCache = null;
let psuTextureCache = null;
let gpuTextureCache = null;
let ssdTextureCache = null;

/**
 * Genera la textura hiperrealista del PCB de la Placa Base (2048x2048)
 * con serigrafía nítida, buses de datos en cobre brillante, microvías,
 * pistas en serpentina (length-matching), zonas de aislamiento y serigrafía industrial.
 */
export function getPcbTexture() {
  if (pcbTextureCache) return pcbTextureCache;

  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');

  // 1. Sustrato FR-4 con máscara antisoldante negro grafito mate satinado
  ctx.fillStyle = '#0a0e17';
  ctx.fillRect(0, 0, 2048, 2048);

  // Patrón sutil de tejido de fibra de vidrio de alta densidad
  ctx.strokeStyle = 'rgba(25, 33, 50, 0.4)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 2048; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 2048);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(2048, i);
    ctx.stroke();
  }

  // Franjas decorativas de camuflaje tecnológico / gaming (estilo ASUS TUF / AORUS)
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.moveTo(0, 400);
  ctx.lineTo(800, 2048);
  ctx.lineTo(600, 2048);
  ctx.lineTo(0, 800);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(600, 0);
  ctx.lineTo(2048, 1448);
  ctx.lineTo(2048, 1700);
  ctx.lineTo(350, 0);
  ctx.fill();

  // 2. BUSES DE DATOS DE COBRE BRILLANTE Y ORO (CPU <-> RAM)
  // Serpentine Length Matching Traces (Pistas con curvas de retardo para sincronía DDR4)
  const cpuSocketX = 660;
  const cpuSocketY = 820;
  const ramStartX = 1380;

  ctx.lineWidth = 6; // Grosor robusto para visualización a cualquier distancia
  for (let i = 0; i < 32; i++) {
    const y = 460 + i * 24;
    const isGold = i % 4 === 0;
    ctx.strokeStyle = isGold ? '#f59e0b' : '#38bdf8'; // Cobre oro o bus cyan

    ctx.beginPath();
    ctx.moveTo(cpuSocketX + 160, y);
    ctx.lineTo(cpuSocketX + 260 + (i % 5) * 20, y);
    // Curvas en serpentina reales para ajuste de retardo de reloj en picosegundos
    ctx.lineTo(cpuSocketX + 310 + (i % 5) * 20, y + (i % 2 === 0 ? 18 : -18));
    ctx.lineTo(cpuSocketX + 360 + (i % 5) * 20, y);
    ctx.lineTo(ramStartX - 100, y);
    ctx.lineTo(ramStartX, y);
    ctx.stroke();

    // Micro-vías con anillo bañado en oro y centro de orificio
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(cpuSocketX + 160, y, 5, 0, Math.PI * 2);
    ctx.arc(ramStartX - 15, y, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(cpuSocketX + 160, y, 2.5, 0, Math.PI * 2);
    ctx.arc(ramStartX - 15, y, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. BUS PCIe 4.0 (16 pares diferenciales de datos CPU -> Ranura Gráfica x16)
  ctx.lineWidth = 5;
  const pcieSlotY = 1440;
  for (let i = 0; i < 16; i++) {
    const x = 500 + i * 26;
    ctx.strokeStyle = i % 2 === 0 ? '#38bdf8' : '#0284c7'; // Pares diferenciales PCIe
    ctx.beginPath();
    ctx.moveTo(x, cpuSocketY + 220);
    ctx.lineTo(x, pcieSlotY - 160);
    ctx.lineTo(x + (i < 8 ? -50 : 50), pcieSlotY - 60);
    ctx.lineTo(x + (i < 8 ? -50 : 50), pcieSlotY);
    ctx.stroke();

    // Vías de paso pasante blindadas
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(x, cpuSocketY + 220, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(x, cpuSocketY + 220, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. PLANO DE POTENCIA VRM (Cobre masivo de alta corriente hacia la CPU)
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#d97706'; // Cobre macizo de potencia
  for (let i = 0; i < 10; i++) {
    const x = 320 + i * 40;
    ctx.beginPath();
    ctx.moveTo(x, 260);
    ctx.lineTo(x, 560);
    ctx.stroke();

    // Pads soldados SMD de los MOSFETs y Choques
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x - 12, 380, 24, 16);
    ctx.fillRect(x - 12, 490, 24, 16);
  }

  // 5. LÍNEA AISLANTE DE AUDIO SEPARADO (AUDIO PCB ISOLATION SHIELD)
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 8;
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 15;
  ctx.beginPath();
  ctx.moveTo(80, 1020);
  ctx.lineTo(320, 1220);
  ctx.lineTo(320, 1860);
  ctx.lineTo(60, 1980);
  ctx.stroke();
  ctx.shadowBlur = 0; // Restaurar sombra

  // 6. REDES DE CONDENSADORES SMD Y RESISTENCIAS DE MONTAJE SUPERFICIAL
  ctx.fillStyle = '#94a3b8';
  for (let r = 0; r < 80; r++) {
    const rx = 180 + Math.random() * 1680;
    const ry = 180 + Math.random() * 1680;
    // Evitar socket y ranuras
    if (rx > 500 && rx < 950 && ry > 650 && ry < 1050) continue;
    if (rx > 1300 && rx < 1550 && ry > 400 && ry < 1200) continue;
    if (rx > 350 && rx < 1000 && ry > 1400 && ry < 1500) continue;

    ctx.fillRect(rx, ry, 16, 8);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(rx, ry, 4, 8);
    ctx.fillRect(rx + 12, ry, 4, 8);
    ctx.fillStyle = '#94a3b8';
  }

  // 7. LOS 9 ORIFICIOS DE FIJACIÓN ATX CON ANILLOS DORADOS DE POLIGONO ESTRELLA
  const standoffs = [
    [100, 100], [1024, 100], [1948, 100],
    [100, 1024], [1024, 1024], [1948, 1024],
    [100, 1948], [1024, 1948], [1948, 1948]
  ];

  standoffs.forEach(([x, y]) => {
    // Anillo exterior de cobre
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(x, y, 32, 0, Math.PI * 2);
    ctx.stroke();

    // Dientes metálicos de soldadura de puesta a tierra chasis
    ctx.fillStyle = '#fbbf24';
    for (let a = 0; a < 12; a++) {
      const ang = (a * Math.PI) / 6;
      ctx.fillRect(x + Math.cos(ang) * 40 - 4, y + Math.sin(ang) * 40 - 4, 8, 8);
    }

    // Perforación circular interna oscura
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);
    ctx.fill();
  });

  // 8. SERIGRAFÍA INDUSTRIAL NÍTIDA Y DE ALTO CONTRASTE (BLANCO BRILLANTE)
  ctx.textAlign = 'left';

  // Título de la Placa Base
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 52px "Arial Black", sans-serif';
  ctx.fillText('EVA-64 B550 GAMING PRO', 420, 180);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('AMD AM4 ARCHITECTURE • PCIe 4.0 READY • 64-BIT DUAL CHANNEL', 420, 224);

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('MILITARY-GRADE ALLOY VRM • 10+2 DIGITAL POWER PHASES', 420, 256);

  // Rótulos de Puertos y Componentes
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px monospace';

  // CPU y Socket
  ctx.fillText('◄ CPU_FAN1 (PWM)', 680, 560);
  ctx.fillText('◄ CPU_OPT', 880, 560);
  ctx.fillText('SOCKET AM4 (1331 PGA)', 540, 640);

  // Memorias RAM
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('DDR4 DUAL CHANNEL (128-BIT BUS) ►', 1260, 410);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('DIMM_A1 [64-bit]', 1280, 445);
  ctx.fillStyle = '#f59e0b';
  ctx.fillText('DIMM_A2 [FIRST] ★', 1280, 470);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('DIMM_B1 [64-bit]', 1280, 495);
  ctx.fillStyle = '#f59e0b';
  ctx.fillText('DIMM_B2 [FIRST] ★', 1280, 520);

  // Ranuras PCIe
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('◄ PCIe 4.0 x16 (STEEL ARMOR DIRECT CPU BUS)', 440, 1400);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px monospace';
  ctx.fillText('PCIe 3.0 x1 (CHIPSET LINK)', 440, 1560);
  ctx.fillText('PCIe 3.0 x4 (EXPANSION)', 440, 1680);

  // M.2 NVMe
  ctx.fillStyle = '#10b981';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('M.2 PCIe GEN 4 x4 (UP TO 64Gb/s)', 520, 1240);

  // Conectores de Potencia
  ctx.fillStyle = '#f59e0b';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('CPU EPS 12V (8-PIN)', 280, 90);
  ctx.fillText('ATX 24-PIN POWER', 1700, 840);

  // Front Panel y CMOS
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px monospace';
  ctx.fillText('CLR_CMOS [1-2 NORMAL | 2-3 CLEAR]', 1180, 1780);
  ctx.fillText('F_PANEL [PWR_SW | RESET | HDD_LED]', 1520, 1980);
  ctx.fillText('SATA 6Gb/s [1] [2] [3] [4]', 1750, 1540);

  // Audio Realtek
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('REALTEK ALC1200 8-CH HD AUDIO', 80, 1150);

  // Marca de advertencia ESD en el borde
  ctx.fillStyle = '#f59e0b';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('⚠️ ESD SENSITIVE WORKSPACE • AM4 64-BIT SIMULATOR • PRO-SERIES', 460, 2010);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  pcbTextureCache = texture;
  return texture;
}

/**
 * Genera la textura del zócalo AMD Socket AM4 con 1331 contactos dorados y serigrafía Foxconn
 */
export function getSocketAm4Texture() {
  if (socketTextureCache) return socketTextureCache;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Marco exterior de plástico termoresistente marfil claro
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 1024, 1024);

  // Bisel interior
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(35, 35, 954, 954);

  // Placa ZIF deslizable oscura con orificios micro-PGA
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(80, 80, 864, 864);

  // Cuadrado vacío central (Keepout zone AM4)
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(435, 435, 154, 154);

  // Matriz de micro-orificios PGA 1331 con contacto dorado interno
  const gridSize = 31;
  const startPos = 110;
  const step = 26.5;

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const px = startPos + c * step;
      const py = startPos + r * step;

      // Excluir área central vacía
      if (px > 425 && px < 595 && py > 425 && py < 595) continue;

      // Excluir esquina de Pin 1
      if (r < 2 && c < 2) continue;

      // Orificio exterior oscuro
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(px, py, 6, 0, Math.PI * 2);
      ctx.fill();

      // Contacto de bronce fosforoso / oro en el interior
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Triángulo dorado de alineación del Pin 1 en la esquina superior izquierda
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(90, 90);
  ctx.lineTo(200, 90);
  ctx.lineTo(90, 200);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('▲ PIN 1', 95, 230);

  // Marcas oficiales grabadas en el marco del zócalo
  ctx.fillStyle = '#334155';
  ctx.font = 'bold 46px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SOCKET AM4', 512, 65);
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('mPGA 1331 • FOXCONN', 512, 985);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  socketTextureCache = texture;
  return texture;
}

/**
 * Genera la textura del Difusor Térmico Integrado (IHS) de la CPU AMD Ryzen 7 5800X
 * con acabado de níquel cepillado, logotipo grabado por láser, DataMatrix y Pin 1
 */
export function getCpuTexture() {
  if (cpuTextureCache) return cpuTextureCache;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // 1. Acabado de cobre niquelado cepillado horizontal
  ctx.fillStyle = '#d4d4d8';
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.strokeStyle = 'rgba(161, 161, 170, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 1024; i += 2) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }

  // Borde biselado del IHS metálico
  ctx.strokeStyle = '#a1a1aa';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, 1006, 1006);

  // 2. Logotipo AMD Grabado por Láser (Gris carbón)
  ctx.fillStyle = '#27272a';
  ctx.textAlign = 'center';

  // Emblema geométrico AMD
  ctx.fillRect(470, 180, 36, 36);
  ctx.beginPath();
  ctx.moveTo(515, 180);
  ctx.lineTo(550, 180);
  ctx.lineTo(550, 216);
  ctx.closePath();
  ctx.fill();

  ctx.font = 'bold 64px "Arial Black", sans-serif';
  ctx.fillText('AMD', 512, 290);

  ctx.font = 'bold 74px "Arial Black", sans-serif';
  ctx.fillStyle = '#18181b';
  ctx.fillText('RYZEN', 512, 380);

  ctx.font = 'bold 44px sans-serif';
  ctx.fillStyle = '#3f3f46';
  ctx.fillText('7  5800X', 512, 440);

  ctx.font = 'bold 26px monospace';
  ctx.fillText('8 CORES • 16 THREADS • 64-BIT ARCHITECTURE', 512, 490);

  // Líneas divisorias grabadas
  ctx.strokeStyle = '#71717a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(180, 530);
  ctx.lineTo(844, 530);
  ctx.stroke();

  // Grabado de lote, número de serie y procedencia
  ctx.textAlign = 'left';
  ctx.font = 'bold 24px monospace';
  ctx.fillStyle = '#27272a';
  ctx.fillText('100-000000063   2134SUT', 200, 580);
  ctx.fillText('9JB7439V10142', 200, 620);
  ctx.fillText('DIFFUSED IN USA', 200, 670);
  ctx.fillText('DIFFUSED IN TAIWAN', 200, 710);
  ctx.fillText('MADE IN MALAYSIA', 200, 750);

  // Código 2D DataMatrix grabado en láser (cuadro superior derecho)
  ctx.fillStyle = '#18181b';
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      if ((r + c * 3) % 2 === 0 || r === 0 || c === 0 || r === 9) {
        ctx.fillRect(720 + c * 12, 570 + r * 12, 11, 11);
      }
    }
  }

  // Triángulo dorado de alineación del Pin 1 (Esquina inferior izquierda)
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(80, 944);
  ctx.lineTo(190, 944);
  ctx.lineTo(80, 834);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#78350f';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('PIN 1', 95, 920);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  cpuTextureCache = texture;
  return texture;
}

/**
 * Genera la etiqueta técnica del módulo de memoria RAM DDR4 16GB
 */
export function getRamTexture() {
  if (ramTextureCache) return ramTextureCache;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Fondo adhesivo blanco industrial mate
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1024, 512);

  // Borde
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 1004, 492);

  // Logo de la marca
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 44px "Arial Black", sans-serif';
  ctx.fillText('FURY BEAST DDR4', 60, 90);

  ctx.fillStyle = '#0284c7';
  ctx.font = 'bold 36px monospace';
  ctx.fillText('16GB (1x16GB) • 3200MHz', 60, 145);

  ctx.fillStyle = '#334155';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('TIMINGS: CL16-18-18-38 • 1.35V XMP 2.0', 60, 195);
  ctx.fillText('PART#: KF432C16BB1/16', 60, 240);

  // Código de barras auténtico
  ctx.fillStyle = '#000000';
  const barX = 60;
  for (let b = 0; b < 140; b++) {
    const w = ((b * 7) % 5 === 0 || b % 3 === 0) ? 5 : 2.5;
    ctx.fillRect(barX + b * 6, 280, w, 110);
  }

  ctx.font = 'bold 22px monospace';
  ctx.fillText('*KF432C16BB116-20261105*', 60, 430);

  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('CE • FCC • RoHS • WEEE • ASSEMBLED IN TAIWAN', 60, 480);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  ramTextureCache = texture;
  return texture;
}

/**
 * Genera la etiqueta técnica oficial de la Fuente de Poder (PSU 650W 80+ GOLD)
 * con tabla completa de voltajes y rieles de potencia (+12V, +5V, +3.3V)
 */
export function getPsuTexture() {
  if (psuTextureCache) return psuTextureCache;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Fondo negro industrial grafito
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, 1024, 1024);

  // Marco perimetral dorado
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 10;
  ctx.strokeRect(16, 16, 992, 992);

  // Insignia 80 PLUS GOLD
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(60, 60, 200, 160);
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 56px "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('80', 160, 125);
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('PLUS', 160, 155);
  ctx.fillText('GOLD', 160, 185);

  // Título del modelo
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 54px "Arial Black", sans-serif';
  ctx.fillText('EVA-650G GOLD', 300, 120);

  ctx.fillStyle = '#f59e0b';
  ctx.font = 'bold 30px monospace';
  ctx.fillText('650W MODULAR POWER SUPPLY • ACTIVE PFC', 300, 170);

  // Línea separadora
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(60, 260);
  ctx.lineTo(964, 260);
  ctx.stroke();

  // Entrada de corriente alterna (AC INPUT)
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('AC INPUT: 100-240V ~ 50-60Hz 10.0A - 5.0A', 60, 310);

  // TABLA DE RIELES DC OUTPUT (Especificación técnica eléctrica real)
  const startY = 360;
  const rowHeight = 70;

  // Cabecera de la tabla
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(60, startY, 904, rowHeight);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('DC OUTPUT', 80, startY + 45);
  ctx.fillText('+3.3V', 320, startY + 45);
  ctx.fillText('+5V', 440, startY + 45);
  ctx.fillText('+12V (SINGLE)', 560, startY + 45);
  ctx.fillText('-12V', 760, startY + 45);
  ctx.fillText('+5VSB', 860, startY + 45);

  // Fila de Corriente Máxima (Amperios)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(60, startY + rowHeight, 904, rowHeight);
  ctx.fillStyle = '#fbbf24';
  ctx.fillText('MAX CURRENT', 80, startY + rowHeight + 45);
  ctx.fillText('20A', 320, startY + rowHeight + 45);
  ctx.fillText('20A', 440, startY + rowHeight + 45);
  ctx.fillText('54A', 610, startY + rowHeight + 45);
  ctx.fillText('0.3A', 760, startY + rowHeight + 45);
  ctx.fillText('3.0A', 860, startY + rowHeight + 45);

  // Fila de Potencia Combinada (Watts)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(60, startY + rowHeight * 2, 904, rowHeight);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('MAX POWER', 80, startY + rowHeight * 2 + 45);
  ctx.fillText('110W COMBINED', 330, startY + rowHeight * 2 + 45);
  ctx.fillText('648W', 610, startY + rowHeight * 2 + 45);
  ctx.fillText('3.6W', 760, startY + rowHeight * 2 + 45);
  ctx.fillText('15W', 860, startY + rowHeight * 2 + 45);

  // Potencia Total Continua
  ctx.fillStyle = '#10b981';
  ctx.font = 'bold 36px monospace';
  ctx.fillText('TOTAL CONTINUOUS POWER: 650 WATTS', 60, 640);

  // Avisos de Seguridad y Peligro de Alta Tensión
  ctx.fillStyle = '#ef4444';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('⚠️ CAUTION! HAZARDOUS VOLTAGE INSIDE. DO NOT OPEN COVER.', 60, 720);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '22px sans-serif';
  ctx.fillText('NO USER SERVICEABLE PARTS INSIDE. REFER TO QUALIFIED SERVICE PERSONNEL.', 60, 760);

  // Certificaciones y Sellos Normativos
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('CE • FCC • TUV • CB • CCC • RoHS • EAC • UKCA', 60, 840);

  // Código de barras
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(60, 880, 500, 80);
  ctx.fillStyle = '#000000';
  for (let b = 0; b < 80; b++) {
    const w = ((b * 3) % 4 === 0) ? 4 : 2;
    ctx.fillRect(80 + b * 6, 890, w, 60);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  psuTextureCache = texture;
  return texture;
}

/**
 * Genera la etiqueta del SSD M.2 NVMe PCIe 4.0
 */
export function getSsdTexture() {
  if (ssdTextureCache) return ssdTextureCache;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Adhesivo térmico negro grafito
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 1012, 244);

  // Logo y modelo
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px "Arial Black", sans-serif';
  ctx.fillText('SAMSUNG 980 PRO NVMe M.2', 40, 70);

  ctx.fillStyle = '#ef4444';
  ctx.font = 'bold 32px monospace';
  ctx.fillText('1TB PCIe 4.0', 40, 120);

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('UP TO 7,000 MB/s READ • V-NAND 3-BIT MLC', 40, 165);
  ctx.fillText('S/N: S5GXNF0R102694 • MODEL: MZ-V8P1T0BW', 40, 205);

  // Micro código de barras en el lateral
  ctx.fillStyle = '#ffffff';
  for (let b = 0; b < 40; b++) {
    const w = b % 2 === 0 ? 3 : 1.5;
    ctx.fillRect(800 + b * 4.5, 60, w, 140);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  ssdTextureCache = texture;
  return texture;
}

/**
 * Genera la textura del backplate y logotipo de la GPU
 */
export function getGpuTexture() {
  if (gpuTextureCache) return gpuTextureCache;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Backplate de aluminio anodizado cepillado
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 1024, 512);

  // Rejillas geométricas triangulares de ventilación por flujo pasante
  ctx.fillStyle = '#09090b';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 12; c++) {
      ctx.beginPath();
      ctx.moveTo(600 + c * 32, 100 + r * 60);
      ctx.lineTo(625 + c * 32, 100 + r * 60);
      ctx.lineTo(612 + c * 32, 145 + r * 60);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Logotipo GeForce RTX / Radeon
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px "Arial Black", sans-serif';
  ctx.fillText('GEFORCE RTX™', 80, 180);

  ctx.fillStyle = '#22c55e'; // Verde NVIDIA
  ctx.font = 'bold 56px "Arial Black", sans-serif';
  ctx.fillText('3060', 80, 250);

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 26px monospace';
  ctx.fillText('12GB GDDR6 • 192-BIT • PCIe 4.0 SUPPORT', 80, 310);
  ctx.fillText('TORX FAN 4.0 DUAL AIRFLOW TECHNOLOGY', 80, 355);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.needsUpdate = true;
  gpuTextureCache = texture;
  return texture;
}
