// Generated from doppelganger-mob.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// "O Outro" — The Uncanny Doppelganger (hollow_echo:doppelganger):
//   - Stands dead still in the distant fog disguised as a silent humanoid player silhouette (`disguise`);
//   - When approached (< 13 blocks) or stared at for 1.1s, snaps its neck ~80 deg sideways (`reveal`), stretches
//     its arms unnaturally long, and marches steadily straight toward the player (`follow`, *It Follows*);
//   - Shining Flashlight or Camcorder Night Vision on it for 1.6s (or entering an Acoustic Ward) dissolves it
//     with an analog VHS overwrite glitch; if it catches you, it SLAPS its 3D hand onto your screen/camera!
import { MobType } from '../mineclaude-sdk.js';
import { DAMAGE, ITEM, PARTICLE, soundId, stalkerOn } from './constants.ts';
import { horizDist, isLookingAt } from './math.ts';
const OVERWORLD = 'mineclaude:overworld';
const yawTo = (from, to) => Math.atan2(-(to.x - from.x), -(to.z - from.z));
export class Doppelganger extends MobType {
    name = 'O Outro';
    emoji = '🧍';
    halfW = 0.36;
    height = 1.95;
    behavior = /** @type {const} */ ('hostile');
    burn = false;
    hp = 38;
    speed = 2.1;
    damage = 5;
    xp = 26;
    aiEvery = 2;
    aiBudget = 120;
    knockbackTaken = 0.08;
    sound = soundId('whisper');
    drops = [[ITEM.shard, 1, 1]];
    spawn;
    #env;
    constructor(env) {
        super();
        this.#env = env;
        this.spawn = [
            {
                when: 'night',
                weight: 2,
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
    #say(e, name, radius = 24) {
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
        catch { /* */ }
    }
    #dissolve(e) {
        const m = e.mob, d = m.data;
        d.vanished = true;
        const mid = { x: m.pos.x, y: m.pos.y + 1.1, z: m.pos.z };
        try {
            e.world?.spawnParticles?.(PARTICLE.coldSmoke, mid, { count: 14 });
        }
        catch { /* */ }
        try {
            m.burn?.(999);
        }
        catch { /* */ }
    }
    ai(e) {
        if (!stalkerOn(this.#env.ctx))
            return { stay: true };
        const m = e.mob, d = m.data;
        if (d.vanished)
            return { stay: true };
        this.#env.reportThreat?.(m.id, 'O Outro', m.pos, e.now);
        if (!d.s) {
            d.stareMs = 0;
            d.banishMs = 0;
            this.#enter(e, 'disguise');
        }
        const dtMs = Math.max(50, Math.min(500, e.now - (d.lastTick ?? e.now)));
        d.lastTick = e.now;
        let p = null, bd = Infinity;
        for (const cand of e.nearbyPlayers ?? []) {
            if (!cand || cand.dead || (cand.room && cand.room !== 'mundo'))
                continue;
            const dist = horizDist(cand.pos, m.pos);
            if (dist <= 36 && Math.abs(cand.pos.y - m.pos.y) <= 10 && dist < bd) {
                p = cand;
                bd = dist;
            }
        }
        if (!p) {
            if (d.s !== 'disguise')
                this.#enter(e, 'disguise');
            return { stay: true };
        }
        try {
            const w = e.world ?? this.#env.ctx.dimensions?.world?.(p.dimension ?? OVERWORLD);
            if (w && this.#env.isNearWard(w, m.pos)) {
                this.#dissolve(e);
                return { stay: true };
            }
        }
        catch { /* */ }
        const eye = p.eye ?? { x: p.pos.x, y: p.pos.y + 1.62, z: p.pos.z };
        const look = p.look ?? { x: 0, y: 0, z: -1 };
        const lookedAt = isLookingAt(eye, look, { x: m.pos.x, y: m.pos.y + 1.55, z: m.pos.z }, 0.90, 32);
        const lit = lookedAt && (this.#env.isFlashlightLit(p) || this.#env.isNightVisionOn(p));
        const dx = p.pos.x - m.pos.x, dz = p.pos.z - m.pos.z;
        const len = Math.hypot(dx, dz) || 1;
        const yaw = yawTo(m.pos, p.pos);
        if (d.s === 'disguise') {
            if (lookedAt)
                d.stareMs = (d.stareMs ?? 0) + dtMs;
            if (bd <= 13.5 || d.stareMs >= 1100) {
                // Neck snap reveal!
                this.#say(e, 'knock', 22);
                this.#say(e, 'whisper', 20);
                this.#env.sendJolt(p, 0.38, 400, 0.45);
                this.#enter(e, 'reveal');
            }
            return { walk: [0, 0], yaw };
        }
        // Shining Flashlight or Night Vision after reveal dissolves it with a VHS overwrite flash!
        if (lit) {
            d.banishMs = (d.banishMs ?? 0) + dtMs;
            if (d.banishMs >= 1600) {
                this.#say(e, 'static_burst', 24);
                this.#env.sendCameraScare?.(p, 'vhs_bleed', 1, 550, 'NAO E VOCE');
                this.#dissolve(e);
                return { stay: true };
            }
        }
        else {
            d.banishMs = Math.max(0, (d.banishMs ?? 0) - dtMs * 0.5);
        }
        if (d.s === 'reveal') {
            if (e.now - d.t >= 850)
                this.#enter(e, 'follow');
            return { walk: [0, 0], yaw };
        }
        // 'follow': relentless steady *It Follows* march!
        if (bd <= 2.0) {
            this.#say(e, 'slap', 24);
            this.#env.sendJolt(p, 0.90, 700, 0.85);
            this.#env.sendCameraScare?.(p, 'hand_slap', (e.now % 2 === 0) ? 1 : -1, 1900);
            if (!p.creative) {
                try {
                    p.damage(this.damage, { type: DAMAGE.claw, attacker: m });
                }
                catch { /* */ }
            }
            this.#dissolve(e);
            return { stay: true };
        }
        return { walk: [(dx / len) * 2.15, (dz / len) * 2.15], yaw };
    }
}
