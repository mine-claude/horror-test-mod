// Generated from structures.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Dynamic uncanny horror structures built in any world (no worldgen lock — works on existing worlds & single-player!):
//   1. listening_site  — 7x7 weathered stone & cold-ash anomaly ring with 4 sculpted 3D Fractured Pillars,
//                        2 Snuffed 3D Torches, and a central 3D Listening Monolith with its living floating anomaly!
//   2. abandoned_camp  — Abandoned Expedition Zero Point shelter: torn wooden lean-to, fence posts, cold ash pit,
//                        2 Snuffed 3D Torches, and a dropped 3D Expedition Tape waiting to be found!
//   3. standalone_door — Surreal psychological horror: a solitary wooden doorway frame + real door standing alone
//                        in a clearing with cold ash spilling across the threshold and a single snuffed torch.
import { BLOCK, ITEM, MOB, PARTICLE } from './constants.ts';
import { hash01 } from './math.ts';
const AIR_LIKE = new Set([null, undefined, 'mineclaude:air', 'mineclaude:tall_grass', 'mineclaude:short_grass', 'mineclaude:fern', 'mineclaude:flower']);
function safeSet(world, pos, block, force) {
    try {
        if (!force && world.editProtection?.(pos))
            return false;
        world.setBlock(pos, block);
        return true;
    }
    catch {
        return false;
    }
}
/** Finds a clear, solid surface spot near `player` (in front if forceFront, otherwise in the misty periphery). */
export function findStructureSpot(world, player, seed, forceFront = false) {
    const look = player.look ?? { x: 0, y: 0, z: -1 };
    const hLen = Math.hypot(look.x, look.z) || 1;
    const fx = look.x / hLen, fz = look.z / hLen;
    for (let attempt = 0; attempt < 10; attempt++) {
        const ang = forceFront
            ? (attempt === 0 ? 0 : ((attempt % 2 ? 1 : -1) * Math.ceil(attempt / 2) * 0.25))
            : (hash01(seed + attempt * 31) * Math.PI * 2);
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const dx = fx * ca - fz * sa, dz = fx * sa + fz * ca;
        const dist = forceFront ? 10 + attempt : 18 + hash01(seed + attempt * 17) * 14;
        const x = Math.floor(player.pos.x + dx * dist);
        const z = Math.floor(player.pos.z + dz * dist);
        // Try around player's elevation first (works in caves too!), then topBlock for open hills
        const candidates = [];
        const py = Math.floor(player.pos.y);
        for (let dy = 3; dy >= -4; dy--)
            candidates.push(py + dy);
        try {
            const top = world.topBlock?.({ x, z });
            if (Number.isFinite(top))
                candidates.push(top + 1);
        }
        catch { /* */ }
        for (const y of candidates) {
            try {
                const at = world.getBlock({ x, y, z });
                const above = world.getBlock({ x, y: y + 1, z });
                const below = world.getBlock({ x, y: y - 1, z });
                if (!AIR_LIKE.has(at) || !AIR_LIKE.has(above))
                    continue;
                if (!below || AIR_LIKE.has(below) || below === 'mineclaude:water' || below === 'mineclaude:lava')
                    continue;
                if (!forceFront && world.editProtection?.({ x, y, z }))
                    continue;
                return { x, y, z };
            }
            catch { /* unloaded */ }
        }
    }
    return null;
}
/** Levels a small natural stone/dirt foundation under a structure so pillars never float on slopes. */
function levelPad(world, cx, cy, cz, radius, force) {
    let placed = 0;
    for (let dx = -radius; dx <= radius; dx++) {
        for (let dz = -radius; dz <= radius; dz++) {
            if (dx * dx + dz * dz > radius * radius + 1)
                continue;
            // Fill up to 2 blocks down if air so the platform feels anchored in the earth
            for (let d = 1; d <= 2; d++) {
                const p = { x: cx + dx, y: cy - d, z: cz + dz };
                let b = null;
                try {
                    b = world.getBlock(p);
                }
                catch {
                    continue;
                }
                if (AIR_LIKE.has(b) || b === 'mineclaude:water') {
                    if (safeSet(world, p, d === 1 ? 'mineclaude:cobblestone' : 'mineclaude:stone', force))
                        placed++;
                }
            }
            // Clear low brush/tall grass on top
            for (let h = 0; h <= 3; h++) {
                const p = { x: cx + dx, y: cy + h, z: cz + dz };
                let b = null;
                try {
                    b = world.getBlock(p);
                }
                catch {
                    continue;
                }
                if (b && b !== 'mineclaude:air' && AIR_LIKE.has(b)) {
                    safeSet(world, p, 'mineclaude:air', force);
                }
            }
        }
    }
    return placed;
}
/** Builds a 7x7 Listening Site (ring of 3D fractured pillars, cold ash, snuffed torches, central 3D Monolith). */
export function buildListeningSite(world, origin, force = false) {
    const { x: cx, y: cy, z: cz } = origin;
    let blocksPlaced = levelPad(world, cx, cy, cz, 3, force);
    // Cracked cobblestone & cold ash circle
    for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
            const r2 = dx * dx + dz * dz;
            if (r2 > 10)
                continue;
            const under = { x: cx + dx, y: cy - 1, z: cz + dz };
            if (r2 <= 5 || (dx + dz) % 2 === 0) {
                if (safeSet(world, under, 'mineclaude:cobblestone', force))
                    blocksPlaced++;
            }
            if (r2 >= 2 && r2 <= 9 && ((dx * 7 + dz * 13) & 1) === 0) {
                if (safeSet(world, { x: cx + dx, y: cy, z: cz + dz }, BLOCK.ritualAsh, force))
                    blocksPlaced++;
            }
        }
    }
    // Four sculpted 3D Fractured Stone Pillars around the ring (varied ruined heights: 2-3 blocks tall!)
    const corners = [
        [-2, -2, 3],
        [2, -2, 2],
        [-2, 2, 2],
        [2, 2, 3],
    ];
    for (const [dx, dz, height] of corners) {
        for (let h = 0; h < height; h++) {
            if (safeSet(world, { x: cx + dx, y: cy + h, z: cz + dz }, BLOCK.fracturedPillar, force))
                blocksPlaced++;
        }
    }
    // Two 3D Snuffed Torches flanking the south entrance
    for (const dx of [-1, 1]) {
        if (safeSet(world, { x: cx + dx, y: cy, z: cz + 3 }, BLOCK.snuffedTorch, force))
            blocksPlaced++;
    }
    // Central stone altar plinth + Tall 3D Listening Monolith (with living floating anomaly renderer!)
    if (safeSet(world, { x: cx, y: cy, z: cz }, 'mineclaude:stone', force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy + 1, z: cz }, BLOCK.monolith, force))
        blocksPlaced++;
    try {
        world.spawnParticles?.(PARTICLE.echoDust, { x: cx + 0.5, y: cy + 2.4, z: cz + 0.5 }, { count: 20 });
    }
    catch { /* */ }
    return { kind: 'listening_site', origin, blocksPlaced };
}
/** Builds an Abandoned Expedition Zero Point Camp (wooden lean-to, cold ash pit, snuffed torches, dropped tape). */
export function buildAbandonedCamp(world, origin, force = false) {
    const { x: cx, y: cy, z: cz } = origin;
    let blocksPlaced = levelPad(world, cx, cy, cz, 2, force);
    // Cold ash firepit in the center surrounded by stones
    if (safeSet(world, { x: cx, y: cy - 1, z: cz }, 'mineclaude:cobblestone', force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy, z: cz }, BLOCK.ritualAsh, force))
        blocksPlaced++;
    for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        if (safeSet(world, { x: cx + dx, y: cy - 1, z: cz + dz }, 'mineclaude:cobblestone', force))
            blocksPlaced++;
    }
    // Torn wooden lean-to wall on the north edge
    for (let dx = -2; dx <= 1; dx++) {
        if (safeSet(world, { x: cx + dx, y: cy, z: cz - 2 }, 'mineclaude:planks', force))
            blocksPlaced++;
        if (dx !== 0 && safeSet(world, { x: cx + dx, y: cy + 1, z: cz - 2 }, 'mineclaude:planks', force))
            blocksPlaced++;
    }
    // Leaning shelter posts & partial roof beam
    for (let h = 0; h < 3; h++) {
        if (safeSet(world, { x: cx - 2, y: cy + h, z: cz - 2 }, 'mineclaude:wood', force))
            blocksPlaced++;
        if (h < 2 && safeSet(world, { x: cx + 1, y: cy + h, z: cz - 2 }, 'mineclaude:wood', force))
            blocksPlaced++;
    }
    if (safeSet(world, { x: cx - 2, y: cy + 2, z: cz - 1 }, 'mineclaude:planks', force))
        blocksPlaced++;
    if (safeSet(world, { x: cx - 1, y: cy + 2, z: cz - 2 }, 'mineclaude:planks', force))
        blocksPlaced++;
    // Two snuffed torches + scattered cold ash
    if (safeSet(world, { x: cx + 2, y: cy, z: cz - 1 }, BLOCK.snuffedTorch, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx - 1, y: cy, z: cz + 2 }, BLOCK.snuffedTorch, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx + 1, y: cy, z: cz + 1 }, BLOCK.ritualAsh, force))
        blocksPlaced++;
    // Drop a physical 3D Expedition Tape beside the cold campfire!
    try {
        world.dropItem?.({ x: cx + 0.8, y: cy + 0.5, z: cz + 0.6 }, ITEM.tape, 1);
    }
    catch { /* */ }
    try {
        world.spawnParticles?.(PARTICLE.coldSmoke, { x: cx + 0.5, y: cy + 0.5, z: cz + 0.5 }, { count: 14 });
    }
    catch { /* */ }
    return { kind: 'abandoned_camp', origin, blocksPlaced };
}
/** Builds a solitary Doorway Standing in Nowhere (uncanny surreal anomaly with cold ash & snuffed torch). */
export function buildStandaloneDoor(world, origin, force = false) {
    const { x: cx, y: cy, z: cz } = origin;
    let blocksPlaced = levelPad(world, cx, cy, cz, 2, force);
    // Dark stone/wood frame (no walls, no roof — completely alone!)
    for (let h = 0; h < 3; h++) {
        if (safeSet(world, { x: cx - 1, y: cy + h, z: cz }, BLOCK.fracturedPillar, force))
            blocksPlaced++;
        if (safeSet(world, { x: cx + 1, y: cy + h, z: cz }, BLOCK.fracturedPillar, force))
            blocksPlaced++;
    }
    if (safeSet(world, { x: cx, y: cy + 2, z: cz }, 'mineclaude:planks', force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy, z: cz }, 'mineclaude:door', force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy + 1, z: cz }, 'mineclaude:door', force))
        blocksPlaced++;
    // Cold ash spilling from under the doorway + lone snuffed torch
    if (safeSet(world, { x: cx, y: cy, z: cz + 1 }, BLOCK.ritualAsh, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy, z: cz - 1 }, BLOCK.ritualAsh, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx + 2, y: cy, z: cz + 1 }, BLOCK.snuffedTorch, force))
        blocksPlaced++;
    try {
        world.spawnParticles?.(PARTICLE.coldSmoke, { x: cx + 0.5, y: cy + 1.1, z: cz + 0.5 }, { count: 12 });
    }
    catch { /* */ }
    return { kind: 'standalone_door', origin, blocksPlaced };
}
/** Places a Blair-Witch-style stacked 3D Stone Cairn + Cold Ash trail right along the path behind/near the player. */
export function buildTrailCairn(world, origin, force = false) {
    const { x: cx, y: cy, z: cz } = origin;
    let blocksPlaced = levelPad(world, cx, cy, cz, 1, force);
    if (safeSet(world, { x: cx, y: cy, z: cz }, BLOCK.cairn, force))
        blocksPlaced++;
    for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        if ((dx + dz) !== 0 && safeSet(world, { x: cx + dx, y: cy, z: cz + dz }, BLOCK.ritualAsh, force))
            blocksPlaced++;
    }
    try {
        world.spawnParticles?.(PARTICLE.coldSmoke, { x: cx + 0.5, y: cy + 0.9, z: cz + 0.5 }, { count: 8 });
    }
    catch { /* */ }
    return { kind: 'trail_cairn', origin, blocksPlaced };
}
/** Carves/builds an unsettling 2-block-tall narrow stone alcove/tunnel with Cold Ash & Snuffed Torch at the end. */
export function buildWrongTunnel(world, origin, force = false) {
    const { x: cx, y: cy, z: cz } = origin;
    let blocksPlaced = levelPad(world, cx, cy, cz, 2, force);
    // Build a narrow eerie dark stone passage (3 blocks deep, 1 block wide, 2 blocks tall!)
    for (let dz = 0; dz <= 2; dz++) {
        for (let dy = 0; dy <= 2; dy++) {
            if (dy < 2) {
                if (safeSet(world, { x: cx - 1, y: cy + dy, z: cz - dz }, dz === 0 ? BLOCK.fracturedPillar : 'mineclaude:stone', force))
                    blocksPlaced++;
                if (safeSet(world, { x: cx + 1, y: cy + dy, z: cz - dz }, dz === 0 ? BLOCK.fracturedPillar : 'mineclaude:stone', force))
                    blocksPlaced++;
                safeSet(world, { x: cx, y: cy + dy, z: cz - dz }, 'mineclaude:air', force);
            }
            else {
                if (safeSet(world, { x: cx - 1, y: cy + dy, z: cz - dz }, 'mineclaude:cobblestone', force))
                    blocksPlaced++;
                if (safeSet(world, { x: cx, y: cy + dy, z: cz - dz }, 'mineclaude:stone', force))
                    blocksPlaced++;
                if (safeSet(world, { x: cx + 1, y: cy + dy, z: cz - dz }, 'mineclaude:cobblestone', force))
                    blocksPlaced++;
            }
        }
    }
    // Back wall closing the eerie dead-end alcove + Cold Ash floor + lone Snuffed Torch inside
    for (let dy = 0; dy <= 2; dy++) {
        if (safeSet(world, { x: cx, y: cy + dy, z: cz - 3 }, 'mineclaude:stone', force))
            blocksPlaced++;
    }
    if (safeSet(world, { x: cx, y: cy, z: cz }, BLOCK.ritualAsh, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy, z: cz - 1 }, BLOCK.ritualAsh, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy, z: cz - 2 }, BLOCK.snuffedTorch, force))
        blocksPlaced++;
    try {
        world.spawnParticles?.(PARTICLE.coldSmoke, { x: cx + 0.5, y: cy + 0.8, z: cz - 1.5 }, { count: 14 });
    }
    catch { /* */ }
    return { kind: 'wrong_tunnel', origin, blocksPlaced };
}
/**
 * Builds a Cursed Abandoned Farm (Fazenda Amaldicoada):
 *   - 7x7 ruined weathered wooden barn with broken plank walls, sagging roof rafters & crooked doorway;
 *   - Dead fenced pasture with an animated 3D Cursed Scarecrow watching over the field;
 *   - Scattered 3D Bone Piles, Cold Ritual Ash, Snuffed Torches, a dropped Expedition Tape,
 *     and 2-3 animated Omen Vultures circling overhead!
 */
export function buildAbandonedFarm(world, origin, force = false) {
    const { x: cx, y: cy, z: cz } = origin;
    let blocksPlaced = levelPad(world, cx, cy, cz, 5, force);
    // Barn interior floor & weathered walls (x: -3..3, z: -3..2)
    for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 2; dz++) {
            const isEdge = dx === -3 || dx === 3 || dz === -3 || dz === 2;
            if (safeSet(world, { x: cx + dx, y: cy - 1, z: cz + dz }, (dx + dz) % 2 === 0 ? 'mineclaude:planks' : 'mineclaude:cobblestone', force)) {
                blocksPlaced++;
            }
            // Clear barn interior
            for (let h = 0; h <= 4; h++) {
                safeSet(world, { x: cx + dx, y: cy + h, z: cz + dz }, 'mineclaude:air', force);
            }
            if (!isEdge)
                continue;
            // Front doorway opening on south face (dz === 2, dx === 0)
            if (dz === 2 && dx === 0)
                continue;
            const corner = (dx === -3 || dx === 3) && (dz === -3 || dz === 2);
            const wallH = corner ? 4 : (((dx * 7 + dz * 11) & 3) === 0 ? 2 : 3);
            for (let h = 0; h < wallH; h++) {
                // Broken plank gaps for ruined horror barn silhouette
                if (!corner && h === 2 && ((dx + dz) & 1) === 0)
                    continue;
                if (safeSet(world, { x: cx + dx, y: cy + h, z: cz + dz }, corner ? 'mineclaude:wood' : 'mineclaude:planks', force))
                    blocksPlaced++;
            }
        }
    }
    // Crooked barn doorway + sagging partial wooden roof rafters
    if (safeSet(world, { x: cx, y: cy, z: cz + 2 }, 'mineclaude:door', force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy + 1, z: cz + 2 }, 'mineclaude:door', force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy + 2, z: cz + 2 }, 'mineclaude:wood', force))
        blocksPlaced++;
    for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 2; dz++) {
            const roofY = Math.abs(dx) <= 1 ? 4 : 3;
            // Leave jagged collapsed holes in the barn roof so crimson sky / vultures peek through!
            if (((dx * 5 + dz * 13) & 3) === 1 && Math.abs(dx) < 3)
                continue;
            if (safeSet(world, { x: cx + dx, y: cy + roofY, z: cz + dz }, 'mineclaude:planks', force))
                blocksPlaced++;
        }
    }
    // Interior cursed details: 3D Bone Piles, Cold Ash, Snuffed Torches, Bone Totem & dropped tape
    if (safeSet(world, { x: cx - 2, y: cy, z: cz - 2 }, BLOCK.bonePile, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx + 2, y: cy, z: cz - 1 }, BLOCK.bonePile, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy, z: cz - 2 }, BLOCK.totem, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx - 1, y: cy, z: cz }, BLOCK.ritualAsh, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx + 1, y: cy, z: cz + 1 }, BLOCK.ritualAsh, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx - 1, y: cy, z: cz + 3 }, BLOCK.snuffedTorch, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx + 1, y: cy, z: cz + 3 }, BLOCK.snuffedTorch, force))
        blocksPlaced++;
    // Dead fenced pasture out front (z: 3..5) with animated 3D Cursed Scarecrow & scattered bones!
    for (let dx = -4; dx <= 4; dx++) {
        if (dx !== 0 && safeSet(world, { x: cx + dx, y: cy, z: cz + 5 }, 'mineclaude:wood', force))
            blocksPlaced++;
    }
    if (safeSet(world, { x: cx - 3, y: cy, z: cz + 4 }, BLOCK.scarecrow, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx + 3, y: cy, z: cz + 4 }, BLOCK.bonePile, force))
        blocksPlaced++;
    try {
        world.dropItem?.({ x: cx + 0.5, y: cy + 0.5, z: cz - 0.5 }, ITEM.tape, 1);
    }
    catch { /* */ }
    // Spawn 2 Omen Vultures circling high over the cursed barn!
    for (let i = 0; i < 2; i++) {
        try {
            world.spawnMob?.({ x: cx + (i === 0 ? -3 : 3), y: cy + 7 + i * 2, z: cz }, MOB.vulture);
        }
        catch { /* */ }
    }
    try {
        world.spawnParticles?.(PARTICLE.coldSmoke, { x: cx + 0.5, y: cy + 1.2, z: cz + 0.5 }, { count: 18 });
    }
    catch { /* */ }
    return { kind: 'abandoned_farm', origin, blocksPlaced };
}
/**
 * Builds a Cursed Bone Altar (Altar de Ossos):
 *   - Forest clearing ringed by 4 animated 3D Bone Totems, central cobblestone sacrificial slab heaped with
 *     3D Bone Piles & Cold Ash, Snuffed Torches, and 2 Omen Vultures circling overhead!
 */
export function buildBoneAltar(world, origin, force = false) {
    const { x: cx, y: cy, z: cz } = origin;
    let blocksPlaced = levelPad(world, cx, cy, cz, 4, force);
    for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
            const r2 = dx * dx + dz * dz;
            if (r2 > 11)
                continue;
            if (r2 <= 4 && safeSet(world, { x: cx + dx, y: cy - 1, z: cz + dz }, 'mineclaude:cobblestone', force))
                blocksPlaced++;
            if (r2 >= 3 && r2 <= 9 && ((dx + dz) & 1) === 0) {
                if (safeSet(world, { x: cx + dx, y: cy, z: cz + dz }, BLOCK.ritualAsh, force))
                    blocksPlaced++;
            }
        }
    }
    // Central stone altar slab topped with sculpted 3D Bone Piles
    for (const [dx, dz] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (safeSet(world, { x: cx + dx, y: cy, z: cz + dz }, 'mineclaude:cobblestone', force))
            blocksPlaced++;
    }
    if (safeSet(world, { x: cx, y: cy + 1, z: cz }, BLOCK.bonePile, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx + 1, y: cy + 1, z: cz }, BLOCK.bonePile, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx - 1, y: cy + 1, z: cz }, BLOCK.snuffedTorch, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy, z: cz + 2 }, BLOCK.bonePile, force))
        blocksPlaced++;
    // 4 animated 3D Cursed Bone Totems ringing the altar
    for (const [dx, dz] of [[-3, -2], [3, -2], [-3, 2], [3, 2]]) {
        if (safeSet(world, { x: cx + dx, y: cy, z: cz + dz }, BLOCK.totem, force))
            blocksPlaced++;
    }
    // 2 Omen Vultures circling high over the bone altar
    for (let i = 0; i < 2; i++) {
        try {
            world.spawnMob?.({ x: cx + (i === 0 ? -2 : 2), y: cy + 7 + i * 2, z: cz }, MOB.vulture);
        }
        catch { /* */ }
    }
    try {
        world.spawnParticles?.(PARTICLE.coldSmoke, { x: cx + 0.5, y: cy + 1.5, z: cz + 0.5 }, { count: 16 });
    }
    catch { /* */ }
    return { kind: 'bone_altar', origin, blocksPlaced };
}
/**
 * Builds a Ruined Abandoned Chapel (Capela Abandonada):
 *   - 7x9 fractured stone-brick ruin with broken archways, crooked wooden pews, central bone altar,
 *     animated Cursed Bone Totem, Snuffed Torches & a circling Omen Vulture!
 */
export function buildRuinedChapel(world, origin, force = false) {
    const { x: cx, y: cy, z: cz } = origin;
    let blocksPlaced = levelPad(world, cx, cy, cz, 5, force);
    for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -4; dz <= 4; dz++) {
            const isEdge = dx === -3 || dx === 3 || dz === -4 || dz === 4;
            if (safeSet(world, { x: cx + dx, y: cy - 1, z: cz + dz }, (dx + dz) % 3 === 0 ? 'mineclaude:stone' : 'mineclaude:cobblestone', force)) {
                blocksPlaced++;
            }
            for (let h = 0; h <= 4; h++)
                safeSet(world, { x: cx + dx, y: cy + h, z: cz + dz }, 'mineclaude:air', force);
            if (!isEdge)
                continue;
            if (dz === 4 && Math.abs(dx) <= 1)
                continue; // Wide broken entrance arch
            const pillar = (dx === -3 || dx === 3) && (dz === -4 || dz === 0 || dz === 4);
            const wallH = pillar ? 4 : (((dx * 11 + dz * 7) & 3) === 0 ? 2 : 3);
            for (let h = 0; h < wallH; h++) {
                if (!pillar && h === 2 && ((dx + dz) & 1) === 0)
                    continue;
                if (safeSet(world, { x: cx + dx, y: cy + h, z: cz + dz }, pillar ? BLOCK.fracturedPillar : 'mineclaude:cobblestone', force)) {
                    blocksPlaced++;
                }
            }
        }
    }
    // Broken entrance lintel & crooked wooden chapel pews
    for (let dx = -1; dx <= 1; dx++) {
        if (safeSet(world, { x: cx + dx, y: cy + 3, z: cz + 4 }, 'mineclaude:stone', force))
            blocksPlaced++;
    }
    for (const dz of [0, 2]) {
        if (safeSet(world, { x: cx - 2, y: cy, z: cz + dz }, 'mineclaude:planks', force))
            blocksPlaced++;
        if (safeSet(world, { x: cx + 2, y: cy, z: cz + dz }, 'mineclaude:planks', force))
            blocksPlaced++;
    }
    // Back apse altar with 3D Bone Pile, animated Bone Totem & Snuffed Torches
    for (let dx = -1; dx <= 1; dx++) {
        if (safeSet(world, { x: cx + dx, y: cy, z: cz - 3 }, 'mineclaude:stone', force))
            blocksPlaced++;
    }
    if (safeSet(world, { x: cx, y: cy + 1, z: cz - 3 }, BLOCK.totem, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx - 1, y: cy + 1, z: cz - 3 }, BLOCK.bonePile, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx + 1, y: cy + 1, z: cz - 3 }, BLOCK.snuffedTorch, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy, z: cz - 1 }, BLOCK.ritualAsh, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx - 2, y: cy, z: cz + 4 }, BLOCK.snuffedTorch, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx + 2, y: cy, z: cz + 4 }, BLOCK.snuffedTorch, force))
        blocksPlaced++;
    try {
        world.dropItem?.({ x: cx + 0.5, y: cy + 0.5, z: cz - 1.5 }, ITEM.tape, 1);
    }
    catch { /* */ }
    try {
        world.spawnMob?.({ x: cx, y: cy + 8, z: cz - 2 }, MOB.vulture);
    }
    catch { /* */ }
    try {
        world.spawnParticles?.(PARTICLE.echoDust, { x: cx + 0.5, y: cy + 1.8, z: cz - 2.5 }, { count: 16 });
    }
    catch { /* */ }
    return { kind: 'ruined_chapel', origin, blocksPlaced };
}
export function buildStructure(world, kind, origin, force = false) {
    if (kind === 'abandoned_camp')
        return buildAbandonedCamp(world, origin, force);
    if (kind === 'standalone_door')
        return buildStandaloneDoor(world, origin, force);
    if (kind === 'trail_cairn')
        return buildTrailCairn(world, origin, force);
    if (kind === 'wrong_tunnel')
        return buildWrongTunnel(world, origin, force);
    if (kind === 'abandoned_farm')
        return buildAbandonedFarm(world, origin, force);
    if (kind === 'bone_altar')
        return buildBoneAltar(world, origin, force);
    if (kind === 'ruined_chapel')
        return buildRuinedChapel(world, origin, force);
    return buildListeningSite(world, origin, force);
}
