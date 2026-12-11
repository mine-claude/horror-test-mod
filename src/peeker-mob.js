// Generated from peeker-mob.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// The Tree Peeker (hollow_echo:tree_peeker — "Espreitador das Arvores"):
// Classic forest psychological horror (*Slender* / *Blair Witch*):
//   - Scans real nearby tree trunks (`mineclaude:wood`, `*_log`, `*_wood`) and positions itself on the EXACT
//     OPPOSITE SIDE of the trunk from the player!
//   - Slowly leans 45 deg out around the bark (`peek_left` / `peek_right`) staring silently at you;
//   - The EXACT INSTANT you turn to look directly at it (`isLookingAt`), it snaps back behind the tree (`duck_hide`)
//     with a dry twig snap, then darts rapidly (`dart`) to another tree trunk — or dissolves into mist when cornered!
import { MobType } from '../mineclaude-sdk.js';
import { ITEM, PARTICLE, soundId, stalkerOn } from './constants.ts';
import { horizDist, isLookingAt } from './math.ts';
const OVERWORLD = 'mineclaude:overworld';
const yawTo = (from, to) => Math.atan2(-(to.x - from.x), -(to.z - from.z));
export function isTreeTrunkBlock(id) {
    if (!id)
        return false;
    return id === 'mineclaude:wood' || id.endsWith('_log') || id.endsWith('_wood');
}
/** Finds a real tree trunk near `center` (skipping `excludePos` so the Peeker can dart between distinct trees!). */
export function findNearestTreeTrunk(world, center, minDist = 5, maxDist = 18, exclude) {
    if (!world?.getBlock)
        return null;
    const cx = Math.floor(center.x), cy = Math.floor(center.y), cz = Math.floor(center.z);
    let best = null;
    let bestDist = Infinity;
    // Step by 2 for ultra-fast scan with tiny CPU footprint
    for (let dx = -maxDist; dx <= maxDist; dx += 2) {
        for (let dz = -maxDist; dz <= maxDist; dz += 2) {
            const d = Math.hypot(dx, dz);
            if (d < minDist || d > maxDist || d >= bestDist)
                continue;
            if (exclude && Math.hypot(cx + dx - exclude.x, cz + dz - exclude.z) < 4)
                continue;
            for (let dy = -2; dy <= 3; dy++) {
                const bx = cx + dx, by = cy + dy, bz = cz + dz;
                let b1 = null, b2 = null;
                try {
                    b1 = world.getBlock({ x: bx, y: by, z: bz });
                    b2 = world.getBlock({ x: bx, y: by + 1, z: bz });
                }
                catch {
                    continue;
                }
                if (isTreeTrunkBlock(b1) && isTreeTrunkBlock(b2)) {
                    bestDist = d;
                    best = { x: bx + 0.5, y: by, z: bz + 0.5 };
                    break;
                }
            }
        }
    }
    return best;
}
/** Computes the exact hiding spot on the opposite side of `trunk` from `player`. */
export function behindTreeSpot(trunk, playerPos, offset = 1.15) {
    const dx = trunk.x - playerPos.x, dz = trunk.z - playerPos.z;
    const len = Math.hypot(dx, dz) || 1;
    return { x: trunk.x + (dx / len) * offset, y: trunk.y, z: trunk.z + (dz / len) * offset };
}
export class TreePeeker extends MobType {
    name = 'Espreitador das Arvores';
    emoji = '🌲';
    halfW = 0.36;
    height = 2.45;
    behavior = /** @type {const} */ ('hostile');
    burn = false;
    hp = 34;
    speed = 4.8;
    damage = 0; // pure psychological stalker!
    xp = 20;
    aiEvery = 2;
    aiBudget = 120;
    knockbackTaken = 0.2;
    sound = soundId('whisper');
    drops = [[ITEM.shard, 1, 1, 0.65]];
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
                    return !e?.underground;
                },
            },
        ];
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
    #vanish(e) {
        const m = e.mob, d = m.data;
        d.vanished = true;
        try {
            e.world?.spawnParticles?.(PARTICLE.coldSmoke, { x: m.pos.x, y: m.pos.y + 1.4, z: m.pos.z }, { count: 16 });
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
        this.#env.reportThreat?.(m.id, 'Espreitador das Arvores', m.pos, e.now);
        if (!d.s) {
            d.peekSide = (m.id % 2 === 0) ? 'peek_right' : 'peek_left';
            d.spottings = 0;
            this.#enter(e, d.peekSide);
        }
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
        if (!p)
            return { stay: true };
        const world = e.world ?? this.#env.ctx.dimensions?.world?.(p.dimension ?? OVERWORLD);
        try {
            if (world && this.#env.isNearWard(world, m.pos)) {
                this.#vanish(e);
                return { stay: true };
            }
        }
        catch { /* */ }
        // Find a tree trunk to hide behind if we don't have one yet
        if (!d.trunk && world) {
            d.trunk = findNearestTreeTrunk(world, m.pos, 0, 14, null) ?? findNearestTreeTrunk(world, p.pos, 7, 18, null);
        }
        const eye = p.eye ?? { x: p.pos.x, y: p.pos.y + 1.62, z: p.pos.z };
        const look = p.look ?? { x: 0, y: 0, z: -1 };
        const lookedAt = isLookingAt(eye, look, { x: m.pos.x, y: m.pos.y + 1.8, z: m.pos.z }, 0.89, 32);
        const yaw = yawTo(m.pos, p.pos);
        // If cornered up close (< 5 blocks) or flashed repeatedly -> vanish into cold forest mist!
        if (bd < 5.0 || (lookedAt && this.#env.isFlashlightLit(p) && bd < 12)) {
            try {
                e.server?.playSound(soundId('scrape'), m.pos, { radius: 22, volume: 0.75 });
            }
            catch { /* */ }
            this.#env.sendJolt(p, 0.32, 300, 0.35);
            this.#vanish(e);
            return { stay: true };
        }
        // State 1: Peeking sideways out from behind the tree trunk!
        if (d.s === 'peek_left' || d.s === 'peek_right') {
            // Snap back behind the trunk the moment the player stares directly at it!
            if (lookedAt) {
                d.spottings = (d.spottings ?? 0) + 1;
                try {
                    e.server?.playSound(soundId('knock'), m.pos, { radius: 20, volume: 0.55 });
                }
                catch { /* */ }
                this.#enter(e, 'duck_hide');
                return { walk: [0, 0], yaw };
            }
            // Keep positioned cleanly behind the opposite side of our tree trunk
            if (d.trunk) {
                const hide = behindTreeSpot(d.trunk, p.pos, 1.15);
                const hdx = hide.x - m.pos.x, hdz = hide.z - m.pos.z;
                const hDist = Math.hypot(hdx, hdz);
                if (hDist > 0.45) {
                    return { walk: [(hdx / hDist) * 3.8, (hdz / hDist) * 3.8], yaw };
                }
            }
            return { walk: [0, 0], yaw };
        }
        // State 2: Ducked tight behind the tree trunk for ~1.1s, then dart silently to a NEW tree trunk!
        if (d.s === 'duck_hide') {
            if (e.now - d.t >= 1100) {
                if (d.spottings >= 3) {
                    this.#vanish(e);
                    return { stay: true };
                }
                const nextTrunk = world ? findNearestTreeTrunk(world, p.pos, 8, 20, d.trunk) : null;
                if (nextTrunk) {
                    d.trunk = nextTrunk;
                    d.peekSide = d.peekSide === 'peek_left' ? 'peek_right' : 'peek_left';
                    this.#enter(e, 'dart');
                }
                else {
                    this.#vanish(e);
                }
            }
            return { walk: [0, 0], yaw };
        }
        // State 3: Rapid crouched dart to the next tree trunk!
        if (d.trunk) {
            const hide = behindTreeSpot(d.trunk, p.pos, 1.15);
            const dx = hide.x - m.pos.x, dz = hide.z - m.pos.z;
            const dist = Math.hypot(dx, dz);
            if (dist <= 0.75 || e.now - d.t > 3800) {
                this.#enter(e, d.peekSide ?? 'peek_right');
                return { walk: [0, 0], yaw };
            }
            return { walk: [(dx / dist) * 5.2, (dz / dist) * 5.2], yaw: Math.atan2(-dx, -dz) };
        }
        this.#enter(e, 'peek_right');
        return { walk: [0, 0], yaw };
    }
}
