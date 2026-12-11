// Generated from vulture-mob.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Omen Vulture (hollow_echo:omen_vulture — "Urubu do Pressagio"):
// Aerial horror scavenger (`gravity = 0` + inertia `travel(e)`) that circles eerily above Cursed Farms,
// Bone Altars, Ruined Chapels, and lost players!
//   - Orbits overhead in slow, banked silent spirals (`circle`), periodically emitting harsh raspy caws (`caw.wav`);
//   - Startles upward with frantic flapping if a player gets close (`startle`);
//   - Drops bleached bones (`hollow_echo:bone_pile`) or shards when slain.
import { MobType } from '../mineclaude-sdk.js';
import { BLOCK, ITEM, soundId, stalkerOn } from './constants.ts';
import { clamp, horizDist } from './math.ts';
const OVERWORLD = 'mineclaude:overworld';
export class OmenVulture extends MobType {
    name = 'Urubu do Pressagio';
    emoji = '🦅';
    halfW = 0.48;
    height = 0.72;
    behavior = /** @type {const} */ ('neutral');
    hp = 12;
    speed = 4.2;
    damage = 0;
    xp = 6;
    gravity = 0; // true aerial flight driven by travel(e)!
    aiEvery = 2;
    aiBudget = 100;
    knockbackTaken = 0.6;
    sound = soundId('caw');
    drops = [[BLOCK.bonePile, 1, 1, 0.55], [ITEM.shard, 1, 1, 0.25]];
    spawn;
    #env;
    constructor(env) {
        super();
        this.#env = env;
        this.spawn = [
            {
                when: 'day',
                weight: 3,
                group: [1, 2],
                cap: 3,
                test: (e) => {
                    if (!stalkerOn(env.ctx))
                        return false;
                    const p = e?.player;
                    if (p && p.room && p.room !== 'mundo')
                        return false;
                    if (p && (p.dimension ?? OVERWORLD) !== OVERWORLD)
                        return false;
                    return !e?.underground;
                },
            },
        ];
    }
    #setPose(m, s) {
        if (m.data.s !== s) {
            m.data.s = s;
            try {
                m.setPose(s);
            }
            catch { /* */ }
            try {
                m.setHealthBar(false);
            }
            catch { /* */ }
        }
    }
    ai(e) {
        const m = e.mob, d = m.data;
        if (!d.anchor) {
            d.anchor = { x: m.pos.x, y: m.pos.y + 6.5, z: m.pos.z };
            d.angle = (m.id * 1.7) % (Math.PI * 2);
            d.radius = 7 + (m.id % 5) * 1.4;
            d.dir = m.id % 2 === 0 ? 1 : -1;
            d.lastCaw = e.now - 4000;
            this.#setPose(m, 'circle');
        }
        // Track nearest player to circle ominously overhead (or keep orbiting anchor if none close)
        let p = null, bd = Infinity;
        for (const cand of e.nearbyPlayers ?? []) {
            if (!cand || cand.dead || (cand.room && cand.room !== 'mundo'))
                continue;
            const dist = horizDist(cand.pos, m.pos);
            if (dist <= 40 && dist < bd) {
                p = cand;
                bd = dist;
            }
        }
        const dtS = Math.max(0.05, Math.min(0.4, (e.now - (d.lastTick ?? e.now)) / 1000));
        d.lastTick = e.now;
        // Gentle orbital center slowly drifts toward nearby players at eerie altitude (+7..11 blocks overhead!)
        if (p) {
            d.anchor.x += (p.pos.x - d.anchor.x) * Math.min(1, dtS * 0.18);
            d.anchor.z += (p.pos.z - d.anchor.z) * Math.min(1, dtS * 0.18);
            const wantAlt = p.pos.y + 8.5 + Math.sin(e.now * 0.0005 + m.id) * 2.2;
            d.anchor.y += (wantAlt - d.anchor.y) * Math.min(1, dtS * 0.4);
        }
        const startled = !!p && bd < 6.5 && Math.abs(p.pos.y - m.pos.y) < 4.5;
        if (startled) {
            this.#setPose(m, 'startle');
            if (e.now - (d.lastCaw ?? 0) > 3500) {
                d.lastCaw = e.now;
                try {
                    e.server?.playSound(soundId('caw'), m.pos, { radius: 34, volume: 0.9 });
                }
                catch { /* */ }
            }
            d.angle += d.dir * dtS * 1.3;
            const tx = d.anchor.x + Math.cos(d.angle) * (d.radius + 4);
            const tz = d.anchor.z + Math.sin(d.angle) * (d.radius + 4);
            const dx = tx - m.pos.x, dz = tz - m.pos.z;
            const len = Math.hypot(dx, dz) || 1;
            const ux = dx / len, uz = dz / len;
            d.want = [ux * 5.2, 2.8, uz * 5.2];
            d.age = 0;
            return { walk: [ux, uz], pace: 5.2, yaw: Math.atan2(-ux, -uz) };
        }
        this.#setPose(m, 'circle');
        // Periodic eerie circling vulture caw echoing in the fog
        if (p && e.now - (d.lastCaw ?? 0) > 13000 + (m.id % 4) * 3000) {
            d.lastCaw = e.now;
            try {
                e.server?.playSound(soundId('caw'), m.pos, { radius: 38, volume: 0.75 });
            }
            catch { /* */ }
        }
        d.angle += d.dir * dtS * 0.58;
        const tx = d.anchor.x + Math.cos(d.angle) * d.radius;
        const tz = d.anchor.z + Math.sin(d.angle) * d.radius;
        const ty = d.anchor.y + Math.sin(d.angle * 2) * 1.1;
        const dx = tx - m.pos.x, dy = ty - m.pos.y, dz = tz - m.pos.z;
        const hLen = Math.hypot(dx, dz) || 1;
        const ux = dx / hLen, uz = dz / hLen;
        const speed = clamp(hLen * 1.15, 2.6, 4.8);
        d.want = [ux * speed, clamp(dy * 1.4, -2.2, 2.6), uz * speed];
        d.age = 0;
        return { walk: [ux, uz], pace: speed, yaw: Math.atan2(-ux, -uz) };
    }
    travel(e) {
        const d = e.mob.data;
        d.age = (d.age ?? 0) + e.dt;
        const want = d.age <= 0.6 && Array.isArray(d.want) ? d.want : [0, 0, 0];
        const k = 1 - Math.exp(-3.2 * e.dt);
        e.velocity.x = clamp(e.velocity.x + (want[0] - e.velocity.x) * k, -8, 8);
        e.velocity.y = clamp(e.velocity.y + (want[1] - e.velocity.y) * k, -5, 5);
        e.velocity.z = clamp(e.velocity.z + (want[2] - e.velocity.z) * k, -8, 8);
    }
}
