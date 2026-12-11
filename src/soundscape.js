// Generated from soundscape.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Client 3D HRTF Horror Soundscape Engine (ctx.audio):
//   - Binaural 3D spatial SFX with automatic cave/room acoustics and wall occlusion (`horror_fx`);
//   - Evolving seamless sub-bass dread bed (`drone_loop`) that stays completely silent when calm, swells in during
//     dread/blackout, and drops into an eerie acoustic vacuum (dead silence) right before a shock!
//   - Rain bed (`rain_loop`) that follows the Blood Rain intensity;
//   - Live 3D HRTF emitter (`monolith_loop`) attached to the nearest Listening Monolith so its pulsing resonance
//     pans naturally around headphones and muffles behind stone walls;
//   - Dynamic heartbeat acceleration + brief panic lowpass muffle ("tunnel vision" audio) on intense shrieks.
import { clamp } from './math.ts';
/** Pure drone target volume curve: dead silent when calm, oppressive during blackout or high dread. */
export function droneTargetVolume(dread, blackout, ducked) {
    if (ducked)
        return 0;
    const level = Math.max(clamp(dread - 0.14, 0, 1) * 0.56, clamp(blackout, 0, 1) * 0.44);
    return clamp(level, 0, 0.55);
}
/** Pure heartbeat interval (ms) & volume from dread (0..1); returns null below threshold. */
export function heartbeatTiming(dread) {
    if (!(dread > 0.38))
        return null;
    const u = clamp((dread - 0.38) / 0.62, 0, 1);
    return {
        intervalMs: Math.round(1240 - u * 690),
        volume: clamp(0.14 + u * 0.66, 0, 0.8),
    };
}
export function createHorrorSoundscape(ctx) {
    let fxBus = null;
    let droneBus = null;
    let heartBus = null;
    let droneVoice = null;
    let rainBus = null;
    let rainVoice = null;
    let rainVol = 0;
    let monolithEmitter = null;
    let droneVol = 0;
    let duckUntilMs = 0;
    let muffleUntilMs = 0;
    let muffled = false;
    let nextBeatAtMs = 0;
    let nextStaticAtMs = 0;
    let lastMonoKey = '';
    try {
        fxBus = ctx.audio?.bus?.('horror_fx', { volume: 0.92, environment: true }) ?? null;
        droneBus = ctx.audio?.bus?.('horror_drone', { volume: 0.0, environment: false }) ?? null;
        rainBus = ctx.audio?.bus?.('horror_rain', { volume: 0.85, environment: false }) ?? null;
        heartBus = ctx.audio?.bus?.('horror_heart', { volume: 0.80, environment: true }) ?? null;
    }
    catch { /* server or no Web Audio */ }
    /** Plays a 3D HRTF positional (or central) sound on the acoustic horror FX bus. */
    function play3d(name, opts = {}) {
        if (!fxBus)
            return;
        try {
            const playOpts = {
                volume: clamp(opts.volume ?? 0.9, 0, 1),
                rate: clamp(opts.rate ?? 1, 0.25, 4),
            };
            if (Number.isFinite(opts.x) && Number.isFinite(opts.y) && Number.isFinite(opts.z)) {
                playOpts.position = { x: opts.x, y: opts.y, z: opts.z };
                playOpts.radius = clamp(opts.radius ?? 28, 1, 128);
            }
            fxBus.play(name, playOpts);
        }
        catch { /* audio budget or uninitialized context */ }
    }
    /** Drops the ambient drone to dead silence briefly so a scare hits out of an acoustic vacuum. */
    function duck(ms, nowMs) {
        duckUntilMs = Math.max(duckUntilMs, nowMs + Math.max(100, ms));
    }
    /** Applies brief panic tunnel-vision lowpass muffle on the FX bus after a close shriek. */
    function muffle(ms, nowMs) {
        muffleUntilMs = Math.max(muffleUntilMs, nowMs + Math.max(200, ms));
        if (!muffled && fxBus?.setEffects) {
            muffled = true;
            try {
                fxBus.setEffects([
                    { type: 'lowpass', frequency: 580, q: 1.6 },
                    { type: 'reverb', seconds: 1.6, decay: 2.8, mix: 0.35 },
                ]);
            }
            catch { /* */ }
        }
    }
    function update(st, dt, nowMs) {
        if (!st.horrorOn) {
            if (droneVoice) {
                try {
                    droneVoice.stop();
                }
                catch { /* */ }
                droneVoice = null;
            }
            if (rainVoice) {
                try {
                    rainVoice.stop();
                }
                catch { /* */ }
                rainVoice = null;
            }
            rainVol = 0;
            if (monolithEmitter) {
                try {
                    monolithEmitter.remove();
                }
                catch { /* */ }
                monolithEmitter = null;
                lastMonoKey = '';
            }
            if (muffled && fxBus?.setEffects) {
                muffled = false;
                try {
                    fxBus.setEffects([]);
                }
                catch { /* */ }
            }
            return;
        }
        // 1) Clear temporary panic muffle when expired
        if (muffled && nowMs >= muffleUntilMs) {
            muffled = false;
            try {
                fxBus?.setEffects?.([]);
            }
            catch { /* */ }
        }
        // 2) Seamless evolving sub-bass dread drone (only audible when dread/blackout rises!)
        const target = droneTargetVolume(st.dread, st.blackout, nowMs < duckUntilMs);
        const rate = target < droneVol ? 6.0 : 1.4;
        droneVol += (target - droneVol) * Math.min(1, dt * rate);
        if (droneBus) {
            if (droneVol > 0.015) {
                if (!droneVoice || !droneVoice.playing) {
                    try {
                        droneVoice = droneBus.play('drone_loop', { volume: droneVol, loop: true });
                    }
                    catch { /* */ }
                }
                else {
                    try {
                        droneVoice.setVolume(droneVol);
                    }
                    catch { /* */ }
                }
            }
            else if (droneVoice) {
                try {
                    droneVoice.stop();
                }
                catch { /* */ }
                droneVoice = null;
            }
        }
        // Rain bed: follows the Blood Rain intensity, and stops playing once the storm has faded out
        rainVol += (clamp(st.rain ?? 0, 0, 1) * 0.7 - rainVol) * Math.min(1, dt * 1.5);
        if (rainBus) {
            if (rainVol > 0.015) {
                if (!rainVoice || !rainVoice.playing) {
                    try {
                        rainVoice = rainBus.play('rain_loop', { volume: rainVol, loop: true });
                    }
                    catch { /* */ }
                }
                else {
                    try {
                        rainVoice.setVolume(rainVol);
                    }
                    catch { /* */ }
                }
            }
            else if (rainVoice) {
                try {
                    rainVoice.stop();
                }
                catch { /* */ }
                rainVoice = null;
            }
        }
        // 3) Dynamic accelerating heartbeat when dread > 38%
        const hb = heartbeatTiming(st.dread);
        if (hb && heartBus && nowMs >= nextBeatAtMs) {
            nextBeatAtMs = nowMs + hb.intervalMs;
            try {
                heartBus.play('heartbeat', { volume: hb.volume });
            }
            catch { /* */ }
        }
        // 3b) Silent Hill proximity radio static crackle when an entity nears while holding Camcorder/Recorder
        const rStat = clamp(st.radioStatic ?? 0, 0, 1);
        if (rStat > 0.25 && fxBus && nowMs >= nextStaticAtMs) {
            const interval = Math.round(2100 - rStat * 1350);
            nextStaticAtMs = nowMs + interval;
            try {
                fxBus.play('static_burst', {
                    volume: clamp(0.08 + rStat * 0.22, 0.06, 0.30),
                    rate: 1.55 + (nowMs % 37) * 0.015,
                });
            }
            catch { /* */ }
        }
        // 4) Live 3D HRTF Monolith emitter anchored at the nearest Listening Monolith
        if (st.monolithPos && ctx.audio?.emitter) {
            const key = `${Math.round(st.monolithPos.x)},${Math.round(st.monolithPos.y)},${Math.round(st.monolithPos.z)}`;
            if (!monolithEmitter) {
                try {
                    monolithEmitter = ctx.audio.emitter('nearest_monolith', 'monolith_loop', {
                        position: { x: st.monolithPos.x + 0.5, y: st.monolithPos.y + 1.5, z: st.monolithPos.z + 0.5 },
                        radius: 26,
                        volume: 0.62,
                        loop: true,
                    });
                    lastMonoKey = key;
                }
                catch { /* */ }
            }
            else if (key !== lastMonoKey) {
                lastMonoKey = key;
                try {
                    monolithEmitter.setPosition({ x: st.monolithPos.x + 0.5, y: st.monolithPos.y + 1.5, z: st.monolithPos.z + 0.5 });
                }
                catch { /* */ }
            }
        }
        else if (monolithEmitter) {
            try {
                monolithEmitter.remove();
            }
            catch { /* */ }
            monolithEmitter = null;
            lastMonoKey = '';
        }
    }
    return { play3d, duck, muffle, update };
}
