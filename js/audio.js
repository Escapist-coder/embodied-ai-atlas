/**
 * =========================================================================
 * 原创深空氛围电子声景引擎（Web Audio API 实时合成，零外部音频，零版权风险）
 * =========================================================================
 * 风格灵感：72 BPM 半拍 Chillstep / 太空氛围电子（空灵、深邃、克制、富有情绪感）
 * 说明：所有和弦走向、泛音旋律、节奏型与音色均 100% 全新原创实时合成，
 *       不含任何受版权保护的录音或旋律采样。
 *
 * 交互联动：
 * - 飞行加速/跃迁：主滤波温和打开，星尘空气层轻轻推起
 * - 分支切换（A/B/C）：音色冷暖与空间混响微调
 * - 抵达站点 / 标记已学完：播放轻柔晶莹泛音钟鸣
 */

const BPM = 72;
const BEAT_SEC = 60 / BPM; // ~0.8333s
const STEP_SEC = BEAT_SEC / 2; // 8th-note grid

// Original atmospheric chord progression in D minor (frequencies in Hz)
// Dm9 → Gm9 → Bbmaj7(#11) → Asus4(add9)
const CHORDS = [
  {
    root: 73.42, // D2
    pad: [146.83, 174.61, 220.0, 261.63, 329.63], // D3 F3 A3 C4 E4
    arp: [293.66, 329.63, 440.0, 523.25, 659.25, 587.33],
  },
  {
    root: 98.0, // G2
    pad: [196.0, 233.08, 293.66, 349.23, 440.0], // G3 Bb3 D4 F4 A4
    arp: [349.23, 392.0, 466.16, 587.33, 698.46, 587.33],
  },
  {
    root: 58.27, // Bb1
    pad: [116.54, 174.61, 220.0, 293.66, 329.63], // Bb2 F3 A3 D4 E4
    arp: [293.66, 349.23, 440.0, 587.33, 659.25, 440.0],
  },
  {
    root: 55.0, // A1
    pad: [110.0, 164.81, 220.0, 246.94, 293.66], // A2 E3 A3 B3 D4
    arp: [329.63, 392.0, 440.0, 493.88, 587.33, 523.25],
  },
];

// Gentle sparse original chime scale (D minor pentatonic high register)
const CHIME_NOTES = [587.33, 659.25, 698.46, 880.0, 1046.5, 1174.66];

function createNoiseBuffer(ctx, durationSec = 2.0, stereo = true) {
  const len = Math.floor(ctx.sampleRate * durationSec);
  const buf = ctx.createBuffer(stereo ? 2 : 1, len, ctx.sampleRate);
  for (let ch = 0; ch < buf.numberOfChannels; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  return buf;
}

/**
 * 预生成约 4.6s 丝滑深空算法混响脉冲响应（无金属尖刺）
 */
function createSpaceImpulse(ctx, durationSec = 4.6, decay = 2.7) {
  const len = Math.floor(ctx.sampleRate * durationSec);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const white = Math.random() * 2 - 1;
      // Smooth low-pass smoothing to keep space warm & silky
      lp = lp * 0.62 + white * 0.38;
      // Slight gentle attack prevents harsh click
      const env = Math.min(1, i / (ctx.sampleRate * 0.03)) * Math.pow(1 - t, decay);
      data[i] = lp * env * 0.9;
    }
  }
  return buf;
}

export function createSpaceAudio({ initialVolume = 0.72 } = {}) {
  let ctx = null;
  let masterGain = null;
  let masterFilter = null;
  let duckGain = null;
  let reverbNode = null;
  let reverbSend = null;
  let delayNode = null;
  let delaySend = null;
  let airGain = null;
  let airFilter = null;
  let noiseBuffer = null;

  let isPlaying = false;
  let volume = Math.max(0, Math.min(1, initialVolume));
  let stepIndex = 0;
  let schedulerTimer = null;
  let nextStepTime = 0;
  let currentBranch = "main";
  let currentSpeed = 0;
  let activePadNodes = [];

  function initGraph() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx = new AudioCtx();
    noiseBuffer = createNoiseBuffer(ctx, 2.5, true);

    // Master chain: duck → filter → compressor → masterGain → speakers
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 3.2;
    comp.attack.value = 0.015;
    comp.release.value = 0.24;

    masterFilter = ctx.createBiquadFilter();
    masterFilter.type = "lowpass";
    masterFilter.frequency.value = 2600;
    masterFilter.Q.value = 0.65;

    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    duckGain = ctx.createGain();
    duckGain.gain.value = 1.0;

    // Cavernous space reverb send
    reverbNode = ctx.createConvolver();
    reverbNode.buffer = createSpaceImpulse(ctx, 4.6, 2.75);
    reverbSend = ctx.createGain();
    reverbSend.gain.value = 0.56;
    const reverbLp = ctx.createBiquadFilter();
    reverbLp.type = "lowpass";
    reverbLp.frequency.value = 4200;

    // Dotted-8th atmospheric delay send
    delayNode = ctx.createDelay(2.0);
    delayNode.delayTime.value = BEAT_SEC * 0.75;
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.42;
    const delayLp = ctx.createBiquadFilter();
    delayLp.type = "lowpass";
    delayLp.frequency.value = 2400;
    delaySend = ctx.createGain();
    delaySend.gain.value = 0.34;

    delayNode.connect(delayLp);
    delayLp.connect(delayFeedback);
    delayFeedback.connect(delayNode);
    delayLp.connect(reverbSend);
    delayLp.connect(masterFilter);

    reverbSend.connect(reverbNode);
    reverbNode.connect(reverbLp);
    reverbLp.connect(masterFilter);

    duckGain.connect(masterFilter);
    masterFilter.connect(comp);
    comp.connect(masterGain);
    masterGain.connect(ctx.destination);

    // Subtle continuous cosmic air / particle rush noise (responds to ship speed!)
    const airSrc = ctx.createBufferSource();
    airSrc.buffer = noiseBuffer;
    airSrc.loop = true;
    airFilter = ctx.createBiquadFilter();
    airFilter.type = "bandpass";
    airFilter.frequency.value = 340;
    airFilter.Q.value = 1.2;
    airGain = ctx.createGain();
    airGain.gain.value = 0.012;
    airSrc.connect(airFilter);
    airFilter.connect(airGain);
    airGain.connect(reverbSend);
    airGain.connect(masterFilter);
    airSrc.start();
  }

  function triggerPadChord(chord, time, durSec) {
    // Release old pad softly
    activePadNodes.forEach(({ gain, oscs }) => {
      try {
        gain.gain.cancelScheduledValues(time);
        gain.gain.setTargetAtTime(0.0001, time, 0.9);
        oscs.forEach((o) => o.stop(time + 3.2));
      } catch {}
    });
    activePadNodes = [];

    const padGain = ctx.createGain();
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    const isVla = currentBranch.startsWith("vla");
    const isWam = currentBranch.startsWith("wam");
    const baseCutoff = isVla ? 1180 : isWam ? 920 : 780;
    padFilter.frequency.setValueAtTime(baseCutoff * 0.6, time);
    padFilter.frequency.exponentialRampToValueAtTime(baseCutoff * 1.4, time + durSec * 0.5);
    padFilter.frequency.exponentialRampToValueAtTime(baseCutoff * 0.72, time + durSec);
    padFilter.Q.value = 0.9;

    padGain.gain.setValueAtTime(0.0001, time);
    padGain.gain.linearRampToValueAtTime(0.088, time + 1.8);
    padGain.gain.setValueAtTime(0.082, time + Math.max(2.0, durSec - 1.2));
    padGain.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 2.4);

    padFilter.connect(padGain);
    padGain.connect(duckGain);
    padGain.connect(reverbSend);

    const oscs = [];
    const detunes = [-8, 0, 8];
    for (const freq of chord.pad) {
      for (const det of detunes) {
        const osc = ctx.createOscillator();
        osc.type = det === 0 ? "triangle" : "sawtooth";
        osc.frequency.setValueAtTime(freq, time);
        osc.detune.setValueAtTime(det, time);
        const og = ctx.createGain();
        og.gain.value = det === 0 ? 0.24 : 0.085;
        osc.connect(og);
        og.connect(padFilter);
        osc.start(time);
        osc.stop(time + durSec + 3.0);
        oscs.push(osc);
      }
    }
    activePadNodes.push({ gain: padGain, oscs });
  }

  function triggerSubBass(freq, time, durSec) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, time);
    const overtone = ctx.createOscillator();
    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, time);

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 155;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.24, time + 0.14);
    g.gain.setValueAtTime(0.21, time + Math.max(0.3, durSec - 0.5));
    g.gain.exponentialRampToValueAtTime(0.0001, time + durSec + 0.3);

    const og = ctx.createGain();
    og.gain.value = 0.2;

    osc.connect(lp);
    overtone.connect(og);
    og.connect(lp);
    lp.connect(g);
    g.connect(duckGain);

    osc.start(time);
    overtone.start(time);
    osc.stop(time + durSec + 0.45);
    overtone.stop(time + durSec + 0.45);
  }

  function triggerSidechain(time, depth = 0.48) {
    duckGain.gain.cancelScheduledValues(time);
    duckGain.gain.setValueAtTime(1.0, time);
    duckGain.gain.linearRampToValueAtTime(depth, time + 0.025);
    duckGain.gain.exponentialRampToValueAtTime(1.0, time + 0.55);
  }

  function triggerKick(time, strength = 1.0) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(118, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.16);

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.38 * strength, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.48);

    osc.connect(g);
    g.connect(masterFilter);
    osc.start(time);
    osc.stop(time + 0.52);

    triggerSidechain(time, strength > 0.7 ? 0.52 : 0.74);
  }

  function triggerSpaceSnare(time) {
    if (!noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1480;
    bp.Q.value = 1.1;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(0.11, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.28);

    src.connect(bp);
    bp.connect(g);
    g.connect(masterFilter);
    g.connect(reverbSend);
    src.start(time);
    src.stop(time + 0.35);
  }

  function triggerHat(time, gainAmt = 0.025) {
    if (!noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 6800;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(gainAmt, time + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 0.065);

    src.connect(hp);
    hp.connect(g);
    g.connect(masterFilter);
    g.connect(delaySend);
    src.start(time);
    src.stop(time + 0.09);
  }

  function triggerGlassNote(freq, time, amp = 0.065) {
    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const isBright = currentBranch.startsWith("wam") || currentBranch === "converge";
    osc.type = "sine";
    harm.type = "triangle";
    osc.frequency.setValueAtTime(freq, time);
    harm.frequency.setValueAtTime(freq * (isBright ? 3 : 2), time);

    const hg = ctx.createGain();
    hg.gain.value = isBright ? 0.14 : 0.1;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(amp, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, time + 1.8);

    osc.connect(g);
    harm.connect(hg);
    hg.connect(g);
    g.connect(masterFilter);
    g.connect(delaySend);
    g.connect(reverbSend);

    osc.start(time);
    harm.start(time);
    osc.stop(time + 1.9);
    harm.stop(time + 1.9);
  }

  // Step sequencer: 8 steps = 1 bar (8th notes at 72 BPM)
  // 16 steps = 2 bars per chord = super spacious, melancholic, dreamy pace
  function scheduleStep(step, time) {
    const barStep = step % 16;
    const chordIdx = Math.floor(step / 16) % CHORDS.length;
    const chord = CHORDS[chordIdx];
    const barDur = STEP_SEC * 16;

    // Trigger lush chord + sub on every 2-bar change
    if (barStep === 0) {
      triggerPadChord(chord, time, barDur);
      triggerSubBass(chord.root, time, barDur);
    }

    // Half-time chillstep percussion (softer on Branch C for floating feel)
    const drumScale = currentBranch.startsWith("rua") || currentBranch === "data" ? 0.56 : 1.0;
    if (barStep === 0 || barStep === 8) {
      triggerKick(time, 0.92 * drumScale);
    } else if (barStep === 14) {
      triggerKick(time, 0.45 * drumScale);
    }

    if (barStep === 4 || barStep === 12) {
      triggerSpaceSnare(time);
    }

    if (barStep === 2 || barStep === 6 || barStep === 10 || barStep === 15) {
      triggerHat(time, (barStep === 15 ? 0.018 : 0.026) * drumScale);
    }

    // Original sparse melodic bell motif floating into delay + space reverb
    const arpPattern = {
      0: 0,
      3: 2,
      6: 4,
      9: 3,
      11: 1,
      14: 5,
    };
    if (arpPattern[barStep] !== undefined) {
      const noteIdx = (arpPattern[barStep] + (currentBranch.startsWith("vla") ? 1 : 0)) % chord.arp.length;
      const octaveMul = currentBranch.startsWith("wam") || currentBranch === "converge" ? 2 : 1;
      triggerGlassNote(chord.arp[noteIdx] * octaveMul, time, 0.052);
    }
  }

  function runScheduler() {
    if (!ctx || !isPlaying) return;
    while (nextStepTime < ctx.currentTime + 0.16) {
      scheduleStep(stepIndex, nextStepTime);
      nextStepTime += STEP_SEC;
      stepIndex += 1;
    }
  }

  async function start() {
    initGraph();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      // Never hang indefinitely on page load when browsers block autoplay
      await Promise.race([
        ctx.resume().catch(() => {}),
        new Promise((resolve) => window.setTimeout(resolve, 180)),
      ]);
    }
    if (ctx.state !== "running") {
      return false;
    }
    if (isPlaying) return true;
    isPlaying = true;
    nextStepTime = ctx.currentTime + 0.08;
    masterGain.gain.cancelScheduledValues(ctx.currentTime);
    masterGain.gain.setTargetAtTime(Math.max(0.0001, volume), ctx.currentTime, 0.45);
    schedulerTimer = window.setInterval(runScheduler, 50);
    runScheduler();
    return true;
  }

  function stop() {
    if (!ctx || !isPlaying) return;
    isPlaying = false;
    if (schedulerTimer) {
      window.clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
    masterGain.gain.cancelScheduledValues(ctx.currentTime);
    masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.35);
    activePadNodes.forEach(({ gain, oscs }) => {
      try {
        gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3);
        oscs.forEach((o) => o.stop(ctx.currentTime + 1.2));
      } catch {}
    });
    activePadNodes = [];
  }

  async function toggle() {
    if (isPlaying) {
      stop();
      return false;
    }
    return await start();
  }

  function setVolume(next) {
    volume = Math.max(0, Math.min(1, next));
    if (ctx && isPlaying && masterGain) {
      masterGain.gain.setTargetAtTime(Math.max(0.0001, volume), ctx.currentTime, 0.12);
    }
  }

  function setFlightState({ speed = 0, branchId = "main" } = {}) {
    currentBranch = branchId || "main";
    currentSpeed = Math.max(0, Math.min(60, speed));
    if (!ctx || !isPlaying) return;
    const now = ctx.currentTime;
    const boost = Math.min(1, currentSpeed / 28);
    // Open filter gently as spacecraft accelerates through space
    const targetCutoff = 2200 + boost * 3200;
    masterFilter.frequency.setTargetAtTime(targetCutoff, now, 0.25);
    // Subtle cosmic air rush when cruising fast
    airFilter.frequency.setTargetAtTime(280 + boost * 680, now, 0.25);
    airGain.gain.setTargetAtTime(0.01 + boost * 0.038, now, 0.25);
    // Deeper space reverb on Branch B
    reverbSend.gain.setTargetAtTime(currentBranch.startsWith("wam") || currentBranch === "converge" ? 0.72 : 0.56, now, 0.6);
  }

  function playArrivalChime(isLearned = false) {
    if (!ctx || !isPlaying) return;
    const now = ctx.currentTime + 0.02;
    const idx = Math.floor(Math.random() * (CHIME_NOTES.length - 1));
    triggerGlassNote(CHIME_NOTES[idx], now, 0.068);
    if (isLearned) {
      triggerGlassNote(CHIME_NOTES[idx + 1] * 1.0, now + 0.14, 0.056);
    }
  }

  return {
    start,
    stop,
    toggle,
    setVolume,
    setFlightState,
    playArrivalChime,
    isPlaying: () => isPlaying,
  };
}
