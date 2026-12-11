// Generates every sound of Hollow Echo with the ElevenLabs sound-effects model, then converts each
// take into the format the mod ships: 16-bit mono WAV at 32 kHz, trimmed, faded and levelled to one loudness.
//
//   node tools/gen-eleven-sounds.mjs generate <outDir> [name...]   two raw takes per sound (spends credits)
//   node tools/gen-eleven-sounds.mjs install <outDir> name=take...  converts the chosen takes into sounds/
//
// Signing in is `npx -y @elevenlabs/cli@latest onboard init`; the CLI keeps the credential, this file never sees it.
// Generation is not deterministic, so sounds/ELEVENLABS.json records the prompt behind each installed file.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SOUNDS = path.join(HERE, '..', 'sounds');
const MODEL = 'eleven_text_to_sound_v3';
const RATE = 32000;
const TARGET_RMS_DB = -18;
const AMBIENT_RMS_DB = -20; // the looping beds sit a little under the effects
const PEAK_CEILING = 0.9;
const TAKES = ['a', 'b'];

export const PROMPTS = {
  whisper: { seconds: 3, text: 'Close breathy unintelligible human whisper right behind the listener, dry, intimate, unsettling, horror, no music' },
  caw: { seconds: 2, text: 'A single crow cawing twice, harsh and hoarse, outdoors in a quiet foggy field, slight distance, no other birds' },
  door_creak: { seconds: 3, text: 'Old heavy wooden door slowly creaking open on rusty hinges in an empty house, long groan, no music' },
  shriek: { seconds: 3, text: 'Inhuman creature shriek, piercing raspy scream that drops into a guttural growl, horror monster, close, no music' },
  step: { seconds: 0.8, text: 'Single dry footstep on gravel and loose stones, close, no ambience' },
  scrape: { seconds: 2.5, text: 'Claws slowly dragging across wet stone, long grinding scrape, close, cave, horror' },
  knock: { seconds: 2.5, text: 'Three slow heavy knocks on a hollow wooden wall, uneven spacing, empty room' },
  slap: { seconds: 1.5, text: 'Open hand slapping hard against a glass window pane, then skin squeaking as it drags down the glass, close' },
  cave_boom: { seconds: 4, text: 'Deep distant underground rumble and boom, a huge cavern groaning far below, low sub bass, long echoing tail' },
  rustle: { seconds: 1.2, text: 'Someone pushing through tall dry corn stalks, quick dry leaves rustling and brushing, close, no wind' },
  neck_snap: { seconds: 1, text: 'Sickening neck snap, wet bone crack and cartilage crunch, close, horror, dry' },
  skitter: { seconds: 1.5, text: 'Large insect-like creature skittering fast across stone, rapid clicking of many hard bony legs, close, horror' },
  rain_loop: { seconds: 10, loop: true, text: 'Heavy thick rain falling on dirt and leaves, dense downpour, slightly viscous drops, dark ominous, no thunder, no music' },
  chime: { seconds: 3.5, text: 'Waterphone bowed slowly, eerie metallic wavering tone with a long dark resonant tail, horror film sting, no melody' },
  snuff: { seconds: 1.3, text: 'A torch flame suddenly blown out, quick whoosh of air then a short hiss of smoke, close, dry' },
  drone_loop: { seconds: 10, loop: true, text: 'Dark ambient horror drone, deep sub bass rumble with faint cold wind and distant metallic groans, slow, oppressive, no melody, no rhythm' },
  heartbeat: { seconds: 0.8, text: 'One single human heartbeat, deep muffled lub-dub heard from inside the chest, low thump, no ambience' },
  click: { seconds: 0.5, text: 'Single click of a heavy metal flashlight push button switch, crisp mechanical, very close, dry' },
  beep: { seconds: 0.6, text: 'Short electronic beep of an old handheld tape recorder, small speaker, slightly distorted, single tone' },
  static_burst: { seconds: 0.8, text: 'Sudden short burst of analog radio static and electrical interference, harsh crackle, abrupt cut' },
  monolith_loop: { seconds: 7, loop: true, text: 'Low pulsing resonant hum of a huge ancient stone, deep harmonic throb, slow hypnotic pulse, ominous, no melody' },
  siren: { seconds: 4, text: 'Distant old mechanical air raid siren winding up and wailing, rusty, eerie, echoing over an empty town' },
};

function generate(outDir, names) {
  fs.mkdirSync(outDir, { recursive: true });
  for (const name of names.length ? names : Object.keys(PROMPTS)) {
    const p = PROMPTS[name];
    if (!p) throw new Error(`unknown sound "${name}"`);
    for (const take of TAKES) {
      const file = path.join(outDir, `${name}_${take}.wav`);
      const r = spawnSync('npx', ['-y', '@elevenlabs/cli@latest', 'text-to-sound-effects', 'convert',
        '--text', `"${p.text}"`, '--model-id', MODEL, '--duration-seconds', String(p.seconds),
        '--prompt-influence', '0.6', ...(p.loop ? ['--loop', 'true'] : []), '--output-format', 'wav_44100', '--output', `"${file}"`, '--quiet'],
      { encoding: 'utf8', shell: true });
      if (r.status !== 0 || !fs.existsSync(file)) throw new Error(`${name}_${take}: ${(r.stderr || r.stdout).trim().slice(0, 400)}`);
      console.log(`${name}_${take}.wav  ${fs.statSync(file).size} bytes`);
    }
  }
}

/** Reads a PCM 16-bit WAV into one mono Float32Array. */
function readWav(file) {
  const b = fs.readFileSync(file);
  let o = 12, fmt = null, data = null;
  while (o + 8 <= b.length) {
    const id = b.toString('ascii', o, o + 4), size = b.readUInt32LE(o + 4);
    if (id === 'fmt ') fmt = { channels: b.readUInt16LE(o + 10), rate: b.readUInt32LE(o + 12), bits: b.readUInt16LE(o + 22) };
    if (id === 'data') { data = b.subarray(o + 8, Math.min(b.length, o + 8 + size)); break; }
    o += 8 + size + (size & 1);
  }
  if (!fmt || !data || fmt.bits !== 16) throw new Error(`${file}: expected 16-bit PCM WAV`);
  const frames = Math.floor(data.length / 2 / fmt.channels);
  const mono = new Float32Array(frames);
  for (let i = 0; i < frames; i++) {
    let s = 0;
    for (let c = 0; c < fmt.channels; c++) s += data.readInt16LE((i * fmt.channels + c) * 2);
    mono[i] = s / fmt.channels / 32768;
  }
  return { mono, rate: fmt.rate };
}

/** Windowed-sinc resampler: the lowpass sits at the lower of the two Nyquist limits, so nothing aliases. */
function resample(src, from, to) {
  if (from === to) return src;
  const ratio = from / to, cutoff = Math.min(1, to / from), half = 16;
  const out = new Float32Array(Math.floor(src.length / ratio));
  for (let i = 0; i < out.length; i++) {
    const center = i * ratio, first = Math.ceil(center - half / cutoff), last = Math.floor(center + half / cutoff);
    let acc = 0, norm = 0;
    for (let j = first; j <= last; j++) {
      if (j < 0 || j >= src.length) continue;
      const x = (j - center) * cutoff;
      const sinc = x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
      const w = sinc * (0.5 + 0.5 * Math.cos((Math.PI * x) / half));
      acc += src[j] * w; norm += w;
    }
    out[i] = norm ? acc / norm : 0;
  }
  return out;
}

/** Cuts leading and trailing near-silence, keeping a short margin so attacks and tails stay whole. */
function trim(x) {
  const floor = 0.004, lead = Math.floor(RATE * 0.01), tail = Math.floor(RATE * 0.08);
  let a = 0, b = x.length - 1;
  while (a < b && Math.abs(x[a]) < floor) a++;
  while (b > a && Math.abs(x[b]) < floor) b--;
  return x.subarray(Math.max(0, a - lead), Math.min(x.length, b + tail));
}

function level(x, targetDb, faded) {
  let dc = 0;
  for (const s of x) dc += s;
  dc /= x.length;
  let sum = 0, peak = 0;
  for (let i = 0; i < x.length; i++) { x[i] -= dc; sum += x[i] * x[i]; peak = Math.max(peak, Math.abs(x[i])); }
  const rms = Math.sqrt(sum / x.length) || 1e-9;
  const gain = Math.min(10 ** (targetDb / 20) / rms, PEAK_CEILING / (peak || 1e-9));
  const fadeIn = Math.floor(RATE * 0.004), fadeOut = Math.floor(RATE * 0.06);
  for (let i = 0; i < x.length; i++) {
    const f = faded ? Math.min(1, i / fadeIn, (x.length - 1 - i) / fadeOut) : 1;
    x[i] *= gain * f;
  }
  return x;
}

function writeWav(file, x) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(RATE, 24); b.writeUInt32LE(RATE * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34);
  b.write('data', 36); b.writeUInt32LE(x.length * 2, 40);
  for (let i = 0; i < x.length; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2);
  fs.writeFileSync(file, b);
}

function install(outDir, picks) {
  const logFile = path.join(SOUNDS, 'ELEVENLABS.json');
  const log = fs.existsSync(logFile) ? JSON.parse(fs.readFileSync(logFile, 'utf8')) : {};
  for (const pick of picks) {
    const [name, take] = pick.split('=');
    if (!PROMPTS[name] || !take) throw new Error(`expected name=take, got "${pick}"`);
    const { mono, rate } = readWav(path.join(outDir, `${name}_${take}.wav`));
    // A loop keeps its exact length and its edges: trimming or fading either end would break the seam.
    const loop = !!PROMPTS[name].loop;
    const resampled = resample(mono, rate, RATE);
    const x = level(Float32Array.from(loop ? resampled : trim(resampled)), loop ? AMBIENT_RMS_DB : TARGET_RMS_DB, !loop);
    writeWav(path.join(SOUNDS, `${name}.wav`), x);
    log[name] = { source: 'ElevenLabs sound effects', model: MODEL, prompt: PROMPTS[name].text, generated: new Date().toISOString().slice(0, 10) };
    console.log(`${name}.wav  ${(x.length / RATE).toFixed(2)}s  ${((44 + x.length * 2) / 1024).toFixed(0)} KB`);
  }
  fs.writeFileSync(logFile, `${JSON.stringify(log, null, 2)}\n`);
}

const [mode, outDir, ...rest] = process.argv.slice(2);
if (mode === 'generate' && outDir) generate(outDir, rest);
else if (mode === 'install' && outDir && rest.length) install(outDir, rest);
else { console.error('usage: gen-eleven-sounds.mjs generate <outDir> [name...] | install <outDir> name=take...'); process.exit(1); }
