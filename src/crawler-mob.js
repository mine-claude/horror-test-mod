// Generated from crawler-mob.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// The Rib Crawler (hollow_echo:rib_crawler — "Rastejador de Costelas"):
// Cave & deep-night 6-legged ambush predator.
//   - Lies flat (`crouch`, health bar hidden) until a player gets within 11 blocks or shines a light on it;
//   - Rears up (`lunge`) with wet-stone claw scrape audio, then frantically skitters (`skitter`) toward prey;
//   - Bright Field Flashlight aimed at its hanging pinhole eye forces a brief `recoil`;
//   - Refuses to approach Acoustic Wards (16-block radius).
import { MobType } from '../mineclaude-sdk.js';
import { DAMAGE, ITEM, PARTICLE, soundId, stalkerOn } from './constants.ts';
import { horizDist, isLookingAt } from './math.ts';
const OVERWORLD = 'mineclaude:overworld';
const yawTo = (from, to) => Math.atan2(-(to.x - from.x), -(to.z - from.z));
export class RibCrawler extends MobType {
    name = 'Rastejador de Costelas';
    emoji = '🕷';
    halfW = 0.55;
    height = 0.95;
    behavior = /** @type {const} */ ('hostile');
    burn = false;
    hp = 30;
    speed = 4.6;
    damage = 5;
    xp = 22;
    aiEvery = 2;
    aiBudget = 120;
    knockbackTaken = 0.45;
    sound = soundId('scrape');
    drops = [[ITEM.shard, 1, 1, 0.75]];
    spawn;
    #env;
    constructor(env) {
        super();
        this.#env = env;
        const canSpawn = (e, caveOnly) => {
            if (!stalkerOn(env.ctx))
                return false;
            const p = e?.player;
            if (p && p.room && p.room !== 'mundo')
                return false;
            if (p && (p.dimension ?? OVERWORLD) !== OVERWORLD)
                return false;
            if (caveOnly && (!e?.underground || !(e.y <= 52)))
                return false;
            try {
                const w = env.ctx.dimensions?.world?.(OVERWORLD);
                if (w && Number.isFinite(e?.x) && env.isNearWard(w, { x: e.x, y: e.y, z: e.z }))
                    return false;
            }
            catch { /* */ }
            return true;
        };
        this.spawn = [
            { when: 'night', weight: 5, group: [1, 1], cap: 2, test: (e) => canSpawn(e, true) },
            { when: 'night', weight: 2, group: [1, 1], cap: 1, test: (e) => canSpawn(e, false) },
        ];
    }
    #say(e, name, radius = 22) {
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
            m.setHealthBar(s !== 'crouch');
        }
        catch { /* */ }
    }
    #fair(p) { return !!p && !p.dead && !(p.room && p.room !== 'mundo'); }
    ai(e) {
        if (!stalkerOn(this.#env.ctx))
            return { stay: true };
        const m = e.mob, d = m.data;
        this.#env.reportThreat?.(m.id, 'Rastejador de Costelas', m.pos, e.now);
        if (!d.s) {
            d.lastStep = e.now;
            this.#enter(e, 'crouch');
        }
        const since = e.now - (d.t ?? e.now);
        let p = null, bd = Infinity;
        for (const cand of e.nearbyPlayers ?? []) {
            if (!this.#fair(cand))
                continue;
            const dist = horizDist(cand.pos, m.pos);
            if (dist <= 26 && Math.abs(cand.pos.y - m.pos.y) <= 8 && dist < bd) {
                p = cand;
                bd = dist;
            }
        }
        if (!p) {
            if (d.s !== 'crouch')
                this.#enter(e, 'crouch');
            return { stay: true };
        }
        // Ward repulsion
        if (d.s !== 'recoil') {
            try {
                const w = e.world ?? this.#env.ctx.dimensions?.world?.(p.dimension ?? OVERWORLD);
                if (w && this.#env.isNearWard(w, m.pos)) {
                    this.#enter(e, 'recoil');
                }
            }
            catch { /* */ }
        }
        const eye = p.eye ?? { x: p.pos.x, y: p.pos.y + 1.62, z: p.pos.z };
        const look = p.look ?? { x: 0, y: 0, z: -1 };
        const litHit = bd < 18 && this.#env.isFlashlightLit(p) && isLookingAt(eye, look, { x: m.pos.x, y: m.pos.y + 0.5, z: m.pos.z }, 0.91, 18);
        const dx = p.pos.x - m.pos.x, dz = p.pos.z - m.pos.z;
        const len = Math.hypot(dx, dz) || 1;
        const yaw = yawTo(m.pos, p.pos);
        if (d.s === 'crouch') {
            if (bd <= 10.5 || litHit) {
                this.#say(e, 'scrape', 22);
                this.#env.sendJolt(p, 0.35, 360, 0.25);
                this.#enter(e, 'lunge');
            }
            return { stay: true };
        }
        if (d.s === 'lunge') {
            if (since >= 550) {
                this.#say(e, 'skitter', 22);
                this.#enter(e, 'skitter');
            }
            return { walk: [dx / len, dz / len], pace: 2.2, yaw };
        }
        if (d.s === 'recoil') {
            if (since >= 2200)
                this.#enter(e, 'crouch');
            return { walk: [-dx / len, -dz / len], pace: 4.8, yaw: yawTo(p.pos, m.pos) };
        }
        // skitter chase
        if (litHit && e.now >= (d.recoilCd ?? 0)) {
            d.recoilCd = e.now + 4500;
            this.#say(e, 'scrape', 20);
            try {
                e.world?.spawnParticles?.(PARTICLE.coldSmoke, { x: m.pos.x, y: m.pos.y + 0.5, z: m.pos.z }, { count: 8 });
            }
            catch { /* */ }
            this.#enter(e, 'recoil');
            return { walk: [-dx / len, -dz / len], pace: 4.5, yaw: yawTo(p.pos, m.pos) };
        }
        if (bd <= 2.1 && Math.abs(p.pos.y - m.pos.y) <= 2.0 && e.now >= (d.hitCd ?? 0)) {
            d.hitCd = e.now + 1150;
            if (!p.creative) {
                try {
                    p.damage(5, DAMAGE.claw);
                }
                catch { /* */ }
            }
            this.#say(e, 'scrape', 18);
            this.#env.sendJolt(p, 0.72, 480, 0.55);
            return { walk: [0, 0], yaw };
        }
        if (e.now - (d.lastStep ?? 0) > 650) {
            d.lastStep = e.now;
            this.#say(e, 'step', 18);
        }
        return { walk: [dx / len, dz / len], pace: 5.1, yaw };
    }
}
