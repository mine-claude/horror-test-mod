// Generated from constants.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Shared IDs, tuning constants, and world-modifier gates for Hollow Echo.
// Pure module: safe to import on server, browser, workers, and Node/Bun unit tests.
export const MOD_ID = 'hollow_echo';
export const MODIFIER = Object.freeze({
    horror: `${MOD_ID}:horror`,
    stalker: `${MOD_ID}:stalker`,
    anomalies: `${MOD_ID}:anomalies`,
    bodycam: `${MOD_ID}:bodycam`,
});
export const ITEM = Object.freeze({
    flashlight: `${MOD_ID}:flashlight`,
    camcorder: `${MOD_ID}:camcorder`,
    recorder: `${MOD_ID}:field_recorder`,
    shard: `${MOD_ID}:resonance_shard`,
    tape: `${MOD_ID}:field_tape`,
});
export const BLOCK = Object.freeze({
    snuffedTorch: `${MOD_ID}:snuffed_torch`,
    monolith: `${MOD_ID}:resonance_monolith`,
    ward: `${MOD_ID}:acoustic_ward`,
    ritualAsh: `${MOD_ID}:ritual_ash`,
    fracturedPillar: `${MOD_ID}:fractured_pillar`,
    cairn: `${MOD_ID}:echo_cairn`,
    bonePile: `${MOD_ID}:bone_pile`,
    scarecrow: `${MOD_ID}:cursed_scarecrow`,
    totem: `${MOD_ID}:cursed_totem`,
    tallCorn: `${MOD_ID}:tall_corn`,
    tallWheat: `${MOD_ID}:tall_wheat`,
    crackedAsphalt: `${MOD_ID}:cracked_asphalt`,
    roadLine: `${MOD_ID}:road_line`,
    flickeringLamp: `${MOD_ID}:flickering_lamp`,
});
export const MOB = Object.freeze({
    listener: `${MOD_ID}:hollow_listener`,
    listenerPath: 'hollow_listener',
    crawler: `${MOD_ID}:rib_crawler`,
    crawlerPath: 'rib_crawler',
    wraith: `${MOD_ID}:lens_wraith`,
    wraithPath: 'lens_wraith',
    phantom: `${MOD_ID}:camera_phantom`,
    phantomPath: 'camera_phantom',
    doppelganger: `${MOD_ID}:doppelganger`,
    doppelgangerPath: 'doppelganger',
    vulture: `${MOD_ID}:omen_vulture`,
    vulturePath: 'omen_vulture',
    peeker: `${MOD_ID}:tree_peeker`,
    peekerPath: 'tree_peeker',
});
export const SOUND_NAMES = Object.freeze([
    'chime', 'shriek', 'step', 'whisper', 'knock', 'snuff', 'click', 'beep', 'heartbeat',
    'door_creak', 'cave_boom', 'static_burst', 'scrape', 'siren', 'slap', 'caw',
    'rustle', 'neck_snap', 'skitter',
]);
export const AMBIENT_SOUND_NAMES = Object.freeze([
    'drone_loop', 'monolith_loop', 'rain_loop',
]);
export const soundId = (name) => `${MOD_ID}:${name}`;
export const PARTICLE = Object.freeze({
    coldSmoke: `${MOD_ID}:cold_smoke`,
    echoDust: `${MOD_ID}:echo_dust`,
    wardMote: `${MOD_ID}:ward_mote`,
});
export const DAMAGE = Object.freeze({
    claw: `${MOD_ID}:echo_claw`,
});
export const TUNING = Object.freeze({
    // Flashlight & Camcorder
    flashlightMaxDur: 600, // seconds of beam (10 min)
    camcorderMaxDur: 480, // seconds of night vision (8 min)
    flashlightRange: 26, // blocks where beam blinds/slows the Listener
    flashlightConeCos: 0.89, // ~27 deg half-angle cone
    // Acoustic Ward protection radius
    wardRadius: 16,
    // Listener AI distances & timings (all in game ms / blocks)
    sightRange: 38,
    watchMinDist: 13,
    watchMaxDist: 25,
    stareDot: 0.90, // ~25 deg: player is looking straight at the Listener
    stareTriggerMs: 1400, // staring for 1.4s makes it vanish or shriek
    flashlightBlindMs: 1800, // holding beam on it for 1.8s forces retreat
    shriekMs: 1200,
    vanishMs: 1600,
    retreatMs: 3600,
    attackRange: 2.5,
    attackCooldownMs: 1300,
    attackDamage: 6,
    giveUpDist: 44,
    stalkSpeed: 3.1,
    huntSpeed: 5.4,
    retreatSpeed: 6.2,
    // Anomaly & dread timings (game seconds)
    caveY: 46,
    phantomMinCooldownS: 28,
    snuffMinCooldownS: 45,
    monolithSpawnCooldownS: 120,
    snuffRadius: 11,
    dreadRiseNear: 0.22,
    dreadRiseDark: 0.035,
    dreadDecaySafe: 0.14,
});
export const LISTENER_POSES = Object.freeze({
    watch: 'watch',
    stalk: 'stalk',
    shriek: 'shriek',
    hunt: 'hunt',
    retreat: 'retreat',
    vanish: 'vanish',
});
/** Master modifier gate: false = zero horror CPU everywhere. */
export function horrorOn(ctx) {
    try {
        return ctx?.modifiers?.has(MODIFIER.horror) ? ctx.modifiers.enabled(MODIFIER.horror) : true;
    }
    catch {
        return true;
    }
}
export function stalkerOn(ctx) {
    try {
        return horrorOn(ctx) && (!ctx?.modifiers?.has(MODIFIER.stalker) || ctx.modifiers.enabled(MODIFIER.stalker));
    }
    catch {
        return true;
    }
}
export function anomaliesOn(ctx) {
    try {
        return horrorOn(ctx) && (!ctx?.modifiers?.has(MODIFIER.anomalies) || ctx.modifiers.enabled(MODIFIER.anomalies));
    }
    catch {
        return true;
    }
}
export function bodycamOn(ctx) {
    try {
        return horrorOn(ctx) && (!ctx?.modifiers?.has(MODIFIER.bodycam) || ctx.modifiers.enabled(MODIFIER.bodycam));
    }
    catch {
        return true;
    }
}
