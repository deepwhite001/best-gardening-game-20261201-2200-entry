// audio.js — tiny synthesized sounds: no audio files, no network, just WebAudio.
// One clear job: bleeps and a soft ambient loop.
let audioCtx = null;
let soundOn = true;
let loopTimer = null;

export function setSoundOn(on) {
  soundOn = on;
  if (!on) stopAmbient();
}

export function isSoundOn() {
  return soundOn;
}

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === "suspended") void audioCtx.resume();
  return audioCtx;
}

export function blip(freq, dur = 0.12, type = "sine", gain = 0.12) {
  if (!soundOn) return;
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export function soundFor(action) {
  if (action === "plant") {
    blip(520, 0.1, "triangle");
    setTimeout(() => blip(660, 0.12, "triangle"), 70);
  } else if (action === "water") {
    blip(300, 0.18, "sine", 0.1);
    setTimeout(() => blip(240, 0.2, "sine", 0.09), 90);
  } else if (action === "harvest") {
    blip(880, 0.1, "triangle");
    setTimeout(() => blip(1174, 0.14, "triangle"), 80);
  } else if (action === "coin") {
    blip(988, 0.09, "square", 0.06);
    setTimeout(() => blip(1318, 0.12, "square", 0.06), 70);
  } else if (action === "error") {
    blip(160, 0.16, "sawtooth", 0.06);
  }
}

const AMBIENT_NOTES = [262, 330, 392, 494, 392, 330];
export function startAmbient() {
  if (!soundOn || loopTimer) return;
  let i = 0;
  loopTimer = setInterval(() => {
    if (!soundOn) return;
    blip(AMBIENT_NOTES[i % AMBIENT_NOTES.length], 0.5, "sine", 0.035);
    i += 1;
  }, 900);
}

export function stopAmbient() {
  if (loopTimer) {
    clearInterval(loopTimer);
    loopTimer = null;
  }
}
