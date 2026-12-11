// Generated from wraith-mob.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// The Lens Wraith (hollow_echo:lens_wraith — "Espectro da Lente"):
// Floating static phantom that synergizes directly with the 3D Camcorder!
//   - Drifts silently through fog (`drift`, health bar hidden) with its blank void-torn head rotating upside-down;
//   - Pointing the 3D Camcorder at it triggers static glitch interference; shining Night Vision or Flashlight for 1.5s
//     banishes it into cold smoke and drops an Expedition Tape or Resonance Shard;
//   - When close (< 9 blocks), enters `manifest` (void tear stretches wide, video jitter), lunges once for heavy dread
//     + shock damage + `static_burst`, and dissolves into mist!
import { MobType } from '../mineclaude-sdk.js';
import { DAMAGE, ITEM, PARTICLE, soundId, stalkerOn } from './constants.ts';
import { horizDist, isLookingAt } from './math.ts';
const OVERWORLD = 'mineclaude:overworld';
const yawTo = (from, to) => Math.atan2(-(to.x - from.x), -(to.z - from.z));
export class LensWraith extends MobType {
    name = 'Espectro da Lente';
    emoji = '👻';
    halfW = 0.42;
    height = 2.45;
    behavior = /** @type {const} */ ('hostile');
    burn = false;
    hp = 36;
    speed = 2.8;
    damage = 6;
    xp = 28;
    aiEvery = 2;
    aiBudget = 120;
    knockbackTaken = 0.1;
    sound = soundId('whisper');
    drops = [[ITEM.shard, 1, 1], [ITEM.tape, 1, 1, 0.55]];
    spawn;
    #env;
    constructor(env) {
        super();
        this.#env = env;
        this.spawn = [
            {
                when: 'night',
                weight: 3,
                group: [1, 1],
                cap: 1,
                test: (e) => {
                    if (!stalkerOn(env.ctx))
                        return false;
                    const p = e?.player;
                    if (p && p.room && p.room !== 'mundo')
                        return false;
                    if (p && (p.dimension ?? OVERWORLD) !== OVERWORLD)
                        return false;
                    try {
                        const w = env.ctx.dimensions?.world?.(OVERWORLD);
                        if (w && Number.isFinite(e?.x) && env.isNearWard(w, { x: e.x, y: e.y, z: e.z }))
                            return false;
                    }
                    catch { /* */ }
                    return true;
                },
            },
        ];
    }
    #say(e, name, radius = 26) {
        try {
            e.server?.playSound(soundId(name), e.mob.pos, { radius });
        }
        catch { /* */ }
    }
    #enter(e, s) {
        const m = e.mob, d = m.data;
        d.s = s;
        d.t = e.now;
        try {
            m.setPose(s);
        }
        catch { /* */ }
        try {
            m.setHealthBar(false);
        }
        catch { /* always uncanny, no health bar */ }
    }
    #dissolve(e, dropTape = false) {
        const m = e.mob, d = m.data;
        d.vanished = true;
        const mid = { x: m.pos.x, y: m.pos.y + 1.3, z: m.pos.z };
        try {
            e.world?.spawnParticles?.(PARTICLE.coldSmoke, mid, { count: 16 });
        }
        catch { /* */ }
        try {
            e.world?.spawnParticles?.(PARTICLE.echoDust, mid, { count: 12 });
        }
        catch { /* */ }
        if (dropTape) {
            try {
                e.world?.dropItem?.(mid, ITEM.shard, 1);
            }
            catch { /* */ }
        }
        try {
            m.burn?.(999);
        }
        catch { /* */ }
    }
    #fair(p) { return !!p && !p.dead && !(p.room && p.room !== 'mundo'); }
    ai(e) {
        if (!stalkerOn(this.#env.ctx))
            return { stay: true };
        const m = e.mob, d = m.data;
        if (d.vanished)
            return { stay: true };
        this.#env.reportThreat?.(m.id, 'Espectro da Lente', m.pos, e.now);
        if (!d.s) {
            d.banishMs = 0;
            d.lastGlitch = -Infinity;
            this.#enter(e, 'drift');
        }
        const dtMs = Math.max(50, Math.min(500, e.now - (d.lastTick ?? e.now)));
        d.lastTick = e.now;
        let p = null, bd = Infinity;
        for (const cand of e.nearbyPlayers ?? []) {
            if (!this.#fair(cand))
                continue;
            const dist = horizDist(cand.pos, m.pos);
            if (dist <= 32 && Math.abs(cand.pos.y - m.pos.y) <= 10 && dist < bd) {
                p = cand;
                bd = dist;
            }
        }
        if (!p) {
            if (d.s !== 'drift')
                this.#enter(e, 'drift');
            return { stay: true };
        }
        // Acoustic Ward immediately dissolves a Lens Wraith
        try {
            const w = e.world ?? this.#env.ctx.dimensions?.world?.(p.dimension ?? OVERWORLD);
            if (w && this.#env.isNearWard(w, m.pos)) {
                this.#say(e, 'chime', 20);
                this.#dissolve(e, false);
                return { stay: true };
            }
        }
        catch { /* */ }
        const eye = p.eye ?? { x: p.pos.x, y: p.pos.y + 1.62, z: p.pos.z };
        const look = p.look ?? { x: 0, y: 0, z: -1 };
        const lookedAt = isLookingAt(eye, look, { x: m.pos.x, y: m.pos.y + 1.9, z: m.pos.z }, 0.89, 28);
        const camOrLight = lookedAt && (this.#env.isFlashlightLit(p) || this.#env.isNightVisionOn(p));
        // Camcorder / Flashlight interference & banishment!
        if (camOrLight) {
            d.banishMs = (d.banishMs ?? 0) + dtMs;
            if (e.now - (d.lastGlitch ?? -Infinity) > 650) {
                d.lastGlitch = e.now;
                this.#env.sendJolt(p, 0.25, 320, 0.65);
            }
            if (d.banishMs >= 1600) {
                this.#say(e, 'static_burst', 26);
                this.#env.sendJolt(p, 0.5, 450, 0.8);
                this.#env.sendFlash?.(p, 'SINAL PERDIDO', 600);
                this.#dissolve(e, true);
                return { stay: true };
            }
        }
        else {
            d.banishMs = Math.max(0, (d.banishMs ?? 0) - dtMs * 0.6);
        }
        const dx = p.pos.x - m.pos.x, dz = p.pos.z - m.pos.z;
        const len = Math.hypot(dx, dz) || 1;
        const yaw = yawTo(m.pos, p.pos);
        if (d.s === 'drift') {
            if (bd <= 9.5) {
                this.#say(e, 'static_burst', 26);
                this.#env.sendJolt(p, 0.55, 520, 0.78);
                this.#env.sendFlash?.(p, 'SEM SINAL', 650);
                this.#enter(e, 'manifest');
                return { walk: [0, 0], yaw };
            }
            // Creeps steadily closer when you aren't holding light/camcorder on it
            const pace = camOrLight ? 1.0 : 2.6;
            return { walk: [dx / len, dz / len], pace, yaw };
        }
        // manifest: rapid phantom surge -> one chilling strike -> dissolves into mist!
        if (bd <= 2.3 && Math.abs(p.pos.y - m.pos.y) <= 2.4) {
            if (!p.creative) {
                try {
                    p.damage(6, DAMAGE.claw);
                }
                catch { /* */ }
            }
            this.#say(e, 'whisper', 22);
            this.#env.sendJolt(p, 1.0, 750, 0.95);
            this.#env.sendFlash?.(p, 'NAO OLHE', 700);
            this.#dissolve(e, false);
            return { stay: true };
        }
        return { walk: [dx / len, dz / len], pace: 4.4, yaw };
    }
}
