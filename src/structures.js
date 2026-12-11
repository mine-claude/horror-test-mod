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
export function findStructureSpot(world, player, seed, forceFront = false, frontDist = 10) {
    const look = player.look ?? { x: 0, y: 0, z: -1 };
    const hLen = Math.hypot(look.x, look.z) || 1;
    const fx = look.x / hLen, fz = look.z / hLen;
    for (let attempt = 0; attempt < 10; attempt++) {
        const ang = forceFront
            ? (attempt === 0 ? 0 : ((attempt % 2 ? 1 : -1) * Math.ceil(attempt / 2) * 0.25))
            : (hash01(seed + attempt * 31) * Math.PI * 2);
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const dx = fx * ca - fz * sa, dz = fx * sa + fz * ca;
        const dist = forceFront ? frontDist + attempt * 2 : 22 + hash01(seed + attempt * 17) * 16;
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
        const roofY = Math.abs(dx) <= 1 ? 4 : 3;
        for (let dz = -3; dz <= 2; dz++) {
            if (safeSet(world, { x: cx + dx, y: cy + roofY, z: cz + dz }, Math.abs(dx) === 3 ? 'mineclaude:wood' : 'mineclaude:planks', force))
                blocksPlaced++;
        }
        // Fill solid barn gable-end triangles so the ridge beam never floats!
        for (let h = 3; h < roofY; h++) {
            if (safeSet(world, { x: cx + dx, y: cy + h, z: cz - 3 }, 'mineclaude:wood', force))
                blocksPlaced++;
            if (safeSet(world, { x: cx + dx, y: cy + h, z: cz + 2 }, 'mineclaude:wood', force))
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
    // Dead fenced pasture out front (z: 3..5) with animated 3D Cursed Scarecrow, tall corn, dead wheat & scattered bones!
    for (let dx = -4; dx <= 4; dx++) {
        if (dx !== 0 && safeSet(world, { x: cx + dx, y: cy, z: cz + 5 }, 'mineclaude:wood', force))
            blocksPlaced++;
        if (Math.abs(dx) >= 2 && dx !== -3 && dx !== 3) {
            if (safeSet(world, { x: cx + dx, y: cy, z: cz + 4 }, dx < 0 ? BLOCK.tallCorn : BLOCK.tallWheat, force))
                blocksPlaced++;
            if (safeSet(world, { x: cx + dx, y: cy, z: cz + 3 }, dx < 0 ? BLOCK.tallWheat : BLOCK.tallCorn, force))
                blocksPlaced++;
        }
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
/**
 * Builds a 15x15 Cursed Tall Cornfield & Dead Wheat Maze (Milharal Amaldicoado — *Signs* / *Children of the Corn*):
 *   - Towering 1.875-block-tall walk-through corn stalks blocking visibility, bordered by tall dead wheat;
 *   - Narrow eerie winding path into a central clearing with an animated 3D Cursed Scarecrow, 3D Bone Piles,
 *     Bone Totems, Snuffed Torches, dropped Expedition Tape & 2 circling Omen Vultures!
 */
export function buildCornfield(world, origin, force = false) {
    const { x: cx, y: cy, z: cz } = origin;
    let blocksPlaced = levelPad(world, cx, cy, cz, 7, force);
    for (let dx = -7; dx <= 7; dx++) {
        for (let dz = -7; dz <= 7; dz++) {
            // Softly rounded organic field footprint
            if (Math.abs(dx) === 7 && Math.abs(dz) >= 6)
                continue;
            if (safeSet(world, { x: cx + dx, y: cy - 1, z: cz + dz }, 'mineclaude:dirt', force))
                blocksPlaced++;
            for (let h = 0; h <= 2; h++)
                safeSet(world, { x: cx + dx, y: cy + h, z: cz + dz }, 'mineclaude:air', force);
            // Central circular clearing (r <= 2.3) + narrow creepy winding entry path from the south
            const r = Math.hypot(dx, dz);
            const isPath = (dz >= 2 && dx === (dz > 4 ? 1 : 0)) || (dx <= -2 && dz === (dx < -4 ? -1 : 0));
            if (r <= 2.3 || isPath) {
                if (r <= 2.3 && ((dx + dz) & 1) === 0) {
                    if (safeSet(world, { x: cx + dx, y: cy, z: cz + dz }, BLOCK.ritualAsh, force))
                        blocksPlaced++;
                }
                continue;
            }
            // Outer border is dense Tall Dead Wheat; inner maze is towering Tall Cursed Corn!
            const isOuter = Math.abs(dx) >= 6 || Math.abs(dz) >= 6;
            const crop = isOuter ? BLOCK.tallWheat : (((dx * 13 + dz * 7) & 7) === 0 ? BLOCK.tallWheat : BLOCK.tallCorn);
            if (safeSet(world, { x: cx + dx, y: cy, z: cz + dz }, crop, force))
                blocksPlaced++;
        }
    }
    // Central animated Cursed Scarecrow surrounded by Bone Piles, Bone Totems & Snuffed Torches
    if (safeSet(world, { x: cx, y: cy, z: cz }, BLOCK.scarecrow, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx - 2, y: cy, z: cz - 1 }, BLOCK.bonePile, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx + 2, y: cy, z: cz + 1 }, BLOCK.bonePile, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx + 2, y: cy, z: cz - 2 }, BLOCK.totem, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx - 1, y: cy, z: cz + 2 }, BLOCK.snuffedTorch, force))
        blocksPlaced++;
    try {
        world.dropItem?.({ x: cx + 0.5, y: cy + 0.4, z: cz + 1.5 }, ITEM.tape, 1);
    }
    catch { /* */ }
    for (let i = 0; i < 2; i++) {
        try {
            world.spawnMob?.({ x: cx + (i === 0 ? -3 : 3), y: cy + 8 + i, z: cz }, MOB.vulture);
        }
        catch { /* */ }
    }
    try {
        world.spawnParticles?.(PARTICLE.coldSmoke, { x: cx + 0.5, y: cy + 1.4, z: cz + 0.5 }, { count: 16 });
    }
    catch { /* */ }
    return { kind: 'cornfield', origin, blocksPlaced };
}
/** Samples local ground elevation near (x, z), clamped within +-maxDelta of baseY so town buildings flow with hills cleanly. */
function groundElevation(world, x, z, baseY, maxDelta = 2) {
    try {
        const top = world.topBlock?.({ x: Math.floor(x), z: Math.floor(z) });
        if (Number.isFinite(top)) {
            const y = top + 1;
            return Math.max(baseY - maxDelta, Math.min(baseY + maxDelta, y));
        }
    }
    catch { /* */ }
    return baseY;
}
/** Fast batched fill helper: uses world.fill() when available (1 network packet instead of thousands!), else loops safely. */
function fastFill(world, x0, y0, z0, x1, y1, z1, block, force) {
    const ax = Math.min(x0, x1), bx = Math.max(x0, x1);
    const ay = Math.min(y0, y1), by = Math.max(y0, y1);
    const az = Math.min(z0, z1), bz = Math.max(z0, z1);
    if (typeof world.fill === 'function') {
        const allowed = force || !world.editProtection?.({ x: Math.floor((ax + bx) / 2), y: ay, z: Math.floor((az + bz) / 2) });
        if (allowed) {
            try {
                return world.fill({ x: ax, y: ay, z: az }, { x: bx, y: by, z: bz }, block) ?? 0;
            }
            catch { /* fall back to per-cell */ }
        }
    }
    let n = 0;
    for (let y = ay; y <= by; y++) {
        for (let z = az; z <= bz; z++) {
            for (let x = ax; x <= bx; x++) {
                if (safeSet(world, { x, y, z }, block, force))
                    n++;
            }
        }
    }
    return n;
}
/** Anchors a rectangular building/field pad cleanly into uneven terrain (fills down to 5 blocks deep so nothing floats!). */
function anchorRectPad(world, cx, cy, cz, minX, maxX, minZ, maxZ, topBlock, clearH, force) {
    let placed = 0;
    // Clear headroom in ONE fast batched fill call!
    if (clearH >= 0) {
        fastFill(world, cx + minX, cy, cz + minZ, cx + maxX, cy + clearH, cz + maxZ, 'mineclaude:air', force);
    }
    // Lay top foundation layer in ONE fast batched fill call!
    placed += fastFill(world, cx + minX, cy - 1, cz + minZ, cx + maxX, cy - 1, cz + maxZ, topBlock, force);
    // Anchor deeper air/water pockets underneath down to 5 blocks deep so slopes never float
    for (let dx = minX; dx <= maxX; dx++) {
        for (let dz = minZ; dz <= maxZ; dz++) {
            for (let d = 2; d <= 5; d++) {
                const p = { x: cx + dx, y: cy - d, z: cz + dz };
                let b = null;
                try {
                    b = world.getBlock(p);
                }
                catch {
                    break;
                }
                if (AIR_LIKE.has(b) || b === 'mineclaude:water') {
                    if (safeSet(world, p, d === 2 ? 'mineclaude:dirt' : 'mineclaude:stone', force))
                        placed++;
                }
                else {
                    break;
                }
            }
        }
    }
    return placed;
}
/**
 * Builds an Abandoned Cracked Asphalt Highway (Estrada Abandonada — *Silent Hill* / rural American horror):
 *   - 39-block-long (or custom halfLen) cracked asphalt highway (5 blocks wide) with dashed yellow center stripe;
 *   - Towering 5.45-block-tall procedurally flickering 3D rusted roadside streetlamps overhanging the asphalt;
 *   - Roadside tall dead wheat & corn patches, wooden guard posts, scattered bones & cold ash!
 */
export function buildAbandonedRoad(world, origin, force = false, halfLen = 19) {
    const { x: cx, y: cy, z: cz } = origin;
    let blocksPlaced = 0;
    for (let dz = -halfLen; dz <= halfLen; dz++) {
        for (let dx = -4; dx <= 4; dx++) {
            // Deep solid roadbed foundation (up to 5 blocks down) so the highway bridges slopes & gullies cleanly
            for (let d = 1; d <= 5; d++) {
                const p = { x: cx + dx, y: cy - d, z: cz + dz };
                let b = null;
                try {
                    b = world.getBlock(p);
                }
                catch {
                    break;
                }
                if (d === 1 || AIR_LIKE.has(b) || b === 'mineclaude:water') {
                    if (Math.abs(dx) <= 2) {
                        const isCenterDash = dx === 0 && (((dz + 40) % 4) < 2);
                        const roadBlk = d === 1 ? (isCenterDash ? BLOCK.roadLine : BLOCK.crackedAsphalt) : 'mineclaude:stone';
                        if (safeSet(world, p, roadBlk, force))
                            blocksPlaced++;
                    }
                    else if (d === 1) {
                        if (safeSet(world, p, Math.abs(dx) === 3 ? 'mineclaude:cobblestone' : 'mineclaude:dirt', force))
                            blocksPlaced++;
                    }
                    else {
                        if (safeSet(world, p, 'mineclaude:stone', force))
                            blocksPlaced++;
                    }
                }
                else {
                    break;
                }
            }
            // Clear full headroom above the highway (6 blocks tall for the 5.45-block streetlamps!)
            for (let h = 0; h <= 6; h++)
                safeSet(world, { x: cx + dx, y: cy + h, z: cz + dz }, 'mineclaude:air', force);
            // Creepy overgrown tall dead wheat & corn creeping onto the roadside shoulders
            if (Math.abs(dx) === 4 && ((dz * 7 + dx * 3) & 1) === 0) {
                const crop = ((dz + 40) % 3 === 0) ? BLOCK.tallCorn : BLOCK.tallWheat;
                if (safeSet(world, { x: cx + dx, y: cy, z: cz + dz }, crop, force))
                    blocksPlaced++;
            }
        }
        // Cold ash patches & broken bones along the cracked highway
        if (dz === -8 || dz === 7) {
            if (safeSet(world, { x: cx + (dz < 0 ? 1 : -1), y: cy, z: cz + dz }, BLOCK.ritualAsh, force))
                blocksPlaced++;
        }
        if (dz === 3) {
            if (safeSet(world, { x: cx + 3, y: cy, z: cz + dz }, BLOCK.bonePile, force))
                blocksPlaced++;
        }
    }
    // Towering 5.45-block Flickering 3D Streetlamps spaced every ~10 blocks along the west curb overhanging the asphalt!
    for (let lz = -halfLen + 4; lz <= halfLen - 4; lz += 10) {
        if (safeSet(world, { x: cx - 3, y: cy, z: cz + lz }, BLOCK.flickeringLamp, force))
            blocksPlaced++;
    }
    // Wooden roadside guardrail posts on the right shoulder
    for (let fz = -halfLen + 3; fz <= halfLen - 3; fz += 5) {
        if (Math.abs(fz) <= 2)
            continue; // keep intersection clear
        if (safeSet(world, { x: cx + 3, y: cy, z: cz + fz }, 'mineclaude:wood', force))
            blocksPlaced++;
    }
    try {
        world.spawnParticles?.(PARTICLE.coldSmoke, { x: cx + 0.5, y: cy + 0.8, z: cz + 0.5 }, { count: 14 });
    }
    catch { /* */ }
    return { kind: 'abandoned_road', origin, blocksPlaced };
}
/**
 * Builds one of 3 distinct small weathered abandoned rural cottages (casinhas abandonadas):
 *   - variant 0: Settler Cottage with stone chimney stack, pitched gable roof, front stoop & broken windows;
 *   - variant 1: Boarded-Up Forest Horror Cabin with crooked rafters, missing roof planks & interior ritual ash;
 *   - variant 2: Roadside Country Storehouse with covered wooden awning, crates, flickering yard lamp & Tape!
 */
export function buildSmallCottage(world, origin, variant = 0, force = false) {
    const { x: cx, y: cy, z: cz } = origin;
    const hw = variant === 2 ? 4 : 3;
    const hd = 3;
    let blocksPlaced = anchorRectPad(world, cx, cy, cz, -hw - 1, hw + 1, -hd - 1, hd + 2, 'mineclaude:dirt', 7, force);
    // Floorboards & stone perimeter foundation
    for (let dx = -hw; dx <= hw; dx++) {
        for (let dz = -hd; dz <= hd + 1; dz++) {
            const isPorch = dz === hd + 1;
            const isEdge = !isPorch && (dx === -hw || dx === hw || dz === -hd || dz === hd);
            const floorBlk = isPorch ? 'mineclaude:planks' : (isEdge ? 'mineclaude:cobblestone' : 'mineclaude:planks');
            if (safeSet(world, { x: cx + dx, y: cy - 1, z: cz + dz }, floorBlk, force))
                blocksPlaced++;
        }
    }
    // Front porch posts & overhang awning
    for (const px of [-hw, hw]) {
        for (let h = 0; h < 3; h++) {
            if (safeSet(world, { x: cx + px, y: cy + h, z: cz + hd + 1 }, 'mineclaude:wood', force))
                blocksPlaced++;
        }
    }
    for (let dx = -hw; dx <= hw; dx++) {
        if (safeSet(world, { x: cx + dx, y: cy + 3, z: cz + hd + 1 }, 'mineclaude:planks', force))
            blocksPlaced++;
    }
    // Cottage walls (3 blocks tall + gable ends)
    for (let dx = -hw; dx <= hw; dx++) {
        for (let dz = -hd; dz <= hd; dz++) {
            const isEdge = dx === -hw || dx === hw || dz === -hd || dz === hd;
            if (!isEdge)
                continue;
            if (dz === hd && dx === 0)
                continue; // front doorway
            const corner = (dx === -hw || dx === hw) && (dz === -hd || dz === hd);
            const isWin = !corner && ((dz === hd && Math.abs(dx) === 2) || (Math.abs(dx) === hw && dz === 0) || (dz === -hd && dx === 0));
            for (let h = 0; h < 4; h++) {
                if (isWin && h === 1)
                    continue;
                const wallBlk = corner
                    ? 'mineclaude:wood'
                    : (h === 0 ? 'mineclaude:cobblestone' : (h === 3 ? 'mineclaude:wood' : 'mineclaude:planks'));
                if (safeSet(world, { x: cx + dx, y: cy + h, z: cz + dz }, wallBlk, force))
                    blocksPlaced++;
            }
        }
    }
    // Solid pitched gable wooden roof (peaking smoothly at h = 4..6 with full gable-end walls — ZERO floating planks!)
    for (let dx = -hw; dx <= hw; dx++) {
        const roofH = 4 + Math.max(0, 2 - Math.floor(Math.abs(dx) * 2 / Math.max(1, hw)));
        for (let dz = -hd; dz <= hd; dz++) {
            if (safeSet(world, { x: cx + dx, y: cy + roofH, z: cz + dz }, Math.abs(dx) === hw ? 'mineclaude:wood' : 'mineclaude:planks', force)) {
                blocksPlaced++;
            }
        }
        // Fill gable end triangles cleanly up to the ridge
        for (let h = 4; h < roofH; h++) {
            if (safeSet(world, { x: cx + dx, y: cy + h, z: cz - hd }, 'mineclaude:planks', force))
                blocksPlaced++;
            if (safeSet(world, { x: cx + dx, y: cy + h, z: cz + hd }, 'mineclaude:planks', force))
                blocksPlaced++;
        }
    }
    // Stone chimney stack on variant 0
    if (variant === 0) {
        for (let h = 0; h <= 7; h++) {
            if (safeSet(world, { x: cx + hw, y: cy + h, z: cz - 1 }, 'mineclaude:cobblestone', force))
                blocksPlaced++;
        }
    }
    // Doorway + spooky weathered interior props
    if (safeSet(world, { x: cx, y: cy, z: cz + hd }, 'mineclaude:door', force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy + 1, z: cz + hd }, 'mineclaude:door', force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy + 2, z: cz + hd }, 'mineclaude:wood', force))
        blocksPlaced++;
    if (safeSet(world, { x: cx - 1, y: cy, z: cz - 1 }, BLOCK.ritualAsh, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx + 1, y: cy, z: cz - 2 }, variant === 1 ? BLOCK.totem : BLOCK.bonePile, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx - 2, y: cy, z: cz + hd + 1 }, BLOCK.snuffedTorch, force))
        blocksPlaced++;
    if (variant === 2) {
        // Crates & dropped Expedition Tape inside roadside storehouse
        if (safeSet(world, { x: cx - 3, y: cy, z: cz - 2 }, 'mineclaude:planks', force))
            blocksPlaced++;
        if (safeSet(world, { x: cx - 3, y: cy + 1, z: cz - 2 }, 'mineclaude:planks', force))
            blocksPlaced++;
        if (safeSet(world, { x: cx + 3, y: cy, z: cz - 1 }, 'mineclaude:wood', force))
            blocksPlaced++;
        try {
            world.dropItem?.({ x: cx + 0.5, y: cy + 0.5, z: cz }, ITEM.tape, 1);
        }
        catch { /* */ }
    }
    // Overgrown tall wheat tufts around cottage corners
    for (const [wx, wz] of [[-hw - 1, -hd], [hw + 1, -hd + 1], [-hw - 1, hd], [hw + 1, hd]]) {
        if (safeSet(world, { x: cx + wx, y: cy, z: cz + wz }, BLOCK.tallWheat, force))
            blocksPlaced++;
    }
    return { kind: 'abandoned_house', origin, blocksPlaced };
}
/** Builds a fenced rural horror plantation (Tall Corn, Tall Dead Wheat, or Mixed rows) with a towering Scarecrow! */
export function buildCropPlot(world, origin, halfW, halfD, mode, force = false) {
    const { x: cx, y: cy, z: cz } = origin;
    let placed = anchorRectPad(world, cx, cy, cz, -halfW, halfW, -halfD, halfD, 'mineclaude:dirt', 3, force);
    for (let dx = -halfW; dx <= halfW; dx++) {
        for (let dz = -halfD; dz <= halfD; dz++) {
            const isBorder = Math.abs(dx) === halfW || Math.abs(dz) === halfD;
            if (isBorder) {
                // Broken rustic wooden farm fence perimeter with open walk-in gaps
                const isGap = (dx === 0 && dz === halfD) || (dz === 0 && Math.abs(dx) === halfW);
                const isPost = (Math.abs(dx) % 3 === 0 || Math.abs(dz) % 3 === 0) && !isGap;
                if (isPost && safeSet(world, { x: cx + dx, y: cy, z: cz + dz }, 'mineclaude:wood', force))
                    placed++;
                continue;
            }
            // Small dirt clearing around center scarecrow + narrow central walking lane
            if (Math.hypot(dx, dz) <= 1.5 || (dx === 0 && dz > 0)) {
                if (dx === 0 && dz === 1 && safeSet(world, { x: cx + dx, y: cy, z: cz + dz }, BLOCK.ritualAsh, force))
                    placed++;
                continue;
            }
            let crop = BLOCK.tallWheat;
            if (mode === 'corn')
                crop = ((dx * 7 + dz * 13) & 7) === 0 ? BLOCK.tallWheat : BLOCK.tallCorn;
            else if (mode === 'mixed')
                crop = (((dx + halfW) >> 1) & 1) === 0 ? BLOCK.tallCorn : BLOCK.tallWheat;
            if (safeSet(world, { x: cx + dx, y: cy, z: cz + dz }, crop, force))
                placed++;
        }
    }
    // Towering animated Cursed Scarecrow looming over the plantation + bone pile
    if (safeSet(world, { x: cx, y: cy, z: cz }, BLOCK.scarecrow, force))
        placed++;
    if (safeSet(world, { x: cx + 1, y: cy, z: cz - 1 }, BLOCK.bonePile, force))
        placed++;
    if (safeSet(world, { x: cx - 1, y: cy, z: cz + 1 }, BLOCK.snuffedTorch, force))
        placed++;
    return placed;
}
/** Builds an Abandoned Stone Town-Square Well with dark water pit, wooden canopy posts & bone offerings. */
function buildVillageWell(world, origin, force) {
    const { x: cx, y: cy, z: cz } = origin;
    let placed = anchorRectPad(world, cx, cy, cz, -2, 2, -2, 2, 'mineclaude:cobblestone', 5, force);
    for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
            if (dx === 0 && dz === 0) {
                safeSet(world, { x: cx, y: cy - 1, z: cz }, 'mineclaude:water', force);
                safeSet(world, { x: cx, y: cy - 2, z: cz }, 'mineclaude:water', force);
                safeSet(world, { x: cx, y: cy - 3, z: cz }, 'mineclaude:stone', force);
            }
            else {
                if (safeSet(world, { x: cx + dx, y: cy, z: cz + dz }, 'mineclaude:cobblestone', force))
                    placed++;
            }
        }
    }
    for (const [px, pz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        for (let h = 1; h <= 3; h++) {
            if (safeSet(world, { x: cx + px, y: cy + h, z: cz + pz }, 'mineclaude:wood', force))
                placed++;
        }
    }
    for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
            if (safeSet(world, { x: cx + dx, y: cy + 4, z: cz + dz }, 'mineclaude:planks', force))
                placed++;
        }
    }
    if (safeSet(world, { x: cx + 2, y: cy, z: cz }, BLOCK.bonePile, force))
        placed++;
    if (safeSet(world, { x: cx - 2, y: cy, z: cz + 1 }, BLOCK.snuffedTorch, force))
        placed++;
    return placed;
}
/**
 * Builds an Abandoned Two-Story Horror Farmhouse (Casa Abandonada — *Resident Evil 7* / *Silent Hill*):
 *   - 9x9 weathered timber & cobblestone house with covered front porch, flickering porch streetlamp & crooked door;
 *   - Ground floor hallway, broken windows, interior wall, scattered bones, cold ash & snuffed torches;
 *   - Walkable interior stairs climbing up to a dark gable-roofed attic with an animated Bone Totem & Expedition Tape!
 */
export function buildAbandonedHouse(world, origin, force = false) {
    const { x: cx, y: cy, z: cz } = origin;
    let blocksPlaced = levelPad(world, cx, cy, cz, 6, force);
    // Main house footprint: x = -4..4, z = -4..3; front wooden porch at z = 4..5
    for (let dx = -4; dx <= 4; dx++) {
        for (let dz = -4; dz <= 5; dz++) {
            // Foundation & floorboards
            const floorBlk = dz >= 4 ? 'mineclaude:planks' : ((dx === -4 || dx === 4 || dz === -4 || dz === 3) ? 'mineclaude:cobblestone' : 'mineclaude:planks');
            if (safeSet(world, { x: cx + dx, y: cy - 1, z: cz + dz }, floorBlk, force))
                blocksPlaced++;
            for (let h = 0; h <= 7; h++)
                safeSet(world, { x: cx + dx, y: cy + h, z: cz + dz }, 'mineclaude:air', force);
        }
    }
    // Front porch posts & roof overhang (z = 4..5)
    for (const px of [-4, -2, 2, 4]) {
        for (let h = 0; h < 3; h++) {
            if (safeSet(world, { x: cx + px, y: cy + h, z: cz + 5 }, 'mineclaude:wood', force))
                blocksPlaced++;
        }
    }
    for (let dx = -4; dx <= 4; dx++) {
        if (safeSet(world, { x: cx + dx, y: cy + 3, z: cz + 4 }, 'mineclaude:planks', force))
            blocksPlaced++;
        if (safeSet(world, { x: cx + dx, y: cy + 3, z: cz + 5 }, 'mineclaude:planks', force))
            blocksPlaced++;
    }
    // Ground floor walls (h = 0..3) & 2nd floor / attic walls (h = 4..6)
    for (let dx = -4; dx <= 4; dx++) {
        for (let dz = -4; dz <= 3; dz++) {
            const isEdge = dx === -4 || dx === 4 || dz === -4 || dz === 3;
            const isCorner = (dx === -4 || dx === 4) && (dz === -4 || dz === 3);
            // 2nd floor wooden deck (h = 3), leaving stairwell cutout at dx = -3, dz = -1..2
            if (!isEdge && !(dx === -3 && dz >= -1 && dz <= 2)) {
                if (safeSet(world, { x: cx + dx, y: cy + 3, z: cz + dz }, 'mineclaude:planks', force))
                    blocksPlaced++;
            }
            if (!isEdge)
                continue;
            // Front doorway on south face (dz === 3, dx === 0)
            if (dz === 3 && dx === 0)
                continue;
            // Broken dark windows on ground & upper floor
            const isWin = !isCorner && ((dz === 3 && Math.abs(dx) === 2) || (Math.abs(dx) === 4 && (dz === -1 || dz === 1)) || (dz === -4 && Math.abs(dx) === 2));
            for (let h = 0; h <= 5; h++) {
                if (isWin && (h === 1 || h === 4))
                    continue;
                const blk = isCorner ? 'mineclaude:wood' : (h === 0 ? 'mineclaude:cobblestone' : (h === 5 ? 'mineclaude:wood' : 'mineclaude:planks'));
                if (safeSet(world, { x: cx + dx, y: cy + h, z: cz + dz }, blk, force))
                    blocksPlaced++;
            }
        }
    }
    // Solid pitched gable roof (h = 6..8) with full front/back gable-end triangles + dark attic window slit (ZERO floating blocks!)
    for (let dx = -4; dx <= 4; dx++) {
        const roofH = 6 + Math.max(0, 2 - Math.floor(Math.abs(dx) / 2));
        for (let dz = -4; dz <= 3; dz++) {
            if (safeSet(world, { x: cx + dx, y: cy + roofH, z: cz + dz }, Math.abs(dx) === 4 ? 'mineclaude:wood' : 'mineclaude:planks', force)) {
                blocksPlaced++;
            }
        }
        // Fill front & back gable triangles cleanly from eaves (h=6) up to ridge (roofH-1), leaving dark attic eye-slit at dx=0, h=6!
        for (let h = 6; h < roofH; h++) {
            if (dx === 0 && h === 6)
                continue; // haunting dark attic window peeking out over the road!
            if (safeSet(world, { x: cx + dx, y: cy + h, z: cz - 4 }, 'mineclaude:planks', force))
                blocksPlaced++;
            if (safeSet(world, { x: cx + dx, y: cy + h, z: cz + 3 }, 'mineclaude:planks', force))
                blocksPlaced++;
        }
    }
    // Front doorway + interior partition wall + walkable wooden staircase to 2nd floor attic!
    if (safeSet(world, { x: cx, y: cy, z: cz + 3 }, 'mineclaude:door', force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy + 1, z: cz + 3 }, 'mineclaude:door', force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy + 2, z: cz + 3 }, 'mineclaude:wood', force))
        blocksPlaced++;
    for (let s = 0; s < 3; s++) {
        if (safeSet(world, { x: cx - 3, y: cy + s, z: cz + 1 - s }, 'mineclaude:planks', force))
            blocksPlaced++;
    }
    // Interior room divider with open archway
    for (let dx = 1; dx <= 3; dx++) {
        for (let h = 0; h < 3; h++) {
            if (dx === 1 && h < 2)
                continue;
            if (safeSet(world, { x: cx + dx, y: cy + h, z: cz }, 'mineclaude:planks', force))
                blocksPlaced++;
        }
    }
    // Horror interior props: Bones, Ritual Ash, Snuffed Torches, Flickering Porch Lamp, Attic Bone Totem & Tape!
    if (safeSet(world, { x: cx + 2, y: cy, z: cz - 2 }, BLOCK.bonePile, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy, z: cz + 1 }, BLOCK.ritualAsh, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx - 2, y: cy, z: cz + 4 }, BLOCK.snuffedTorch, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx + 2, y: cy, z: cz + 4 }, BLOCK.snuffedTorch, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx - 5, y: cy, z: cz + 5 }, BLOCK.flickeringLamp, force))
        blocksPlaced++;
    // Attic ritual shrine
    if (safeSet(world, { x: cx + 2, y: cy + 4, z: cz - 2 }, BLOCK.totem, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx + 1, y: cy + 4, z: cz - 2 }, BLOCK.bonePile, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx, y: cy + 4, z: cz - 1 }, BLOCK.ritualAsh, force))
        blocksPlaced++;
    if (safeSet(world, { x: cx + 2, y: cy + 4, z: cz }, BLOCK.snuffedTorch, force))
        blocksPlaced++;
    // Overgrown dead wheat tufts around the house foundation
    for (const [wx, wz] of [[-5, 0], [-5, 2], [5, -1], [5, 2], [3, -5], [-2, -5]]) {
        if (safeSet(world, { x: cx + wx, y: cy, z: cz + wz }, BLOCK.tallWheat, force))
            blocksPlaced++;
    }
    try {
        world.dropItem?.({ x: cx + 0.5, y: cy + 4.4, z: cz - 1.5 }, ITEM.tape, 1);
    }
    catch { /* */ }
    try {
        world.spawnMob?.({ x: cx, y: cy + 10, z: cz }, MOB.vulture);
    }
    catch { /* */ }
    try {
        world.spawnParticles?.(PARTICLE.coldSmoke, { x: cx + 0.5, y: cy + 1.2, z: cz + 1.5 }, { count: 16 });
    }
    catch { /* */ }
    return { kind: 'abandoned_house', origin, blocksPlaced };
}
/** Builds a Fenced Cursed Town Cemetery (Cemiterio Abandonado) with headstones, open graves, bones, totems & lamp! */
function buildCemetery(world, origin, force) {
    const { x: cx, y: cy, z: cz } = origin;
    let placed = anchorRectPad(world, cx, cy, cz, -6, 6, -5, 5, 'mineclaude:dirt', 5, force);
    // Stone perimeter fence wall with south entrance gate
    for (let dx = -6; dx <= 6; dx++) {
        for (let dz = -5; dz <= 5; dz++) {
            const edge = Math.abs(dx) === 6 || Math.abs(dz) === 5;
            if (!edge)
                continue;
            if (dz === 5 && Math.abs(dx) <= 1)
                continue; // front iron/stone gate opening
            const isPillar = (Math.abs(dx) === 6 && Math.abs(dz) === 5) || (dz === 5 && Math.abs(dx) === 2);
            const hMax = isPillar ? 3 : 1;
            for (let h = 0; h < hMax; h++) {
                const blk = isPillar ? BLOCK.fracturedPillar : 'mineclaude:cobblestone';
                if (safeSet(world, { x: cx + dx, y: cy + h, z: cz + dz }, blk, force))
                    placed++;
            }
        }
    }
    // Rows of weathered stone headstones + open dug grave pits + bones & cold ash
    for (const gx of [-4, -1, 2, 4]) {
        for (const gz of [-3, 1]) {
            if (safeSet(world, { x: cx + gx, y: cy, z: cz + gz }, 'mineclaude:cobblestone', force))
                placed++;
            if (safeSet(world, { x: cx + gx, y: cy + 1, z: cz + gz }, (gx + gz) % 2 === 0 ? BLOCK.fracturedPillar : 'mineclaude:stone', force))
                placed++;
            // Open grave pit or ritual ash mound in front of headstone
            if (gx === -1 && gz === 1) {
                safeSet(world, { x: cx + gx, y: cy - 1, z: cz + gz + 1 }, 'mineclaude:air', force);
                if (safeSet(world, { x: cx + gx, y: cy - 2, z: cz + gz + 1 }, BLOCK.bonePile, force))
                    placed++;
            }
            else {
                if (safeSet(world, { x: cx + gx, y: cy, z: cz + gz + 1 }, ((gx * 3 + gz) & 1) === 0 ? BLOCK.ritualAsh : BLOCK.tallWheat, force))
                    placed++;
            }
        }
    }
    if (safeSet(world, { x: cx, y: cy, z: cz - 3 }, BLOCK.totem, force))
        placed++;
    if (safeSet(world, { x: cx + 3, y: cy, z: cz + 3 }, BLOCK.bonePile, force))
        placed++;
    if (safeSet(world, { x: cx - 3, y: cy, z: cz + 5 }, BLOCK.flickeringLamp, force))
        placed++;
    return placed;
}
/**
 * Pure Procedural Horror Ghost-Town Planner (~24-32 chunks, 82-94 x 78-90 blocks):
 *   Rule 1 (Archetype & Street Topology): picks 1 of 4 town layouts + procedural highway & side-lane offsets;
 *   Rule 2 (Central Town Square): anchors an Abandoned Stone Well + Cursed Ritual Plaza on opposing center corners;
 *   Rule 3 (Sacred Quarter): pairs a Ruined Stone Chapel right beside a Fenced Cursed Cemetery in a chosen quadrant;
 *   Rule 4 (AABB Non-Overlapping Residential/Commercial Zoning): shuffles & places 11-15 distinct enterable buildings
 *           (2-story farmhouses, stone-chimney cottages, boarded cabins, country storehouses, barns) along streets;
 *   Rule 5 (Outer Agricultural Belt): fills 6-8 large fenced Tall Corn & Dead Wheat plantations around town edges;
 *   Rule 6 (Streetlamps & Sky): spaces 16-22 towering 5.45-block flickering streetlamps with eerie dark gaps + vultures!
 */
export function generateProceduralTownPlan(seed) {
    let step = 1;
    const rng = () => hash01(seed * 0.173 + (++step) * 37.91);
    const pickInt = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
    const archetypes = ['crossroads', 'main_strip', 'ring_town', 'twin_avenue'];
    const archetype = archetypes[Math.floor(rng() * archetypes.length) % archetypes.length];
    // Footprint ~84-94 x 78-88 blocks => ~25 to 32 chunks!
    const halfX = pickInt(41, 46);
    const halfZ = pickInt(39, 44);
    const areaChunks = ((halfX * 2 + 1) * (halfZ * 2 + 1)) / 256;
    const northLaneZ = -pickInt(20, 22);
    const southLaneZ = pickInt(21, 23);
    const lots = [];
    const overlapsRoad = (dx, dz, hw, hd) => {
        // Keep Main N-S highway (x in -3..3), Main E-W street (z in -3..3), and side lanes clear!
        if (dx - hw <= 3 && dx + hw >= -3)
            return true;
        if (dz - hd <= 3 && dz + hd >= -3)
            return true;
        if (Math.abs(dx) <= 35 && dz - hd <= northLaneZ + 1 && dz + hd >= northLaneZ - 1)
            return true;
        if (Math.abs(dx) <= 35 && dz - hd <= southLaneZ + 1 && dz + hd >= southLaneZ - 1)
            return true;
        return false;
    };
    const fitsLot = (dx, dz, hw, hd) => {
        if (Math.abs(dx) + hw > halfX + 2 || Math.abs(dz) + hd > halfZ + 2)
            return false;
        if (overlapsRoad(dx, dz, hw, hd))
            return false;
        for (const o of lots) {
            if (Math.abs(dx - o.dx) <= hw + o.hw && Math.abs(dz - o.dz) <= hd + o.hd)
                return false;
        }
        return true;
    };
    const tryPlace = (kind, dx, dz, hw, hd) => {
        if (!fitsLot(dx, dz, hw, hd))
            return false;
        lots.push({ kind, dx, dz, hw, hd });
        return true;
    };
    // Rule 2: Central Town Square (well + ritual plaza on seed-chosen opposing corners of the main intersection!)
    const wellSide = rng() < 0.5 ? -1 : 1;
    tryPlace('well', wellSide * 6, -6, 2, 2);
    tryPlace('ritual_plaza', -wellSide * 6, -6, 2, 2);
    // Rule 3: Sacred Quarter — Ruined Chapel paired directly beside the Fenced Cursed Cemetery!
    const chapelSide = rng() < 0.5 ? -1 : 1;
    const chapelZ = -12;
    tryPlace('chapel', chapelSide * 14, chapelZ, 4, 5);
    tryPlace('cemetery', chapelSide * 27, chapelZ, 6, 5);
    // Rule 4: Inner Residential & Commercial Candidate Lots (shuffled deterministically per seed!)
    const innerCandidates = [
        // Mid-North belt (opposite side of chapel + outer wings)
        { dx: -chapelSide * 14, dz: -12, big: true },
        { dx: -chapelSide * 26, dz: -12 },
        { dx: -chapelSide * 37, dz: -12, edge: true },
        // Far-North residential row (north of northLaneZ)
        { dx: 13, dz: northLaneZ - 9, big: true },
        { dx: 26, dz: northLaneZ - 8 },
        { dx: -12, dz: northLaneZ - 9, big: true },
        { dx: -25, dz: northLaneZ - 8 },
        // Mid-South commercial & residential row (between Main Street and southLaneZ)
        { dx: 12, dz: 11, big: true },
        { dx: 25, dz: 11 },
        { dx: 37, dz: 12, edge: true },
        { dx: -12, dz: 11, big: true },
        { dx: -25, dz: 11 },
        { dx: -37, dz: 12, edge: true },
    ];
    // Fisher-Yates deterministic shuffle of building kinds so EVERY village has a fresh skyline!
    const bigPool = ['house', 'house', 'house', 'cottage_2', 'cottage_0'];
    const midPool = ['cottage_0', 'cottage_1', 'cottage_2', 'cottage_0', 'cottage_1', 'cottage_2', 'cottage_0'];
    const shuffle = (arr) => {
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(rng() * (i + 1));
            const tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
        }
        return arr;
    };
    shuffle(bigPool);
    shuffle(midPool);
    let bigIdx = 0, midIdx = 0;
    for (const c of innerCandidates) {
        // Slight organic jitter (+-1 block) so rows feel authentically rural, not sterile grids
        const jx = c.dx + (rng() < 0.35 ? (rng() < 0.5 ? -1 : 1) : 0);
        if (c.edge) {
            const kind = rng() < 0.65 ? 'barn' : 'cottage_1';
            if (kind === 'barn') {
                if (!tryPlace('barn', c.dx, c.dz, 5, 5))
                    tryPlace('cottage_1', c.dx, c.dz, 4, 4);
            }
            else {
                tryPlace('cottage_1', c.dx, c.dz, 4, 4);
            }
            continue;
        }
        if (c.big) {
            const kind = bigPool[bigIdx++ % bigPool.length];
            const hw = kind === 'house' ? 5 : 4;
            const hd = kind === 'house' ? 5 : 4;
            if (!tryPlace(kind, jx, c.dz, hw, hd))
                tryPlace('cottage_0', c.dx, c.dz, 4, 4);
        }
        else {
            const kind = midPool[midIdx++ % midPool.length];
            tryPlace(kind, jx, c.dz, 4, 4);
        }
    }
    // Rule 5: Outer Agricultural Belt — 7-8 huge surrounding Tall Corn & Tall Dead Wheat plantations!
    const farmZSouth = southLaneZ + 10;
    const farmZNorth = northLaneZ - 9;
    const farmSlots = [
        { dx: -14, dz: farmZSouth, hw: 7, hd: 7, maze: true },
        { dx: -32, dz: farmZSouth, hw: 7, hd: 6 },
        { dx: 14, dz: farmZSouth, hw: 7, hd: 6 },
        { dx: 32, dz: farmZSouth, hw: 7, hd: 6 },
        { dx: -37, dz: farmZNorth, hw: 6, hd: 5 },
        { dx: 37, dz: farmZNorth, hw: 6, hd: 5 },
        { dx: chapelSide * 39, dz: chapelZ, hw: 4, hd: 5 },
    ];
    const cropKinds = ['crop_corn', 'crop_wheat', 'crop_mixed'];
    for (let i = 0; i < farmSlots.length; i++) {
        const f = farmSlots[i];
        const kind = f.maze ? 'cornfield' : cropKinds[(i + Math.floor(rng() * 3)) % cropKinds.length];
        tryPlace(kind, f.dx, f.dz, f.hw, f.hd);
    }
    // Rule 6: Procedural Towering 5.45-block Flickering Streetlamps along avenues (~15% burned-out dead gaps for dread!)
    const lamps = [];
    for (let lz = -halfZ + 4; lz <= halfZ - 4; lz += 10) {
        if (Math.abs(lz) <= 3)
            continue;
        if (lamps.length > 2 && rng() < 0.14)
            continue; // occasional dark dead streetlamp gap
        lamps.push({ dx: -3, dz: lz });
    }
    for (let lx = -halfX + 6; lx <= halfX - 6; lx += 11) {
        if (Math.abs(lx) <= 4)
            continue;
        if (rng() < 0.14)
            continue;
        lamps.push({ dx: lx, dz: -3 });
    }
    for (const lx of [-17, 17]) {
        lamps.push({ dx: lx, dz: northLaneZ - 2 });
        lamps.push({ dx: lx, dz: southLaneZ - 2 });
    }
    // Circling Omen Vultures distributed across the town's skyline
    const vultures = [
        { dx: chapelSide * 20, dz: chapelZ, height: 12 },
        { dx: -chapelSide * 18, dz: -16, height: 14 },
        { dx: -16, dz: farmZSouth - 4, height: 13 },
        { dx: 22, dz: farmZSouth - 6, height: 15 },
        { dx: 0, dz: 0, height: 14 },
    ];
    return { seed, archetype, halfX, halfZ, areaChunks, northLaneZ, southLaneZ, lamps, lots, vultures };
}
/**
 * Builds a Procedurally Planned ~25-32 CHUNK Abandoned Horror Ghost Town (Cidade Fantasma Procedural):
 *   - Uses `generateProceduralTownPlan(seed)` so every town discovered across the world has a unique archetype,
 *     building skyline, cemetery/chapel quarter, non-overlapping AABB blocks, 16-22 towering 5.45m streetlamps,
 *     and 7+ sprawling tall corn/wheat plantations!
 */
export function buildCursedCrossroads(world, origin, force = false, seed) {
    const { x: cx, y: cy, z: cz } = origin;
    const townSeed = seed ?? Math.abs((cx * 73856093) ^ (cz * 19349663) ^ 0x5f3759df);
    const plan = generateProceduralTownPlan(townSeed);
    let blocksPlaced = 0;
    // 1) Main N-S Cracked Asphalt Highway (no auto lamps here — lamps come cleanly from plan.lamps!)
    fastFill(world, cx - 4, cy, cz - plan.halfZ, cx + 4, cy + 6, cz + plan.halfZ, 'mineclaude:air', force);
    for (let dz = -plan.halfZ; dz <= plan.halfZ; dz++) {
        for (let dx = -4; dx <= 4; dx++) {
            const isCenter = dx === 0 && (((dz + 60) % 4) < 2);
            const surf = Math.abs(dx) <= 2
                ? (isCenter ? BLOCK.roadLine : BLOCK.crackedAsphalt)
                : (Math.abs(dx) === 3 ? 'mineclaude:cobblestone' : 'mineclaude:dirt');
            if (safeSet(world, { x: cx + dx, y: cy - 1, z: cz + dz }, surf, force))
                blocksPlaced++;
            for (let d = 2; d <= 4; d++) {
                const p = { x: cx + dx, y: cy - d, z: cz + dz };
                let b = null;
                try {
                    b = world.getBlock(p);
                }
                catch {
                    break;
                }
                if (AIR_LIKE.has(b) || b === 'mineclaude:water') {
                    if (safeSet(world, p, 'mineclaude:stone', force))
                        blocksPlaced++;
                }
                else {
                    break;
                }
            }
            if (Math.abs(dx) === 4 && Math.abs(dz) > 3 && ((dz * 7 + dx * 3) & 1) === 0) {
                if (safeSet(world, { x: cx + dx, y: cy, z: cz + dz }, ((dz + 60) % 3 === 0) ? BLOCK.tallCorn : BLOCK.tallWheat, force)) {
                    blocksPlaced++;
                }
            }
        }
    }
    // 2) East-West Road Grid (Central Main Street + North Residential Lane + South Farm Lane)
    const layEastWestStreet = (zCenter, halfSpan, halfW, asphalt) => {
        fastFill(world, cx - halfSpan, cy, cz + zCenter - halfW, cx + halfSpan, cy + 6, cz + zCenter + halfW, 'mineclaude:air', force);
        for (let dx = -halfSpan; dx <= halfSpan; dx++) {
            if (Math.abs(dx) <= 2)
                continue;
            for (let dz = -halfW; dz <= halfW; dz++) {
                const isCenter = dz === 0 && asphalt && (((dx + 60) % 4) < 2);
                const surf = asphalt
                    ? (Math.abs(dz) <= 1 ? (isCenter ? BLOCK.roadLine : BLOCK.crackedAsphalt) : 'mineclaude:cobblestone')
                    : (dz === 0 ? 'mineclaude:cobblestone' : (((dx * 7 + dz * 11) & 3) === 0 ? BLOCK.crackedAsphalt : 'mineclaude:dirt'));
                if (safeSet(world, { x: cx + dx, y: cy - 1, z: cz + zCenter + dz }, surf, force))
                    blocksPlaced++;
                for (let d = 2; d <= 4; d++) {
                    const p = { x: cx + dx, y: cy - d, z: cz + zCenter + dz };
                    let b = null;
                    try {
                        b = world.getBlock(p);
                    }
                    catch {
                        break;
                    }
                    if (AIR_LIKE.has(b) || b === 'mineclaude:water') {
                        if (safeSet(world, p, 'mineclaude:stone', force))
                            blocksPlaced++;
                    }
                    else {
                        break;
                    }
                }
            }
        }
    };
    layEastWestStreet(0, plan.halfX, 2, true);
    layEastWestStreet(plan.northLaneZ, Math.min(35, plan.halfX - 4), 1, plan.archetype === 'twin_avenue');
    layEastWestStreet(plan.southLaneZ, Math.min(35, plan.halfX - 4), 1, plan.archetype === 'ring_town');
    // 3) Build every procedurally zoned lot (buildings, well, cemetery, chapel, barns, corn & wheat plantations!)
    for (const lot of plan.lots) {
        const lx = cx + lot.dx;
        const lz = cz + lot.dz;
        const ly = (lot.kind === 'well' || lot.kind === 'ritual_plaza') ? cy : groundElevation(world, lx, lz, cy, 2);
        const pt = { x: lx, y: ly, z: lz };
        switch (lot.kind) {
            case 'well':
                blocksPlaced += buildVillageWell(world, pt, force);
                break;
            case 'ritual_plaza':
                blocksPlaced += anchorRectPad(world, lx, ly, lz, -2, 2, -2, 2, 'mineclaude:cobblestone', 5, force);
                if (safeSet(world, pt, BLOCK.totem, force))
                    blocksPlaced++;
                if (safeSet(world, { x: lx - 1, y: ly, z: lz + 1 }, BLOCK.bonePile, force))
                    blocksPlaced++;
                if (safeSet(world, { x: lx + 1, y: ly, z: lz + 1 }, BLOCK.snuffedTorch, force))
                    blocksPlaced++;
                break;
            case 'house':
                blocksPlaced += buildAbandonedHouse(world, pt, force).blocksPlaced;
                break;
            case 'cottage_0':
                blocksPlaced += buildSmallCottage(world, pt, 0, force).blocksPlaced;
                break;
            case 'cottage_1':
                blocksPlaced += buildSmallCottage(world, pt, 1, force).blocksPlaced;
                break;
            case 'cottage_2':
                blocksPlaced += buildSmallCottage(world, pt, 2, force).blocksPlaced;
                break;
            case 'chapel':
                blocksPlaced += buildRuinedChapel(world, pt, force).blocksPlaced;
                break;
            case 'cemetery':
                blocksPlaced += buildCemetery(world, pt, force);
                break;
            case 'barn':
                blocksPlaced += buildAbandonedFarm(world, pt, force).blocksPlaced;
                break;
            case 'cornfield':
                blocksPlaced += buildCornfield(world, pt, force).blocksPlaced;
                break;
            case 'crop_corn':
                blocksPlaced += buildCropPlot(world, pt, lot.hw, lot.hd, 'corn', force);
                break;
            case 'crop_wheat':
                blocksPlaced += buildCropPlot(world, pt, lot.hw, lot.hd, 'wheat', force);
                break;
            case 'crop_mixed':
                blocksPlaced += buildCropPlot(world, pt, lot.hw, lot.hd, 'mixed', force);
                break;
        }
    }
    // 4) Place towering 5.45-block flickering streetlamps along the procedurally laid streets
    for (const l of plan.lamps) {
        if (safeSet(world, { x: cx + l.dx, y: cy, z: cz + l.dz }, BLOCK.flickeringLamp, force))
            blocksPlaced++;
    }
    // 5) Circling Omen Vultures overhead
    for (const v of plan.vultures) {
        try {
            world.spawnMob?.({ x: cx + v.dx, y: cy + v.height, z: cz + v.dz }, MOB.vulture);
        }
        catch { /* */ }
    }
    return { kind: 'cursed_crossroads', origin, blocksPlaced };
}
/** Deterministic regional structure picker for automatic Overworld exploration generation! */
export function pickAutoRegionStructure(rx, rz) {
    // First adjacent region out from spawn ALWAYS spawns a full Abandoned Horror Village so players discover one fast!
    if (Math.abs(rx) + Math.abs(rz) === 1)
        return 'cursed_crossroads';
    const h = hash01(rx * 137.3 + rz * 293.7 + 19.1);
    if (h < 0.42)
        return 'cursed_crossroads';
    if (h < 0.58)
        return 'cornfield';
    if (h < 0.72)
        return 'abandoned_farm';
    if (h < 0.84)
        return 'abandoned_road';
    if (h < 0.93)
        return 'ruined_chapel';
    return 'abandoned_house';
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
    if (kind === 'cornfield')
        return buildCornfield(world, origin, force);
    if (kind === 'abandoned_road')
        return buildAbandonedRoad(world, origin, force);
    if (kind === 'abandoned_house')
        return buildAbandonedHouse(world, origin, force);
    if (kind === 'cursed_crossroads')
        return buildCursedCrossroads(world, origin, force);
    return buildListeningSite(world, origin, force);
}
