// frontend/src/utils/pcbTextures.js
// Generador procedural de texturas de alta resolución para la Placa Base y Socket AM4
import * as THREE from 'three';

let pcbTextureCache = null;
let socketTextureCache = null;

/**
 * Genera una textura de circuito impreso (PCB) con buses de datos, pistas de cobre,
 * chips SMD, microvías y serigrafía industrial de alta resolución.
 */
export function getPcbTexture() {
  if (pcbTextureCache) return pcbTextureCache;

  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');

  // 1. Fondo de máscara de soldadura (Negro mate grafito con trama de fibra de vidrio)
  ctx.fillStyle = '#0b1120';
  ctx.fillRect(0, 0, 2048, 2048);

  // Patrón sutil de cuadrícula de circuito integrado
  ctx.strokeStyle = 'rgba(30, 41, 59, 0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 2048; i += 40) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 2048);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(2048, i);
    ctx.stroke();
  }

  // 2. Trazado de buses informáticos (Líneas de datos de cobre y oro en la CPU)
  const cpuCenterX = 700;
  const cpuCenterY = 750;
  const ramStartX = 1350;

  // BUS CPU -> RAM (32 pistas paralelas con compensación de longitud y ángulo a 45°)
  ctx.lineWidth = 3.5;
  for (let i = 0; i < 32; i++) {
    const y = 480 + i * 22;
    const isGold = i % 4 === 0;
    ctx.strokeStyle = isGold ? '#f59e0b' : 'rgba(56, 189, 248, 0.65)'; // Oro o Cyan

    ctx.beginPath();
    ctx.moveTo(cpuCenterX + 120, y);
    ctx.lineTo(cpuCenterX + 220 + (i % 6) * 20, y);
    ctx.lineTo(cpuCenterX + 290 + (i % 6) * 20, y + (i % 2 === 0 ? 15 : -15));
    ctx.lineTo(ramStartX - 80, y);
    ctx.lineTo(ramStartX, y);
    ctx.stroke();

    // Micro-vías doradas en los extremos
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(cpuCenterX + 120, y, 3, 0, Math.PI * 2);
    ctx.arc(ramStartX - 10, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // BUS PCIe 4.0 (16 pares de pistas directas CPU -> Ranura Gráfica)
  ctx.strokeStyle = 'rgba(14, 165, 233, 0.7)';
  ctx.lineWidth = 3;
  const pcieSlotY = 1420;
  for (let i = 0; i < 16; i++) {
    const x = 540 + i * 20;
    ctx.beginPath();
    ctx.moveTo(x, cpuCenterY + 220);
    ctx.lineTo(x, pcieSlotY - 140);
    ctx.lineTo(x + (i < 8 ? -40 : 40), pcieSlotY - 50);
    ctx.lineTo(x + (i < 8 ? -40 : 40), pcieSlotY);
    ctx.stroke();

    // Vías de señal PCIe
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(x, cpuCenterY + 220, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pistas de alimentación de potencia VRM hacia la CPU
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.6)'; // Cobre grueso para alta corriente
  for (let i = 0; i < 8; i++) {
    const x = 400 + i * 45;
    ctx.beginPath();
    ctx.moveTo(x, 260);
    ctx.lineTo(x, 520);
    ctx.stroke();
  }

  // Línea de separación acústica del procesador de audio (Traza LED iluminada)
  ctx.strokeStyle = '#06b6d4';
  ctx.lineWidth = 8;
  ctx.shadowColor = '#06b6d4';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.moveTo(120, 1050);
  ctx.lineTo(340, 1250);
  ctx.lineTo(340, 1850);
  ctx.lineTo(100, 1980);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // 3. Puntos de soldadura SMD, resistencias y micro-chips
  ctx.fillStyle = '#64748b';
  for (let i = 0; i < 60; i++) {
    const rx = 200 + Math.random() * 1600;
    const ry = 200 + Math.random() * 1600;
    if (rx > 550 && rx < 850 && ry > 600 && ry < 900) continue; // No dentro del socket
    ctx.fillRect(rx, ry, 12, 6);
  }

  // 4. Anillos dorados para los tornillos de fijación ATX (Stand-offs)
  const standoffs = [
    [100, 100], [1024, 100], [1948, 100],
    [100, 1024], [1024, 1024], [1948, 1024],
    [100, 1948], [1024, 1948], [1948, 1948]
  ];

  standoffs.forEach(([x, y]) => {
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();

    // Dientes de puesta a tierra metálicos
    ctx.fillStyle = '#f59e0b';
    for (let a = 0; a < 8; a++) {
      const ang = (a * Math.PI) / 4;
      ctx.fillRect(x + Math.cos(ang) * 32 - 4, y + Math.sin(ang) * 32 - 4, 8, 8);
    }
  });

  // 5. Serigrafía Industrial nítida (Silkscreen blanca)
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px monospace';
  ctx.fillText('EVA-64 EDUMATICA PRO-SERIES', 420, 200);

  ctx.font = 'bold 26px monospace';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('AMD AM4 64-BIT ARCHITECTURE • B550 CHIPSET', 420, 245);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('ULTRA DURABLE PCB • GEN 4 READY', 420, 280);

  ctx.fillStyle = '#38bdf8';
  ctx.fillText('◄ PCIe 4.0 x16 (STEEL ARMOR)', 480, 1380);
  ctx.fillText('DDR4 DUAL CHANNEL (128-BIT) ►', 1300, 440);
  ctx.fillText('M.2 NVMe PCIe GEN 4 x4', 520, 1180);
  ctx.fillText('ATX 24-PIN POWER', 1700, 880);
  ctx.fillText('CPU 12V EPS 8-PIN', 360, 100);

  ctx.fillStyle = '#f59e0b';
  ctx.font = 'bold 24px monospace';
  ctx.fillText('⚠️ ATENCIÓN: MANIPULAR SOBRE MANTA ANTIESTÁTICA ESD', 500, 1980);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 16;
  pcbTextureCache = texture;
  return texture;
}

/**
 * Genera la textura del zócalo AMD Socket AM4 con 1331 contactos y serigrafía
 */
export function getSocketAm4Texture() {
  if (socketTextureCache) return socketTextureCache;

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Marco de plástico industrial marfil
  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 1024, 1024);

  // Marco interior gris suave
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(40, 40, 944, 944);

  // Placa ZIF móvil oscura con los orificios
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(90, 90, 844, 844);

  // Cuadrado vacío central (Keepout AM4)
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(435, 435, 154, 154);

  // Matriz de micro-orificios PGA 1331
  ctx.fillStyle = '#020617';
  const gridSize = 31;
  const startPos = 115;
  const step = 26;

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const px = startPos + c * step;
      const py = startPos + r * step;

      // Excluir área central vacía
      if (px > 425 && px < 595 && py > 425 && py < 595) continue;

      // Excluir esquina de Pin 1
      if (r < 2 && c < 2) continue;

      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Triángulo dorado de alineación del Pin 1 en la esquina
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(100, 100);
  ctx.lineTo(190, 100);
  ctx.lineTo(100, 190);
  ctx.closePath();
  ctx.fill();

  // Texto oficial en el plástico del zócalo
  ctx.fillStyle = '#334155';
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SOCKET AM4', 512, 70);
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('mPGA 1331 • FOXCONN', 512, 980);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  socketTextureCache = texture;
  return texture;
}
