// @ts-check
// Slow-burn Suspense Director v3 (pure, deterministic, game-clock driven):
//   - 4 organic escalation phases (0 = False Calm, 1 = Strange Signs, 2 = Watched & Sabotaged, 3 = Paranoia & Hunt);
//   - 17 distinct horror events & 3D structures with a strict non-repeating deck so nothing feels repetitive!
import { hash01 } from './math.ts';

export type HorrorEventId =
  | 'vulto'       // Distant horizon apparition that instantly vanishes in cold mist when looked at / approached
  | 'olhos'       // Pure 3D watching glowing slits in the dark that blink out the instant you look / shine flashlight!
  | 'sombra'      // Tall gaunt 3D shadow darting across the outer corner of your peripheral vision for 0.55s!
  | 'porta'       // Silent sabotage: nearby door creaks open by itself (door_creak HRTF!) OR torch behind you snuffs out
  | 'batidas'     // 3 uneven heavy hollow knocks / claw scrape / footsteps behind a wall in binaural 3D HRTF!
  | 'falha'       // Flashlight electrical static burst & 1.8s blackout (45% chance an apparition awaits when it returns!)
  | 'calafrio'    // Close-ear formant whisper + FOV tighten + cold shiver + subliminal flash
  | 'sinal'       // Phantom signal spike on the Field Recorder pointing right behind your back
  | 'espiada'     // Peripheral corner peek apparition
  | 'aviso'       // Creepy contextual warning (fake join, real behind-you coordinates, "why did you stop?")
  | 'cairn'       // Blair-Witch stacked 3D Stone Cairn silently placed near your path
  | 'escavacao'   // Deep subterranean cave boom + claw scrape + uncanny 2-high narrow dark stone tunnel alcove
  | 'monolito'    // Full 3D Listening Site structure (ring of fractured pillars + living floating Monolith anomaly)
  | 'acampamento' // Abandoned Expedition Zero Point camp with snuffed torches & dropped 3D cassette tape
  | 'porta_nada'  // Surreal solitary Doorway standing alone in nowhere with cold ash
  | 'breu'        // Rare ~75s Blackout Fog Night (Silent Hill siren, eclipse sky darkening, heavy fog, drone)
  | 'sangue'      // Blood Rain (~85s rusted siren, crimson sky, 3D blood rain, red mist, dripping blood on LCD & beats!)
  | 'sirene'      // Distant rusted Silent Hill air-raid siren echoing across the foggy valley after 2.4s dead silence
  | 'fundo'       // 100% SILENT Hereditary/Conjuring background lurker (zero sound, zero flash, zero chat!)
  | 'falso_susto' // Hitchcock false-scare behind you -> 4.5s quiet relief -> real delayed payoff!
  | 'gaslight'    // Silent Skinamarink/P.T. behind-your-back world change (door opens, torch snuffs, ash appears)
  | 'mao'         // Visceral 3D pale gaunt hand slaps & claws down your camera/screen leaving a 12s smudged handprint!
  | 'vhs'         // Analog Horror overwritten VHS tape bleed frame inside the Camcorder LCD (Sinister style)
  | 'outro'       // "O Outro" (It Follows / Mandela Catalogue uncanny Doppelganger standing silently in the fog)
  | 'espreitador' // Forest horror: Tree Peeker hiding behind a real tree trunk, peeking 45 deg out & snapping back!
  | 'urubus'      // Omen Vultures circling overhead in slow spirals with echoing caws
  | 'fazenda'     // Full Cursed Abandoned Farm (ruined barn, animated Scarecrow, 3D Bone Piles & circling Vultures!)
  | 'altar'       // Cursed Bone Altar ringed by 4 animated 3D Bone Totems, Bone Piles & circling Vultures
  | 'capela'      // Ruined Abandoned Chapel with fractured arches, wooden pews, Bone Altar & Totem
  | 'milharal'    // 15x15 towering 1.875-block Cursed Cornfield & Dead Wheat maze with animated Scarecrow & Vultures
  | 'estrada'     // 27-block Abandoned Cracked Asphalt Highway with 3 procedurally flickering 3D streetlamps!
  | 'casa'        // 2-story Abandoned Horror Farmhouse with porch, attic stairs, Bone Totem & Flickering Porch Lamp
  | 'vila'        // Full Cursed Crossroads: Asphalt Highway + Flickering Lamps + Horror House + Tall Cornfield!
  | 'rastejador'  // Ambush: a 6-legged Rib Crawler drops nearby in the dark with wet-stone scraping
  | 'espectro'    // Static Phantom: a floating Lens Wraith manifests with heavy camcorder static
  | 'fantasma'    // Camera-Only Ghost: 100% invisible to the naked eye, visible ONLY inside the 3D Camcorder LCD!
  | 'cacada';     // Climax: resonant shriek + brief panic lowpass muffle + frantic insect-gallop hunt

export const ALL_EVENT_IDS: readonly HorrorEventId[] = Object.freeze([
  'vulto', 'olhos', 'sombra', 'porta', 'batidas', 'falha', 'calafrio', 'sinal', 'espiada',
  'aviso', 'cairn', 'escavacao', 'monolito', 'acampamento', 'porta_nada', 'breu', 'sangue',
  'sirene', 'fundo', 'falso_susto', 'gaslight', 'mao', 'vhs', 'outro',
  'espreitador', 'urubus', 'fazenda', 'altar', 'capela', 'milharal', 'estrada', 'casa', 'vila',
  'rastejador', 'espectro', 'fantasma', 'cacada',
]);

export interface DirectorConditions {
  phase: 0 | 1 | 2 | 3;
  inDark: boolean;
  inCave: boolean;
  flashlightOn: boolean;
  hasRecorder: boolean;
  hasDoorOrTorch: boolean;
  blackoutActive: boolean;
  recentEvents: readonly HorrorEventId[];
  seed: number;
}

export function phaseFromExposure(exposure: number): 0 | 1 | 2 | 3 {
  if (exposure >= 240) return 3;
  if (exposure >= 115) return 2;
  if (exposure >= 35) return 1;
  return 0;
}

export function nextQuietGapSeconds(phase: 0 | 1 | 2 | 3, seed: number): number {
  const ranges: Record<number, [number, number]> = {
    0: [120, 210],
    1: [85, 155],
    2: [65, 125],
    3: [55, 105],
  };
  const [lo, hi] = ranges[phase] ?? [90, 150];
  return Math.round(lo + hash01(seed * 97 + phase * 13) * (hi - lo));
}

export function pickNextHorrorEvent(c: DirectorConditions): HorrorEventId {
  const pool: Array<[HorrorEventId, number]> = [];

  // Phase 0: subtle unease — silent background lurker, gaslighting, warnings, distant knocks, cairn
  pool.push(['fundo', c.phase === 0 ? 4.2 : 3.2]);
  pool.push(['aviso', c.phase === 0 ? 4.5 : 2.5]);
  pool.push(['batidas', c.phase === 0 ? 4 : 2.8]);
  pool.push(['cairn', c.phase === 0 ? 2.8 : 2]);
  if (!c.inCave) pool.push(['urubus', 2.4]);
  if (c.hasDoorOrTorch) pool.push(['gaslight', 3.6]);
  if (c.inDark) pool.push(['acampamento', 1.4]);

  // Phase 1+: Hitchcock false scares, Tree Peeker, cursed bone altar/farm, VHS bleed, peripheral eyes & shadows
  if (c.phase >= 1) {
    pool.push(['falso_susto', 3.8]);
    if (!c.inCave) pool.push(['espreitador', 3.6]);
    pool.push(['olhos', 4.0]);
    pool.push(['sombra', 3.4]);
    pool.push(['vulto', 3.2]);
    pool.push(['vhs', 2.8]);
    pool.push(['calafrio', 2.6]);
    pool.push(['sirene', 2.2]);
    if (c.hasDoorOrTorch) pool.push(['porta', 3.2]);
    if (c.hasRecorder) pool.push(['sinal', 2.6]);
    if (c.inDark) pool.push(['porta_nada', 1.5]);
    if (c.inDark && !c.inCave) pool.push(['altar', 1.6]);
    if (c.inDark && !c.inCave) pool.push(['fazenda', 1.4]);
    if (c.inDark && !c.inCave) pool.push(['milharal', 1.6]);
    if (c.inDark && !c.inCave) pool.push(['estrada', 1.5]);
  }

  // Phase 2+: 3D hand slap on camera, Doppelganger, Camera Phantom, Ruined Chapel, Abandoned House, Crossroads
  if (c.phase >= 2) {
    if (c.flashlightOn) pool.push(['falha', 4.0]);
    pool.push(['mao', 3.6]);
    pool.push(['espiada', 3.0]);
    pool.push(['escavacao', c.inCave ? 4.0 : 1.6]);
    if (c.inDark) pool.push(['outro', 3.2]);
    if (c.inDark && !c.inCave) pool.push(['capela', 1.5]);
    if (c.inDark && !c.inCave) pool.push(['casa', 1.5]);
    if (c.inDark && !c.inCave) pool.push(['vila', 1.0]);
    if (c.inCave || c.inDark) pool.push(['rastejador', c.inCave ? 3.6 : 2.2]);
    if (c.inDark) pool.push(['espectro', 2.8]);
    if (c.inDark) pool.push(['fantasma', 3.6]);
    if (c.inDark) pool.push(['monolito', 2.4]);
  }

  // Phase 3: Blackout Fog Night, Blood Rain & The Hunt
  if (c.phase >= 3 && c.inDark) {
    if (!c.blackoutActive) pool.push(['breu', 2.6]);
    pool.push(['sangue', 2.9]);
    pool.push(['cacada', 3.2]);
  }

  // Strictly avoid repeating the last 3 events
  const recent = new Set(c.recentEvents.slice(-3));
  const filtered = pool.filter(([id]) => !recent.has(id));
  const active = filtered.length ? filtered : pool;

  const total = active.reduce((sum, [, w]) => sum + w, 0);
  let roll = hash01(c.seed * 53 + c.phase * 19) * total;
  for (const [id, w] of active) {
    roll -= w;
    if (roll <= 0) return id;
  }
  return active[0][0];
}

export type BloodRainBeatId =
  | 'snuff_sabotage'       // Nearby torches die / door creaks + chilling rain warning
  | 'lightning_silhouette' // Synced crimson lightning flash revealing a distant Listener apparition + eyes/shadow!
  | 'rain_footsteps'       // Wet footsteps splashing right behind you + cold whisper
  | 'ritual_omen'          // Cold ritual ash / cairn silently appears behind your path
  | 'rain_phantom'         // Camera-Only Ghost (or Lens Wraith) emerges silently in the blood rain!
  | 'storm_interference';  // Close lightning scrambles Flashlight/Camcorder with VHS static + subliminal flash

export const BLOOD_RAIN_BEATS: readonly BloodRainBeatId[] = Object.freeze([
  'snuff_sabotage',
  'lightning_silhouette',
  'rain_footsteps',
  'ritual_omen',
  'rain_phantom',
  'storm_interference',
]);

/**
 * Deterministic escalating horror sequence during Blood Rain (~85s):
 * cycles through distinct terrifying storm beats without repeating back-to-back.
 */
export function pickBloodRainBeat(beatIndex: number, seed: number): BloodRainBeatId {
  if (beatIndex === 0) return hash01(seed * 23) < 0.55 ? 'snuff_sabotage' : 'rain_footsteps';
  if (beatIndex === 1) return 'lightning_silhouette';
  if (beatIndex === 2) return hash01(seed * 41) < 0.65 ? 'rain_phantom' : 'ritual_omen';
  if (beatIndex === 3) return 'storm_interference';
  const rest: BloodRainBeatId[] = ['lightning_silhouette', 'rain_footsteps', 'rain_phantom', 'ritual_omen', 'storm_interference'];
  return rest[Math.floor(hash01(seed * 67 + beatIndex * 19) * rest.length) % rest.length];
}
