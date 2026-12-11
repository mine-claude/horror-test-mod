// Synthesizes Hollow Echo's 15 cinema-grade original horror sound effects & ambient loops into mods/hollow_echo/sounds/*.wav.
// Deterministic seeded DSP generator (32 kHz, 16-bit mono, Schroeder reverb, two-pole formant resonators, stick-slip friction):
//   bun mods/hollow_echo/tools/gen-sounds.ts          (writes all 15 WAVs)
//   bun mods/hollow_echo/tools/gen-sounds.ts --check  (verifies byte-for-byte match)
//
// SFX (13 files, each < 256 KB and <= 3.8s):
//   chime        — eerie bowed waterphone harmonic resonance with cavern reverb tail
//   shriek       — layered inhuman waterphone screech + vocal formant roar + sub-bass drop
//   step         — crisp double-crunch stone/gravel footstep (heel + toe)
//   whisper      — formant-shaped eerie breathy sibilant whisper ("shhh... behind you")
//   knock        — three uneven heavy hollow wooden-wall knocks with room resonance
//   snuff        — sudden cold quench hiss + air suction whoosh
//   click        — heavy tactile aluminum/brass tactical flashlight mechanical switch
//   beep         — analog EMF/tape recorder static chirp + relay tick
//   heartbeat    — visceral deep cinema lub-dub with low arterial pulse
//   door_creak   — stick-slip granular rusty hinge + groaning wooden door opening slowly
//   cave_boom    — distant miles-deep subterranean seismic groan with long cavern tail
//   static_burst — sharp analog bodycam/radio electrical interference burst + sub cut
//   scrape       — slow chilling stone/bone claws dragging across wet rock
//
// Ambient seamless loops (2 files, category: 'ambient', loop: true):
//   drone_loop    — 10s seamless sub-bass dread bed + cold wind + faint distant bowed metal
//   monolith_loop — 7s seamless pulsing low harmonic stone resonance for 3D Monolith emitters
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RATE = 32000;
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'sounds');

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const coef = (hz: number) => 1 - Math.exp((-2 * Math.PI * Math.min(hz, RATE * 0.45)) / RATE);
const lowpass = (x: number, a: number, st: { y: number }) => (st.y += a * (x - st.y));

/** Two-pole resonant bandpass filter (for vocal formants, wood cavities, bowed metal). */
function resonator(hz: number, q: number) {
  const w = (2 * Math.PI * Math.min(hz, RATE * 0.45)) / RATE;
  const r = Math.exp(-w / (2 * Math.max(0.5, q)));
  const a1 = 2 * r * Math.cos(w);
  const a2 = -r * r;
  let y1 = 0, y2 = 0;
  return (x: number) => {
    const y = x * (1 - r) + a1 * y1 + a2 * y2;
    y2 = y1; y1 = y;
    return y;
  };
}

/** Schroeder-style multi-comb + allpass cavern reverb baked into a mono buffer. */
function applyReverb(src: Float32Array, wet = 0.42, decay = 0.62, extraSec = 0.85): Float32Array {
  const out = new Float32Array(src.length + Math.floor(RATE * extraSec));
  const delays = [0.0297, 0.0371, 0.0411, 0.0437, 0.0613, 0.0789].map((s) => Math.floor(s * RATE));
  const combs = delays.map((len) => ({ buf: new Float32Array(len), idx: 0, lp: 0 }));
  const apLen = Math.floor(0.0117 * RATE);
  const apBuf = new Float32Array(apLen);
  let apIdx = 0;

  for (let i = 0; i < out.length; i++) {
    const dry = i < src.length ? src[i] : 0;
    let sum = 0;
    for (let c = 0; c < combs.length; c++) {
      const cb = combs[c];
      const d = cb.buf[cb.idx];
      cb.lp = cb.lp * 0.35 + d * 0.65; // warm dark stone damping
      cb.buf[cb.idx] = dry + cb.lp * decay;
      cb.idx = (cb.idx + 1) % cb.buf.length;
      sum += d;
    }
    const avg = sum / combs.length;
    const apOut = -0.5 * avg + apBuf[apIdx];
    apBuf[apIdx] = avg + 0.5 * apOut;
    apIdx = (apIdx + 1) % apLen;
    out[i] = dry * (1 - wet * 0.45) + apOut * wet;
  }
  return out;
}

function thud(out: Float32Array, at: number, f0: number, f1: number, amp: number, decay: number, fall = 12) {
  let ph = 0;
  for (let i = 0; at + i < out.length; i++) {
    const t = i / RATE;
    const e = Math.exp(-t * decay);
    if (e < 1e-4) break;
    ph += ((f0 - f1) * Math.exp(-t * fall) + f1) / RATE;
    out[at + i] += Math.sin(2 * Math.PI * ph) * amp * e;
  }
}

function burst(out: Float32Array, at: number, r: () => number, hz: number, len: number, amp: number, decay: number) {
  const n = Math.floor(RATE * len);
  const lp1 = { y: 0 }, lp2 = { y: 0 };
  const a1 = coef(hz), a2 = coef(hz * 1.45);
  for (let i = 0; i < n && at + i < out.length; i++) {
    const t = i / RATE;
    const v = lowpass(lowpass(r() * 2 - 1, a1, lp1), a2, lp2);
    out[at + i] += v * amp * Math.exp(-t * decay) * 2.8;
  }
}

// 1. Bowed waterphone chime (signature eerie horror resonance)
function chime(r: () => number) {
  const n = Math.floor(RATE * 2.2), dry = new Float32Array(n);
  // Inharmonic metallic waterphone partials with pitch-bending water slosh
  const partials = [
    { f: 196, bend: 14, amp: 0.28, dec: 0.85 },
    { f: 311, bend: -22, amp: 0.24, dec: 1.05 },
    { f: 547, bend: 38, amp: 0.18, dec: 1.35 },
    { f: 863, bend: -45, amp: 0.13, dec: 1.6 },
    { f: 1380, bend: 62, amp: 0.08, dec: 1.9 },
  ];
  const phases = partials.map(() => 0);
  const scrapeRes = resonator(920, 14);
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const bowEnv = Math.min(1, t * 2.4) * Math.exp(-t * 0.72);
    const slosh = Math.sin(2 * Math.PI * 1.35 * t + Math.sin(t * 2.8) * 0.6);
    let v = 0;
    for (let k = 0; k < partials.length; k++) {
      const p = partials[k];
      phases[k] += (p.f + p.bend * slosh) / RATE;
      v += Math.sin(2 * Math.PI * phases[k]) * p.amp * Math.exp(-t * p.dec);
    }
    const rosin = scrapeRes((r() * 2 - 1) * 0.14) * bowEnv;
    dry[i] = (v * bowEnv + rosin * 0.55);
  }
  return applyReverb(dry, 0.55, 0.68, 1.1);
}

// 2. Terrifying inhuman resonant shriek + formant scream + sub-bass impact
function shriek(r: () => number) {
  const n = Math.floor(RATE * 2.0), dry = new Float32Array(n);
  thud(dry, 0, 105, 29, 1.15, 2.2, 5.5);
  const f1 = resonator(680, 9), f2 = resonator(1480, 11), f3 = resonator(2650, 14);
  let p1 = 0, p2 = 0, p3 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE, u = i / n;
    const env = Math.min(1, t * 28) * Math.pow(1 - u, 1.25);
    const vib = Math.sin(t * 72) * 38 + Math.sin(t * 119) * 18;
    const baseF = 340 + 520 * Math.exp(-t * 1.8) + vib;
    p1 += baseF / RATE;
    p2 += (baseF * 1.618 + 90) / RATE; // eerie golden-ratio dissonance
    p3 += (1420 + 620 * Math.exp(-t * 2.6) - vib) / RATE;
    const glottal = Math.tanh((Math.sin(2 * Math.PI * p1) + 0.7 * Math.sin(2 * Math.PI * p2)) * 2.4);
    const screech = Math.sin(2 * Math.PI * p3) * 0.45;
    const breath = (r() * 2 - 1) * 0.42;
    const formed = f1(glottal + breath) * 0.9 + f2(glottal + breath) * 0.75 + f3(screech + breath) * 0.65;
    dry[i] += Math.tanh((formed + screech * 0.4) * 1.35) * env * 0.75;
  }
  return applyReverb(dry, 0.48, 0.64, 0.9);
}

// 3. Crisp stone/gravel footstep (distinct heel strike + toe roll + small grit)
function step(r: () => number) {
  const n = Math.floor(RATE * 0.42), dry = new Float32Array(n);
  thud(dry, 0, 130, 44, 0.75, 24, 20);
  burst(dry, 0, r, 1400, 0.08, 0.65, 36);
  // Subtle second toe-off grit
  const toe = Math.floor(RATE * 0.085);
  thud(dry, toe, 95, 40, 0.35, 30, 22);
  burst(dry, toe, r, 2400, 0.09, 0.48, 32);
  for (let k = 0; k < 5; k++) {
    burst(dry, Math.floor(RATE * (0.02 + r() * 0.16)), r, 3200 + r() * 1800, 0.018, 0.22, 130);
  }
  return applyReverb(dry, 0.22, 0.42, 0.25);
}

// 4. Chilling formant-shaped human-like eerie whisper (two breathy syllables!)
function whisper(r: () => number) {
  const n = Math.floor(RATE * 2.0), dry = new Float32Array(n);
  const hp = { y: 0 };
  const fA = resonator(740, 7), fB = resonator(1850, 9), fC = resonator(3400, 6), sibil = resonator(5600, 5);
  const syllables: Array<[number, number, number]> = [
    [0.05, 0.62, 0.85], // soft inhale / "shhh..."
    [0.78, 0.95, 1.0],  // tense exhaled whisper
  ];
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    let env = 0;
    for (const [s, d, a] of syllables) {
      if (t >= s && t < s + d) {
        const u = (t - s) / d;
        env = Math.max(env, Math.sin(Math.PI * Math.pow(u, 0.7)) * a);
      }
    }
    if (env <= 0) continue;
    const white = r() * 2 - 1;
    const air = white - lowpass(white, coef(320), hp);
    const mod = 0.72 + 0.28 * Math.sin(t * 23 + Math.sin(t * 7));
    const v = (fA(air) * 0.65 + fB(air) * 0.95 + fC(air) * 0.75 + sibil(air) * 0.45) * mod;
    dry[i] = v * env * 1.4;
  }
  return applyReverb(dry, 0.50, 0.60, 0.85);
}

// 5. Three uneven heavy hollow wooden-door/wall knocks with interior room resonance
function knock(r: () => number) {
  const n = Math.floor(RATE * 1.85), dry = new Float32Array(n);
  // Uneven unsettling timing: knock... knock..... KNOCK!
  const hits: Array<[number, number]> = [[0.06, 0.78], [0.54, 0.88], [1.24, 1.05]];
  const wood1 = resonator(185, 10), wood2 = resonator(340, 12), wood3 = resonator(610, 8);
  for (let i = 0; i < n; i++) {
    let exc = 0;
    for (const [sec, gain] of hits) {
      const dt = i / RATE - sec;
      if (dt >= 0 && dt < 0.035) {
        const env = Math.exp(-dt * 120);
        exc += ((r() * 2 - 1) * 0.75 + Math.sin(2 * Math.PI * 125 * dt)) * env * gain;
      }
    }
    dry[i] = (wood1(exc) * 1.3 + wood2(exc) * 0.9 + wood3(exc) * 0.45 + exc * 0.35);
  }
  for (const [sec, gain] of hits) thud(dry, Math.floor(sec * RATE), 140, 62, 0.55 * gain, 20, 24);
  return applyReverb(dry, 0.45, 0.58, 0.75);
}

// 6. Cold flame quench + eerie inward air suction
function snuff(r: () => number) {
  const n = Math.floor(RATE * 0.85), dry = new Float32Array(n);
  const lp = { y: 0 }, hp = { y: 0 };
  thud(dry, 0, 165, 52, 0.48, 16, 16);
  for (let i = 0; i < n; i++) {
    const t = i / RATE, u = i / n;
    const white = r() * 2 - 1;
    const sizzle = lowpass(white, coef(4200 - 3000 * u), lp);
    const high = sizzle - lowpass(sizzle, coef(700), hp);
    const quenchEnv = Math.min(1, t * 45) * Math.exp(-t * 5.2);
    const whooshEnv = Math.sin(Math.PI * u) * 0.35;
    dry[i] += high * quenchEnv * 1.2 + lowpass(white, coef(480), { y: 0 }) * whooshEnv;
  }
  return applyReverb(dry, 0.32, 0.48, 0.45);
}

// 7. Heavy tactile tactical flashlight switch click (metal detent + spring snap)
function click(r: () => number) {
  const n = Math.floor(RATE * 0.14), out = new Float32Array(n);
  const r1 = resonator(2650, 14), r2 = resonator(4800, 10);
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    let exc = 0;
    if (t < 0.009) exc += (r() * 2 - 1) * (1 - t / 0.009) * 1.4;
    if (t >= 0.026 && t < 0.042) exc += (r() * 2 - 1) * Math.exp(-(t - 0.026) * 240) * 1.1;
    out[i] = r1(exc) * 1.2 + r2(exc) * 0.8 + exc * 0.45;
  }
  return out;
}

// 8. Analog EMF / field recorder chirp + brief tape static crackle
function beep(r: () => number) {
  const n = Math.floor(RATE * 0.62), out = new Float32Array(n);
  const lp = { y: 0 };
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    let tone = 0;
    if (t < 0.11) tone = Math.sin(2 * Math.PI * 1340 * t) * Math.exp(-t * 14) * 0.5;
    else if (t >= 0.16 && t < 0.34) tone = Math.sin(2 * Math.PI * 980 * t) * Math.exp(-(t - 0.16) * 11) * 0.42;
    const crackle = (r() > 0.985 ? (r() * 2 - 1) * 0.9 : 0);
    const hiss = lowpass(r() * 2 - 1, coef(2600), lp) * 0.16 * Math.exp(-t * 3.5);
    out[i] = tone + hiss + crackle * 0.35;
  }
  return out;
}

// 9. Visceral deep cinema heartbeat (lub-dub + subtle arterial rush)
function heartbeat(r: () => number) {
  const n = Math.floor(RATE * 0.78), out = new Float32Array(n);
  thud(out, 0, 68, 29, 1.1, 10.5, 13);
  thud(out, Math.floor(RATE * 0.22), 58, 26, 0.82, 12.5, 14);
  burst(out, 0, r, 115, 0.15, 0.26, 15);
  burst(out, Math.floor(RATE * 0.22), r, 100, 0.13, 0.20, 17);
  return out;
}

// 10. NEW: Rusty wooden door slowly creaking open (stick-slip friction + wood cavity!)
function doorCreak(r: () => number) {
  const n = Math.floor(RATE * 1.95), dry = new Float32Array(n);
  const hinge1 = resonator(410, 32), hinge2 = resonator(695, 28), hinge3 = resonator(1180, 22), wood = resonator(175, 12);
  let slipT = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    // Friction rate slows and speeds erratically like a door pushed slowly in the dark
    const speed = 0.55 + 0.45 * Math.sin(u * Math.PI * 2.4);
    slipT -= 1;
    let impulse = 0;
    if (slipT <= 0) {
      impulse = (0.65 + r() * 0.55) * (r() > 0.2 ? 1 : -0.7);
      const periodMs = (0.0045 + 0.009 * (1 - speed)) * (0.8 + r() * 0.4);
      slipT = Math.max(8, Math.floor(RATE * periodMs));
    }
    const env = Math.min(1, u * 7) * Math.min(1, (1 - u) * 5.5) * (0.45 + 0.55 * speed);
    const v = (hinge1(impulse) * 1.1 + hinge2(impulse) * 0.85 + hinge3(impulse) * 0.55 + wood(impulse) * 0.6);
    dry[i] = Math.tanh(v * 1.6) * env;
  }
  return applyReverb(dry, 0.42, 0.56, 0.65);
}

// 11. NEW: Miles-deep subterranean cave boom / hollow tunnel groan
function caveBoom(r: () => number) {
  const n = Math.floor(RATE * 2.4), dry = new Float32Array(n);
  const lp1 = { y: 0 }, lp2 = { y: 0 };
  const tunnel1 = resonator(58, 12), tunnel2 = resonator(94, 14), tunnel3 = resonator(148, 10);
  thud(dry, Math.floor(RATE * 0.08), 82, 27, 1.3, 1.45, 4);
  for (let i = 0; i < n; i++) {
    const t = i / RATE, u = i / n;
    const swell = Math.min(1, t * 3.2) * Math.pow(1 - u, 1.4);
    const nz = lowpass(lowpass(r() * 2 - 1, coef(160 - 70 * u), lp1), coef(240), lp2) * 2.2;
    const res = tunnel1(nz) * 1.1 + tunnel2(nz) * 0.7 + tunnel3(nz) * 0.35;
    dry[i] += (nz * 0.45 + res) * swell;
  }
  return applyReverb(dry, 0.62, 0.74, 1.3);
}

// 12. NEW: Harsh analog bodycam / flashlight electrical static burst + sub drop
function staticBurst(r: () => number) {
  const n = Math.floor(RATE * 0.72), out = new Float32Array(n);
  const bp = resonator(2200, 4.5);
  thud(out, 0, 90, 32, 0.75, 9, 14);
  for (let i = 0; i < n; i++) {
    const t = i / RATE, u = i / n;
    const chop = Math.sin(t * 145) > -0.25 ? 1 : 0.15;
    const env = Math.min(1, t * 60) * Math.pow(1 - u, 1.8) * chop;
    const nz = r() * 2 - 1;
    const hum = Math.sin(2 * Math.PI * 60 * t) * 0.45 + Math.sin(2 * Math.PI * 180 * t) * 0.25;
    out[i] += Math.tanh((bp(nz) * 1.8 + nz * 0.65 + hum) * 1.4) * env * 0.85;
  }
  return out;
}

// 13. NEW: Slow chilling claws / bone scraping across wet stone
function scrape(r: () => number) {
  const n = Math.floor(RATE * 1.55), dry = new Float32Array(n);
  const f1 = resonator(1150, 18), f2 = resonator(2380, 22), f3 = resonator(3750, 16);
  const lp = { y: 0 };
  for (let i = 0; i < n; i++) {
    const t = i / RATE, u = i / n;
    const drag = Math.sin(Math.PI * Math.pow(u, 0.8)) * (0.65 + 0.35 * Math.sin(t * 27));
    const grit = (r() > 0.88 ? (r() * 2 - 1) * 1.6 : (r() * 2 - 1) * 0.35);
    const v = f1(grit) * 0.9 + f2(grit) * 1.0 + f3(grit) * 0.65 + lowpass(grit, coef(900), lp) * 0.3;
    dry[i] = v * drag;
  }
  return applyReverb(dry, 0.44, 0.58, 0.65);
}

// 13b. NEW: Rusted Silent Hill air-raid / foghorn siren echoing across a foggy valley
function siren(r: () => number) {
  const n = Math.floor(RATE * 3.0), dry = new Float32Array(n);
  const horn1 = resonator(420, 6.5), horn2 = resonator(880, 5.2);
  let ph1 = 0, ph2 = 0, phSub = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE, u = i / n;
    // Classic slow metallic wind-up -> dread peak -> hollow dying descent
    const pitchCurve = u < 0.42
      ? Math.pow(u / 0.42, 0.78)
      : u < 0.62
        ? 1.0 - (u - 0.42) * 0.15
        : Math.max(0.18, 0.97 - Math.pow((u - 0.62) / 0.38, 1.15) * 0.79);
    const f = 112 + pitchCurve * 268;
    const fDetune = f * 1.019; // rusted rotor detune creates unsettling beating!
    ph1 += (2 * Math.PI * f) / RATE;
    ph2 += (2 * Math.PI * fDetune) / RATE;
    phSub += (2 * Math.PI * (f * 0.5)) / RATE;
    // Brassy clipped rotor waves + metallic grit
    const raw = Math.tanh((Math.sin(ph1) + 0.55 * Math.sin(ph1 * 2) + 0.35 * Math.sin(ph1 * 3)) * 1.45)
      + 0.72 * Math.tanh((Math.sin(ph2) + 0.45 * Math.sin(ph2 * 2)) * 1.3)
      + 0.35 * Math.sin(phSub)
      + (r() * 2 - 1) * 0.08;
    const env = Math.min(1, t * 1.6) * Math.min(1, (1 - u) * 3.8);
    dry[i] = (horn1(raw) * 0.65 + horn2(raw) * 0.42 + raw * 0.38) * env * 0.78;
  }
  return applyReverb(dry, 0.62, 0.72, 0.72);
}

// 13c. NEW: Sharp wet palm slap against camera glass + eerie fingernail drag downward
function slap(r: () => number) {
  const n = Math.floor(RATE * 1.15), dry = new Float32Array(n);
  const glass = resonator(1850, 14), skin = resonator(320, 4.5), dragRes = resonator(2650, 20);
  thud(dry, 0, 145, 42, 1.35, 16, 22);
  burst(dry, 0, r, 1600, 0.06, 0.95, 38);
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    if (t < 0.08) {
      const imp = (r() * 2 - 1) * Math.exp(-t * 48);
      dry[i] += glass(imp) * 1.4 + skin(imp) * 1.1;
    }
    // Slow squeaky finger drag down the glass (0.20s .. 1.05s)
    if (t >= 0.20 && t <= 1.05) {
      const du = (t - 0.20) / 0.85;
      const env = Math.sin(Math.PI * du) * (0.55 + 0.45 * Math.sin(t * 36));
      const squeak = Math.sin(2 * Math.PI * (1450 - du * 420) * t) * 0.22 + (r() * 2 - 1) * 0.35;
      dry[i] += dragRes(squeak) * env * 0.52;
    }
  }
  return applyReverb(dry, 0.28, 0.42, 0.45);
}

// 13d. NEW: Raspy eerie vulture / crow caw echoing over cursed farms & bone fields
function caw(r: () => number) {
  const n = Math.floor(RATE * 1.15), dry = new Float32Array(n);
  const f1 = resonator(980, 9.5), f2 = resonator(1820, 11.0), f3 = resonator(2950, 10.0);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / RATE, u = i / n;
    // Two-part harsh raspy crow/vulture cry ("KAAAW-kaaw") with rough vocal cord flutter
    const burstEnv = (u < 0.52)
      ? Math.sin(Math.PI * (u / 0.52))
      : (u > 0.62 ? Math.sin(Math.PI * ((u - 0.62) / 0.38)) * 0.72 : 0);
    const pitch = u < 0.52 ? (520 - u * 165) : (480 - (u - 0.62) * 140);
    const flutter = 0.65 + 0.35 * Math.sin(2 * Math.PI * 58 * t);
    ph += (2 * Math.PI * pitch) / RATE;
    const raw = Math.tanh((Math.sin(ph) + 0.7 * Math.sin(ph * 2) + 0.5 * Math.sin(ph * 3) + (r() * 2 - 1) * 0.42) * 1.6) * flutter;
    dry[i] = (f1(raw) * 0.85 + f2(raw) * 1.1 + f3(raw) * 0.65) * burstEnv * 0.72;
  }
  return applyReverb(dry, 0.45, 0.58, 0.75);
}

// 14. NEW AMBIENT LOOP (10s seamless): Evolving sub-bass dread bed + cold cavern wind + faint bowed harmonic
function droneLoop(r: () => number) {
  const sec = 10;
  const n = RATE * sec;
  const out = new Float32Array(n);
  const lp1 = { y: 0 }, lp2 = { y: 0 };
  const windRes = resonator(260, 5.5);
  // Exact integer cycles over 10 seconds so loop seam is 100% click-free!
  const freqs = [36.0, 54.0, 72.1, 108.0, 162.0];
  const amps = [0.46, 0.24, 0.16, 0.08, 0.04];

  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    let tone = 0;
    for (let k = 0; k < freqs.length; k++) {
      const f = Math.round(freqs[k] * sec) / sec;
      const slow = 0.72 + 0.28 * Math.sin(2 * Math.PI * ((k + 1) * 0.1) * t + k);
      tone += Math.sin(2 * Math.PI * f * t + k * 1.1) * amps[k] * slow;
    }
    const rawWind = lowpass(lowpass(r() * 2 - 1, coef(420), lp1), coef(310), lp2);
    const wind = windRes(rawWind) * (0.28 + 0.14 * Math.sin(2 * Math.PI * 0.2 * t));
    out[i] = tone + wind;
  }
  // Smooth 0.6s equal-power crossfade at the seam so wind noise loops invisibly
  const fade = Math.floor(RATE * 0.6);
  for (let i = 0; i < fade; i++) {
    const u = i / fade;
    const a = out[i], b = out[n - fade + i];
    out[i] = a * u + b * (1 - u);
  }
  return out.subarray(0, n - fade);
}

// 15. NEW AMBIENT LOOP (7s seamless): Hypnotic pulsing low harmonic hum for 3D Listening Monolith emitters
function monolithLoop(r: () => number) {
  const sec = 7;
  const n = RATE * sec;
  const out = new Float32Array(n);
  const lp = { y: 0 };
  const baseHz = [56, 84, 168, 252, 392];
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    const pulse = 0.62 + 0.38 * Math.sin(2 * Math.PI * (3 / sec) * t); // 3 hypnotic pulses per 7s
    let v = 0;
    for (let k = 0; k < baseHz.length; k++) {
      const f = Math.round(baseHz[k] * sec) / sec;
      v += Math.sin(2 * Math.PI * f * t + k * 0.8) * (0.34 / (k + 1));
    }
    const dust = lowpass(r() * 2 - 1, coef(520), lp) * 0.08;
    out[i] = v * pulse + dust;
  }
  const fade = Math.floor(RATE * 0.4);
  for (let i = 0; i < fade; i++) {
    const u = i / fade;
    out[i] = out[i] * u + out[n - fade + i] * (1 - u);
  }
  return out.subarray(0, n - fade);
}

function encodeWav(samples: Float32Array): Buffer {
  let peak = 0;
  for (let i = 0; i < samples.length; i++) peak = Math.max(peak, Math.abs(samples[i]));
  const gain = peak > 0.001 ? 0.90 / peak : 1;
  const dataLen = samples.length * 2;
  const buf = Buffer.alloc(44 + dataLen);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataLen, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(RATE, 24);
  buf.writeUInt32LE(RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataLen, 40);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i] * gain));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  return buf;
}

const GENERATORS: Array<[string, number, (r: () => number) => Float32Array]> = [
  ['chime', 101, chime],
  ['shriek', 202, shriek],
  ['step', 303, step],
  ['whisper', 404, whisper],
  ['knock', 505, knock],
  ['snuff', 606, snuff],
  ['click', 707, click],
  ['beep', 808, beep],
  ['heartbeat', 909, heartbeat],
  ['door_creak', 1010, doorCreak],
  ['cave_boom', 1111, caveBoom],
  ['static_burst', 1212, staticBurst],
  ['scrape', 1313, scrape],
  ['siren', 1616, siren],
  ['slap', 1717, slap],
  ['caw', 1818, caw],
  ['drone_loop', 1414, droneLoop],
  ['monolith_loop', 1515, monolithLoop],
];

const checkOnly = process.argv.includes('--check');
fs.mkdirSync(OUT, { recursive: true });
let diffs = 0;

for (const [name, seed, fn] of GENERATORS) {
  const file = path.join(OUT, `${name}.wav`);
  const wav = encodeWav(fn(rng(seed)));
  if (checkOnly) {
    const cur = fs.existsSync(file) ? fs.readFileSync(file) : null;
    if (!cur || !cur.equals(wav)) {
      console.error(`DIFF ${name}.wav`);
      diffs++;
    }
  } else {
    fs.writeFileSync(file, wav);
  }
}

if (checkOnly) {
  if (diffs) process.exit(1);
  console.log(`OK (${GENERATORS.length} sounds match)`);
} else {
  console.log(`Generated ${GENERATORS.length} horror WAV files in ${OUT}`);
}
