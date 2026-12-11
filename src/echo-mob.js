// Generated from echo-mob.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// The Hollow Listener (hollow_echo:hollow_listener) v2:
//   - APPARITION MODE (`d.apparition === true`, spawned by vulto/espiada events): stands dead still at the fog edge
//     with its head tilted unnaturally; the moment you stare at it for ~0.85s or walk closer than 11 blocks, it
//     VANISHES INSTANTLY INTO COLD MIST (m.burn(999) — zero drops, zero goofy walking backwards!);
//   - STALKER / HUNT MODE: creeps closer ONLY while your back is turned, freezes dead still if you spin around;
//     shining the bright Field Flashlight beam directly onto its slatted mask blinds it into shielding its face and
//     fleeing; Acoustic Wards keep it cleanly out of your base!
import { MobType } from '../mineclaude-sdk.js';
import { DAMAGE, ITEM, LISTENER_POSES, PARTICLE, TUNING, soundId, stalkerOn } from './constants.ts';
import { horizDist, isBehindPlayer, isLookingAt } from './math.ts';
const OVERWORLD = 'mineclaude:overworld';
const yawTo = (from, to) => Math.atan2(-(to.x - from.x), -(to.z - from.z));
export class HollowListener extends MobType {
    name = 'Ouvinte Oco';
    emoji = '👁';
    halfW = 0.42;
    height = 2.65;
    behavior = /** @type {const} */ ('hostile');
    burn = false;
    hp = 48;
    speed = TUNING.stalkSpeed;
    damage = TUNING.attackDamage;
    xp = 30;
    aiEvery = 2;
    aiBudget = 120;
    knockbackTaken = 0.25;
    sound = soundId('chime');
    drops = [[ITEM.shard, 1, 2], [ITEM.tape, 1, 1, 0.55]];
    spawn;
    #env;
    constructor(env) {
        super();
        this.#env = env;
        const canSpawnHere = (e, requireCave) => {
            if (!stalkerOn(env.ctx))
                return false;
            const p = e?.player;
            if (p && p.room && p.room !== 'mundo')
                return false;
            if (p && (p.dimension ?? OVERWORLD) !== OVERWORLD)
                return false;
            if (requireCave && (!e?.underground || !(e.y <= TUNING.caveY)))
                return false;
            try {
                const w = env.ctx.dimensions?.world?.(OVERWORLD);
                if (w && Number.isFinite(e?.x) && env.isNearWard(w, { x: e.x, y: e.y, z: e.z }))
                    return false;
            }
            catch { /* spawn probe without world */ }
            return true;
        };
        // Very rare natural spawns so encounters stay genuinely tense and unpredictable
        this.spawn = [
            { when: 'night', weight: 3, group: [1, 1], cap: 1, test: (e) => canSpawnHere(e, false) },
            { when: 'night', weight: 4, group: [1, 1], cap: 1, test: (e) => canSpawnHere(e, true) },
        ];
    }
    #say(e, name, radius = 28) {
        try {
            e.server?.playSound(soundId(name), e.mob.pos, { radius });
        }
        catch { /* budget */ }
    }
    #enter(e, state) {
        const m = e.mob, d = m.data;
        d.s = state;
        d.t = e.now;
        try {
            m.setPose(state);
        }
        catch { /* test double */ }
        try {
            m.setHealthBar(state === LISTENER_POSES.hunt || state === LISTENER_POSES.shriek);
        }
        catch { /* */ }
    }
    /** Instant uncanny disappearance into cold mist — zero drops, zero goofy walking backwards. */
    #vanishIntoMist(e, p) {
        const m = e.mob, d = m.data;
        d.s = LISTENER_POSES.vanish;
        d.vanished = true;
        const mid = { x: m.pos.x, y: m.pos.y + 1.4, z: m.pos.z };
        try {
            e.world?.spawnParticles?.(PARTICLE.coldSmoke, mid, { count: 16 });
        }
        catch { /* */ }
        try {
            e.world?.spawnParticles?.(PARTICLE.echoDust, mid, { count: 10 });
        }
        catch { /* */ }
        this.#say(e, 'whisper', 28);
        if (p)
            this.#env.sendJolt(p, 0.25, 320, 0.35);
        // burn(999) removes the mob cleanly without hit flash, knockback, or loot drops!
        try {
            m.burn?.(999);
        }
        catch { /* test double */ }
    }
    #fair(p) {
        return !!p && !p.dead && !(p.room && p.room !== 'mundo');
    }
    #nearest(e, range) {
        let best = null, bestD = Infinity;
        for (const p of e.nearbyPlayers ?? []) {
            if (!this.#fair(p))
                continue;
            const d = horizDist(p.pos, e.mob.pos);
            if (d <= range && Math.abs(p.pos.y - e.mob.pos.y) <= 12 && d < bestD) {
                best = p;
                bestD = d;
            }
        }
        return best;
    }
    #target(e) {
        const id = e.mob.data.target;
        if (id === null || id === undefined)
            return null;
        const p = e.player?.(id);
        if (!this.#fair(p))
            return null;
        return horizDist(p.pos, e.mob.pos) <= TUNING.giveUpDist ? p : null;
    }
    #stepAway(from, threat, speed) {
        const dx = from.x - threat.x, dz = from.z - threat.z;
        const len = Math.hypot(dx, dz) || 1;
        return { walk: [dx / len, dz / len], pace: speed, yaw: yawTo(threat, from) };
    }
    #stepToward(from, target, speed) {
        const dx = target.x - from.x, dz = target.z - from.z;
        const len = Math.hypot(dx, dz) || 1;
        return { walk: [dx / len, dz / len], pace: speed, yaw: yawTo(from, target) };
    }
    ai(e) {
        if (!stalkerOn(this.#env.ctx))
            return { stay: true };
        const m = e.mob, d = m.data;
        if (d.vanished)
            return { stay: true };
        this.#env.reportListener?.(m.id, m.pos, e.now);
        if (!d.s) {
            d.stareMs = 0;
            d.blindMs = 0;
            d.bornAt = e.now;
            d.lastSnuff = -Infinity;
            d.lastStep = e.now;
            this.#enter(e, d.forceHunt ? LISTENER_POSES.shriek : LISTENER_POSES.watch);
        }
        const dtMs = Math.max(50, Math.min(500, e.now - (d.lastTick ?? e.now)));
        d.lastTick = e.now;
        const since = e.now - (d.t ?? e.now);
        // Apparitions automatically dissolve after 24s if ignored
        if (d.apparition && e.now - (d.bornAt ?? e.now) > 24000) {
            this.#vanishIntoMist(e, null);
            return { stay: true };
        }
        let p = this.#target(e);
        if (!p) {
            p = this.#nearest(e, TUNING.sightRange);
            if (p)
                d.target = p.id;
        }
        if (!p) {
            if (d.s !== LISTENER_POSES.watch)
                this.#enter(e, LISTENER_POSES.watch);
            d.stareMs = 0;
            d.blindMs = 0;
            return { stay: true };
        }
        const dist = horizDist(p.pos, m.pos);
        const eye = p.eye ?? { x: p.pos.x, y: p.pos.y + 1.62, z: p.pos.z };
        const look = p.look ?? { x: 0, y: 0, z: -1 };
        const headPos = { x: m.pos.x, y: m.pos.y + 2.1, z: m.pos.z };
        const canSee = typeof e.canSee === 'function' ? e.canSee(p) : true;
        const lookedAt = canSee && isLookingAt(eye, look, headPos, TUNING.stareDot, TUNING.sightRange);
        // ---- PURE APPARITION MODE (Horizon Watcher / Corner Peek): frozen stillness -> instant vanish! ----
        if (d.apparition) {
            const yaw = yawTo(m.pos, p.pos);
            if (dist < 11) {
                this.#vanishIntoMist(e, p);
                return { stay: true };
            }
            if (lookedAt) {
                d.stareMs = (d.stareMs ?? 0) + dtMs;
                if (d.stareMs >= 850) {
                    this.#env.sendFlash?.(p, 'SILENCIO', 450);
                    this.#vanishIntoMist(e, p);
                    return { stay: true };
                }
            }
            return { walk: [0, 0], yaw };
        }
        // Acoustic Ward check
        if (d.s !== LISTENER_POSES.retreat) {
            try {
                const world = e.world ?? this.#env.ctx.dimensions?.world?.(p.dimension ?? OVERWORLD);
                if (world && this.#env.isNearWard(world, m.pos)) {
                    this.#say(e, 'chime', 20);
                    this.#enter(e, LISTENER_POSES.retreat);
                    return this.#stepAway(m.pos, p.pos, TUNING.retreatSpeed);
                }
            }
            catch { /* */ }
        }
        // Bright Field Flashlight beam counterplay
        const litBeam = lookedAt && dist <= TUNING.flashlightRange && this.#env.isFlashlightLit(p);
        if (litBeam && d.s !== LISTENER_POSES.retreat) {
            d.blindMs = (d.blindMs ?? 0) + dtMs;
            if (d.blindMs >= TUNING.flashlightBlindMs) {
                d.blindMs = 0;
                this.#say(e, 'shriek', 28);
                this.#env.sendJolt(p, 0.5, 480, 0.6);
                this.#env.onFlashlightRepel?.(p);
                try {
                    e.world?.spawnParticles?.(PARTICLE.echoDust, headPos, { count: 16 });
                }
                catch { /* */ }
                this.#enter(e, LISTENER_POSES.retreat);
                return this.#stepAway(m.pos, p.pos, TUNING.retreatSpeed);
            }
        }
        else {
            d.blindMs = Math.max(0, (d.blindMs ?? 0) - dtMs * 0.7);
        }
        switch (d.s) {
            case LISTENER_POSES.watch: {
                const yaw = yawTo(m.pos, p.pos);
                if (dist < 9.5 && canSee) {
                    this.#say(e, 'shriek', 32);
                    this.#env.sendJolt(p, 0.85, 850, 0.85);
                    this.#env.sendFlash?.(p, 'ESTA AQUI', 550);
                    this.#enter(e, LISTENER_POSES.shriek);
                    return { walk: [0, 0], yaw };
                }
                if (lookedAt) {
                    d.stareMs = (d.stareMs ?? 0) + dtMs;
                    if (d.stareMs >= TUNING.stareTriggerMs) {
                        d.stareMs = 0;
                        if (dist < 15) {
                            this.#say(e, 'shriek', 32);
                            this.#env.sendJolt(p, 0.8, 750, 0.8);
                            this.#enter(e, LISTENER_POSES.shriek);
                        }
                        else {
                            // Distant watcher vanishes cleanly into thin air instead of walking backwards!
                            this.#vanishIntoMist(e, p);
                            return { stay: true };
                        }
                    }
                    return { walk: [0, 0], yaw };
                }
                d.stareMs = Math.max(0, (d.stareMs ?? 0) - dtMs);
                if (isBehindPlayer(eye, look, m.pos) && since > 1200) {
                    this.#enter(e, LISTENER_POSES.stalk);
                }
                return { walk: [0, 0], yaw };
            }
            case LISTENER_POSES.stalk: {
                const yaw = yawTo(m.pos, p.pos);
                if (lookedAt) {
                    this.#enter(e, LISTENER_POSES.watch);
                    return { walk: [0, 0], yaw };
                }
                if (dist <= 6.5) {
                    this.#say(e, 'shriek', 32);
                    this.#env.sendJolt(p, 0.9, 900, 0.9);
                    this.#env.sendFlash?.(p, 'NAO VIRE', 550);
                    this.#enter(e, LISTENER_POSES.shriek);
                    return { walk: [0, 0], yaw };
                }
                if (e.now - (d.lastSnuff ?? -Infinity) > 18000 && dist <= 18) {
                    try {
                        const world = e.world ?? this.#env.ctx.dimensions?.world?.(p.dimension ?? OVERWORLD);
                        if (world && this.#env.snuffTorchNear(world, p, p.pos))
                            d.lastSnuff = e.now;
                    }
                    catch { /* */ }
                }
                if (e.now - (d.lastStep ?? 0) > 1400) {
                    d.lastStep = e.now;
                    this.#say(e, 'step', 18);
                }
                return this.#stepToward(m.pos, p.pos, TUNING.stalkSpeed);
            }
            case LISTENER_POSES.shriek: {
                const yaw = yawTo(m.pos, p.pos);
                if (since >= TUNING.shriekMs)
                    this.#enter(e, LISTENER_POSES.hunt);
                return { walk: [0, 0], yaw };
            }
            case LISTENER_POSES.hunt: {
                if (dist <= TUNING.attackRange && Math.abs(p.pos.y - m.pos.y) <= 2.4 && e.now >= (d.attackCd ?? 0)) {
                    d.attackCd = e.now + TUNING.attackCooldownMs;
                    if (!p.creative) {
                        try {
                            p.damage(TUNING.attackDamage, DAMAGE.claw);
                        }
                        catch { /* */ }
                    }
                    this.#say(e, 'shriek', 22);
                    this.#env.sendJolt(p, 1.0, 650, 0.9);
                    return { walk: [0, 0], yaw: yawTo(m.pos, p.pos) };
                }
                const pace = litBeam ? TUNING.huntSpeed * 0.42 : TUNING.huntSpeed;
                if (e.now - (d.lastStep ?? 0) > 550) {
                    d.lastStep = e.now;
                    this.#say(e, 'step', 22);
                }
                return this.#stepToward(m.pos, p.pos, pace);
            }
            case LISTENER_POSES.retreat: {
                if (since >= TUNING.retreatMs || dist > 26) {
                    this.#enter(e, LISTENER_POSES.watch);
                    return { stay: true };
                }
                return this.#stepAway(m.pos, p.pos, TUNING.retreatSpeed);
            }
            default:
                this.#enter(e, LISTENER_POSES.watch);
                return { stay: true };
        }
    }
}
