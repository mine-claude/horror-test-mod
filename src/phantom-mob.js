// Generated from phantom-mob.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// The Camera Phantom (hollow_echo:camera_phantom — "Fantasma da Camera"):
// A pure camera-only ghost that is 100% INVISIBLE to the naked eye and ONLY materializes inside the 3D
// Field Camcorder's live LCD screen!
//   - Unseen (`haunt`): hovers silently 6-11 blocks away, emitting eerie footsteps/whispers and a subtle hint
//     to check the lens; NEVER unfairly attacks while invisible!
//   - Caught on camera (`caught` -> `lunge_cam`): the instant the player raises the Camcorder and frames it,
//     it freezes staring into the lens (`chime`), unhinges its jaw, and advances in choppy 6-FPS stop-motion!
//   - Fatal Frame EVP Capture (`banish`): keeping the Camcorder aimed at it (1.75x faster in Night Vision) fills
//     the in-LCD EVP Capture gauge to 100%, exorcising it in a burst of static and dropping a Resonance Shard!
import { MobType } from '../mineclaude-sdk.js';
import { DAMAGE, ITEM, PARTICLE, soundId, stalkerOn } from './constants.ts';
import { horizDist, isLookingAt } from './math.ts';
const OVERWORLD = 'mineclaude:overworld';
const yawTo = (from, to) => Math.atan2(-(to.x - from.x), -(to.z - from.z));
export class CameraPhantom extends MobType {
    name = 'Fantasma da Camera';
    emoji = '👁';
    halfW = 0.42;
    height = 2.35;
    behavior = /** @type {const} */ ('hostile');
    burn = false;
    hp = 40;
    speed = 2.6;
    damage = 4;
    xp = 32;
    aiEvery = 2;
    aiBudget = 120;
    knockbackTaken = 0.05;
    sound = soundId('whisper');
    drops = [[ITEM.shard, 1, 1], [ITEM.tape, 1, 1, 0.75]];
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
        catch { /* invisible phantom has no health bar */ }
    }
    #dissolve(e, dropShard = false) {
        const m = e.mob, d = m.data;
        d.vanished = true;
        const mid = { x: m.pos.x, y: m.pos.y + 1.25, z: m.pos.z };
        try {
            e.world?.spawnParticles?.(PARTICLE.coldSmoke, mid, { count: 14 });
        }
        catch { /* */ }
        try {
            e.world?.spawnParticles?.(PARTICLE.echoDust, mid, { count: 16 });
        }
        catch { /* */ }
        if (dropShard) {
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
    ai(e) {
        if (!stalkerOn(this.#env.ctx))
            return { stay: true };
        const m = e.mob, d = m.data;
        if (d.vanished)
            return { stay: true };
        this.#env.reportThreat?.(m.id, 'Fantasma da Camera', m.pos, e.now);
        if (!d.s) {
            d.captureMs = 0;
            d.lastWhisper = e.now - 4500;
            d.lastGlitch = -Infinity;
            d.hinted = false;
            this.#enter(e, 'haunt');
        }
        const dtMs = Math.max(50, Math.min(500, e.now - (d.lastTick ?? e.now)));
        d.lastTick = e.now;
        let p = null, bd = Infinity;
        for (const cand of e.nearbyPlayers ?? []) {
            if (!cand || cand.dead || (cand.room && cand.room !== 'mundo'))
                continue;
            const dist = horizDist(cand.pos, m.pos);
            if (dist <= 30 && Math.abs(cand.pos.y - m.pos.y) <= 10 && dist < bd) {
                p = cand;
                bd = dist;
            }
        }
        if (!p) {
            if (d.s !== 'haunt')
                this.#enter(e, 'haunt');
            return { stay: true };
        }
        // Acoustic Ward gently dissolves the phantom
        try {
            const w = e.world ?? this.#env.ctx.dimensions?.world?.(p.dimension ?? OVERWORLD);
            if (w && this.#env.isNearWard(w, m.pos)) {
                this.#say(e, 'chime', 18);
                this.#dissolve(e, false);
                return { stay: true };
            }
        }
        catch { /* */ }
        const holdingCam = this.#env.isHoldingCamcorder(p);
        const nvOn = holdingCam && this.#env.isNightVisionOn(p);
        const eye = p.eye ?? { x: p.pos.x, y: p.pos.y + 1.62, z: p.pos.z };
        const look = p.look ?? { x: 0, y: 0, z: -1 };
        const inLens = holdingCam && isLookingAt(eye, look, { x: m.pos.x, y: m.pos.y + 1.65, z: m.pos.z }, 0.87, 26);
        const dx = p.pos.x - m.pos.x, dz = p.pos.z - m.pos.z;
        const len = Math.hypot(dx, dz) || 1;
        const yaw = yawTo(m.pos, p.pos);
        // ---- 1) UNSEEN HAUNTING (player is NOT looking through the Camcorder) ----
        if (!holdingCam) {
            d.captureMs = Math.max(0, (d.captureMs ?? 0) - dtMs * 0.45);
            if (d.s !== 'haunt')
                this.#enter(e, 'haunt');
            if (!d.hinted && bd <= 16) {
                d.hinted = true;
                this.#env.onUnseenHint?.(p, m.pos);
            }
            if (e.now - (d.lastWhisper ?? -Infinity) > 7200 && bd <= 18) {
                d.lastWhisper = e.now;
                this.#say(e, bd < 9 ? 'whisper' : 'step', 22);
            }
            // Creep silently to an unsettling 6.5..10 block distance — NEVER attacks while invisible!
            if (bd > 9.5)
                return { walk: [(dx / len) * 1.9, (dz / len) * 1.9], yaw };
            if (bd < 6.0)
                return { walk: [-(dx / len) * 1.3, -(dz / len) * 1.3], yaw };
            return { walk: [0, 0], yaw };
        }
        // ---- 2) PLAYER HAS CAMCORDER RAISED! ----
        if (inLens) {
            const rate = nvOn ? 1.75 : 1.0;
            d.captureMs = (d.captureMs ?? 0) + dtMs * rate;
            const progress = Math.min(1, d.captureMs / 2200);
            this.#env.reportEvp?.(p, progress, true, e.now);
            if (e.now - (d.lastGlitch ?? -Infinity) > 520) {
                d.lastGlitch = e.now;
                this.#env.sendJolt(p, 0.20 + progress * 0.25, 280, 0.42 + progress * 0.45);
            }
            // Caught! Transition from haunt -> caught freeze-frame -> lunge_cam -> banish
            if (d.s === 'haunt') {
                this.#say(e, 'chime', 26);
                this.#env.sendJolt(p, 0.45, 420, 0.65);
                this.#env.sendFlash?.(p, 'NA LENTE', 550);
                this.#enter(e, 'caught');
                return { walk: [0, 0], yaw };
            }
            if (progress >= 0.72 && d.s !== 'banish') {
                this.#say(e, 'static_burst', 26);
                this.#enter(e, 'banish');
            }
            // Fatal Frame EVP capture complete -> exorcise & drop reward!
            if (d.captureMs >= 2200) {
                this.#say(e, 'static_burst', 28);
                this.#say(e, 'chime', 28);
                this.#env.sendJolt(p, 0.65, 520, 0.92);
                this.#env.sendFlash?.(p, 'EVP CAPTURADO', 800);
                this.#env.reportEvp?.(p, 0, false, e.now);
                this.#env.onCaptured?.(p, m.pos);
                this.#dissolve(e, true);
                return { stay: true };
            }
        }
        else {
            // Camcorder is raised, ghost is off to the side of the lens -> keep EVP alert flickering softly
            d.captureMs = Math.max(0, (d.captureMs ?? 0) - dtMs * 0.35);
            this.#env.reportEvp?.(p, Math.min(1, d.captureMs / 2200), bd <= 15, e.now);
        }
        if (d.s === 'caught') {
            if (e.now - d.t >= 950) {
                this.#say(e, 'whisper', 24);
                this.#enter(e, 'lunge_cam');
            }
            return { walk: [0, 0], yaw };
        }
        if (d.s === 'banish') {
            // Convulsing in place while capture finishes
            return { walk: [0, 0], yaw };
        }
        // 'lunge_cam' (or off-lens creeping while Camcorder is raised): stutter-advance toward the lens!
        if (bd <= 2.35) {
            this.#say(e, 'shriek', 28);
            this.#env.sendJolt(p, 0.95, 760, 0.95);
            this.#env.sendFlash?.(p, 'ATRÁS DA LENTE', 750);
            this.#env.reportEvp?.(p, 0, false, e.now);
            if (!p.creative) {
                try {
                    p.damage(this.damage, { type: DAMAGE.claw, attacker: m });
                }
                catch { /* */ }
            }
            this.#dissolve(e, false);
            return { stay: true };
        }
        // Choppy stop-motion lunge bursts matching the 6-FPS horror animation!
        const burst = Math.floor(e.now / 260) % 2 === 0 ? 3.5 : 0.7;
        return { walk: [(dx / len) * burst, (dz / len) * burst], yaw };
    }
}
