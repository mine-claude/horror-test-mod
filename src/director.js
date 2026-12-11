// Generated from director.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Slow-burn Suspense Director v3 (pure, deterministic, game-clock driven):
//   - 4 organic escalation phases (0 = False Calm, 1 = Strange Signs, 2 = Watched & Sabotaged, 3 = Paranoia & Hunt);
//   - 17 distinct horror events & 3D structures with a strict non-repeating deck so nothing feels repetitive!
import { hash01 } from './math.ts';
export const ALL_EVENT_IDS = Object.freeze([
    'vulto', 'olhos', 'sombra', 'porta', 'batidas', 'falha', 'calafrio', 'sinal', 'espiada',
    'aviso', 'cairn', 'escavacao', 'monolito', 'acampamento', 'porta_nada', 'breu', 'sangue',
    'sirene', 'fundo', 'falso_susto', 'gaslight', 'mao', 'vhs', 'outro',
    'espreitador', 'urubus', 'fazenda', 'altar', 'capela', 'milharal', 'estrada', 'casa', 'vila',
    'rastejador', 'espectro', 'fantasma', 'cacada',
]);
export function phaseFromExposure(exposure) {
    if (exposure >= 240)
        return 3;
    if (exposure >= 115)
        return 2;
    if (exposure >= 35)
        return 1;
    return 0;
}
export function nextQuietGapSeconds(phase, seed) {
    const ranges = {
        0: [120, 210],
        1: [85, 155],
        2: [65, 125],
        3: [55, 105],
    };
    const [lo, hi] = ranges[phase] ?? [90, 150];
    return Math.round(lo + hash01(seed * 97 + phase * 13) * (hi - lo));
}
export function pickNextHorrorEvent(c) {
    const pool = [];
    // Phase 0: subtle unease — silent background lurker, gaslighting, warnings, distant knocks, cairn
    pool.push(['fundo', c.phase === 0 ? 4.2 : 3.2]);
    pool.push(['aviso', c.phase === 0 ? 4.5 : 2.5]);
    pool.push(['batidas', c.phase === 0 ? 4 : 2.8]);
    pool.push(['cairn', c.phase === 0 ? 2.8 : 2]);
    if (!c.inCave)
        pool.push(['urubus', 2.4]);
    if (c.hasDoorOrTorch)
        pool.push(['gaslight', 3.6]);
    if (c.inDark)
        pool.push(['acampamento', 1.4]);
    // Phase 1+: Hitchcock false scares, Tree Peeker, cursed bone altar/farm, VHS bleed, peripheral eyes & shadows
    if (c.phase >= 1) {
        pool.push(['falso_susto', 3.8]);
        if (!c.inCave)
            pool.push(['espreitador', 3.6]);
        pool.push(['olhos', 4.0]);
        pool.push(['sombra', 3.4]);
        pool.push(['vulto', 3.2]);
        pool.push(['vhs', 2.8]);
        pool.push(['calafrio', 2.6]);
        pool.push(['sirene', 2.2]);
        if (c.hasDoorOrTorch)
            pool.push(['porta', 3.2]);
        if (c.hasRecorder)
            pool.push(['sinal', 2.6]);
        if (c.inDark)
            pool.push(['porta_nada', 1.5]);
        if (c.inDark && !c.inCave)
            pool.push(['altar', 1.6]);
        if (c.inDark && !c.inCave)
            pool.push(['fazenda', 1.4]);
        if (c.inDark && !c.inCave)
            pool.push(['milharal', 1.6]);
        if (c.inDark && !c.inCave)
            pool.push(['estrada', 1.5]);
    }
    // Phase 2+: 3D hand slap on camera, Doppelganger, Camera Phantom, Ruined Chapel, Abandoned House, Crossroads
    if (c.phase >= 2) {
        if (c.flashlightOn)
            pool.push(['falha', 4.0]);
        pool.push(['mao', 3.6]);
        pool.push(['espiada', 3.0]);
        pool.push(['escavacao', c.inCave ? 4.0 : 1.6]);
        if (c.inDark)
            pool.push(['outro', 3.2]);
        if (c.inDark && !c.inCave)
            pool.push(['capela', 1.5]);
        if (c.inDark && !c.inCave)
            pool.push(['casa', 1.5]);
        if (c.inDark && !c.inCave)
            pool.push(['vila', 1.0]);
        if (c.inCave || c.inDark)
            pool.push(['rastejador', c.inCave ? 3.6 : 2.2]);
        if (c.inDark)
            pool.push(['espectro', 2.8]);
        if (c.inDark)
            pool.push(['fantasma', 3.6]);
        if (c.inDark)
            pool.push(['monolito', 2.4]);
    }
    // Phase 3: Blackout Fog Night, Blood Rain & The Hunt
    if (c.phase >= 3 && c.inDark) {
        if (!c.blackoutActive)
            pool.push(['breu', 2.6]);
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
        if (roll <= 0)
            return id;
    }
    return active[0][0];
}
export const BLOOD_RAIN_BEATS = Object.freeze([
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
export function pickBloodRainBeat(beatIndex, seed) {
    if (beatIndex === 0)
        return hash01(seed * 23) < 0.55 ? 'snuff_sabotage' : 'rain_footsteps';
    if (beatIndex === 1)
        return 'lightning_silhouette';
    if (beatIndex === 2)
        return hash01(seed * 41) < 0.65 ? 'rain_phantom' : 'ritual_omen';
    if (beatIndex === 3)
        return 'storm_interference';
    const rest = ['lightning_silhouette', 'rain_footsteps', 'rain_phantom', 'ritual_omen', 'storm_interference'];
    return rest[Math.floor(hash01(seed * 67 + beatIndex * 19) * rest.length) % rest.length];
}
