// frontend/src/utils/soundEffects.js
// Generador de audio procedural mediante Web Audio API (Sin dependencias externas)

let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      audioCtx = new AudioContext();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export const soundEffects = {
  // Clic mecánico al encajar un componente (Snap-to-Socket)
  playSnapClick: () => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch (e) {
      console.warn('Audio no inicializado:', e);
    }
  },

  // Sonido de palanca o seguro de socket abriendo/cerrando
  playLatchSound: () => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(580, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.06);

      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.06);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } catch (e) {
      // Ignorar error de audio
    }
  },

  // Tono de Alarma / Error mecánico
  playErrorSound: () => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(120, ctx.currentTime + 0.25);

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch (e) {
      // Ignorar
    }
  },

  // Sintetizador de Beep Codes de la BIOS (Frecuencia real ~900Hz)
  playBeepCode: (pattern) => {
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const scheduleBeep = (startTime, durationSec) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'square'; // Los buzzers de placa son típicamente ondas cuadradas
        osc.frequency.setValueAtTime(880, startTime);

        gain.gain.setValueAtTime(0.15, startTime);
        gain.gain.setValueAtTime(0.15, startTime + durationSec - 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + durationSec);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + durationSec);
      };

      const now = ctx.currentTime + 0.05;

      if (pattern === '1_LONG_2_SHORT') {
        // 1 Largo (~600ms) y 2 Cortos (~200ms)
        scheduleBeep(now, 0.6);
        scheduleBeep(now + 0.75, 0.2);
        scheduleBeep(now + 1.05, 0.2);
      } else if (pattern === 'CONTINUOUS_SHORT') {
        // Cortos repetitivos
        scheduleBeep(now, 0.15);
        scheduleBeep(now + 0.25, 0.15);
        scheduleBeep(now + 0.5, 0.15);
        scheduleBeep(now + 0.75, 0.15);
      } else if (pattern === 'POST_SUCCESS') {
        // 1 Beep Corto Único (POST Normal Exitoso)
        scheduleBeep(now, 0.2);
      }
    } catch (e) {
      console.warn('Error al reproducir Beep Code:', e);
    }
  }
};
