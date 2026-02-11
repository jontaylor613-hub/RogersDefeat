/**
 * ============================================================================
 * RETRO SOUND ENGINE (Web Audio API)
 * Generates 8-bit style sound effects — no external files needed.
 * ============================================================================
 */

let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

function playTone(frequency, duration, type = "square", volume = 0.15) {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);

    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    // Silently fail if audio is blocked
  }
}

export const SFX = {
  click: () => playTone(800, 0.08, "square", 0.1),
  
  shoot: () => {
    playTone(150, 0.3, "sawtooth", 0.2);
    setTimeout(() => playTone(80, 0.2, "square", 0.15), 50);
  },

  hit: () => {
    playTone(440, 0.1, "square", 0.15);
    setTimeout(() => playTone(880, 0.15, "square", 0.1), 100);
  },

  miss: () => {
    playTone(300, 0.15, "sawtooth", 0.1);
    setTimeout(() => playTone(150, 0.2, "sawtooth", 0.08), 100);
  },

  fire: () => {
    playTone(200, 0.3, "sawtooth", 0.08);
    setTimeout(() => playTone(400, 0.2, "triangle", 0.06), 150);
  },

  eat: () => {
    playTone(500, 0.08, "square", 0.1);
    setTimeout(() => playTone(600, 0.08, "square", 0.1), 100);
    setTimeout(() => playTone(700, 0.1, "square", 0.1), 200);
  },

  alert: () => {
    playTone(600, 0.15, "square", 0.12);
    setTimeout(() => playTone(800, 0.15, "square", 0.12), 200);
    setTimeout(() => playTone(600, 0.15, "square", 0.12), 400);
  },

  endDay: () => {
    playTone(400, 0.3, "triangle", 0.1);
    setTimeout(() => playTone(300, 0.3, "triangle", 0.08), 300);
    setTimeout(() => playTone(200, 0.5, "triangle", 0.06), 600);
  },

  victory: () => {
    [523, 659, 784, 1047].forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.3, "square", 0.12), i * 200);
    });
  },

  death: () => {
    [400, 350, 300, 200, 150].forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.4, "sawtooth", 0.1), i * 250);
    });
  },

  gather: () => {
    playTone(350, 0.1, "triangle", 0.08);
    setTimeout(() => playTone(450, 0.1, "triangle", 0.08), 120);
  },

  water: () => {
    [300, 500, 400, 600].forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.1, "sine", 0.06), i * 80);
    });
  },

  event: () => {
    playTone(660, 0.12, "square", 0.1);
    setTimeout(() => playTone(880, 0.2, "square", 0.08), 150);
  },
};

