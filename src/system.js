// Generated from system.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Hollow Echo v3 Server Runtime — Slow-Burn Suspense Director, 17 Distinct Random Events,
// Binaural 3D HRTF Audio Dispatch (`sfx3d`), 3D Peripheral Hallucinations (`hallucination`),
// 5 Dynamic Uncanny 3D World Structures, Creepy Contextual Warnings, and /eco commands.
import { CommandType, PlayerSystemType } from '../mineclaude-sdk.js';
import { BLOCK, ITEM, MOB, PARTICLE, TUNING, anomaliesOn, bodycamOn, horrorOn, soundId, stalkerOn, } from './constants.ts';
import { FIELD_LOGS, countLogs, logByTrigger, nextUndiscoveredLog, unlockLog } from './logs.ts';
import { batteryFraction, behindOffset, clamp, dist3, hash01, isBehindPlayer, isLookingAt, signalStrength, stepDread, } from './math.ts';
import { ALL_EVENT_IDS, nextQuietGapSeconds, phaseFromExposure, pickBloodRainBeat, pickNextHorrorEvent, } from './director.ts';
import { buildCreepyWarning } from './warnings.ts';
import { buildStructure, findStructureSpot, pickAutoRegionStructure } from './structures.ts';
import { behindTreeSpot, findNearestTreeTrunk } from './peeker-mob.ts';
const memory = new WeakMap();
function memOf(player, nowS) {
    let m = memory.get(player);
    if (!m) {
        m = {
            dread: 0,
            batteryAcc: 0,
            nextEventAt: nowS + 95,
            blackoutUntil: -Infinity,
            bloodRainUntil: -Infinity,
            bloodRainManual: false,
            bloodRainWasActive: false,
            bloodBeatIndex: 0,
            nextBloodBeatAt: -Infinity,
            nextThunderAt: -Infinity,
            beamCutUntil: -Infinity,
            beamApparitionAt: -Infinity,
            delayedPayoffAt: -Infinity,
            delayedPayoffKind: null,
            phantomSignalUntil: -Infinity,
            phaseOverride: null,
            recentEvents: [],
            lastPos: null,
            stillSeconds: 0,
            offSent: false,
            seq: 1,
            evpProgress: 0,
            evpDetected: false,
            evpAtMs: -Infinity,
            fogDensity: 1.0,
        };
        memory.set(player, m);
    }
    return m;
}
export function findNearestBlock(world, center, targetBlock, radius, maxDy = 5) {
    const cx = Math.floor(center.x), cy = Math.floor(center.y), cz = Math.floor(center.z);
    let bestPos = null, bestDist = Infinity;
    for (let dx = -radius; dx <= radius; dx++) {
        for (let dz = -radius; dz <= radius; dz++) {
            if (dx * dx + dz * dz > radius * radius)
                continue;
            for (let dy = -maxDy; dy <= maxDy; dy++) {
                const p = { x: cx + dx, y: cy + dy, z: cz + dz };
                let b = null;
                try {
                    b = world.getBlock(p);
                }
                catch {
                    continue;
                }
                if (b !== targetBlock)
                    continue;
                const d = Math.hypot(dx, dy, dz);
                if (d < bestDist) {
                    bestDist = d;
                    bestPos = p;
                }
            }
        }
    }
    return bestPos ? { pos: bestPos, dist: bestDist } : null;
}
export function createHorrorRuntime(ctx, channels, attach) {
    const activeThreats = new Map();
    // Automatic regional exploration generator: spawns full Abandoned Villages, Highways, Cornfields & Farms naturally
    // as players explore fresh 144x144 Overworld regions (works in new & existing worlds, survival & creative!).
    const AUTO_REGION_SIZE = 220;
    const generatedRegions = new Set();
    function tryAutoGenerateRegion(world, player, m, nowS) {
        if (!world || !player || !anomaliesOn(ctx))
            return;
        if (player.room && player.room !== 'mundo')
            return;
        if (player.dimension && player.dimension !== 'mineclaude:overworld')
            return;
        if (player.pos.y < TUNING.caveY)
            return;
        // Keep immediate world spawn (0, 0) clean within 56 blocks
        if (Math.hypot(player.pos.x, player.pos.z) < 56)
            return;
        const rx = Math.floor(player.pos.x / AUTO_REGION_SIZE);
        const rz = Math.floor(player.pos.z / AUTO_REGION_SIZE);
        const key = `${rx},${rz}`;
        if (generatedRegions.has(key))
            return;
        // Project ahead of the player so the ~25-30 chunk ghost town emerges naturally out of the drifting fog!
        const kind = pickAutoRegionStructure(rx, rz);
        const frontDist = kind === 'cursed_crossroads' ? 46 : 26;
        const spot = findStructureSpot(world, player, rx * 313 + rz * 719 + Math.floor(nowS), true, frontDist);
        if (!spot)
            return;
        // Never duplicate on top of an already-saved village/road after server restart
        if (findNearestBlock(world, spot, BLOCK.crackedAsphalt, 24, 6) || findNearestBlock(world, spot, BLOCK.flickeringLamp, 24, 6)) {
            generatedRegions.add(key);
            return;
        }
        generatedRegions.add(key);
        const res = buildStructure(world, kind, spot, false);
        if (res.blocksPlaced > 20) {
            playSpatial(player, kind === 'cursed_crossroads' ? 'caw' : 'whisper', spot, { radius: 56, volume: 0.65 });
        }
    }
    const reportThreat = (id, kind, pos, nowMs) => {
        activeThreats.set(id, { kind, pos: { x: pos.x, y: pos.y, z: pos.z }, atMs: nowMs });
    };
    const reportListener = (id, pos, nowMs) => {
        reportThreat(id, 'Ouvinte Oco', pos, nowMs);
    };
    const isHoldingCamcorder = (player) => player?.heldItem?.() === ITEM.camcorder;
    const reportEvp = (player, progress, detected, nowMs) => {
        if (!player)
            return;
        const m = memOf(player, gameNowS());
        m.evpProgress = clamp(progress, 0, 1);
        m.evpDetected = !!detected;
        m.evpAtMs = nowMs;
    };
    const onPhantomHint = (player, pos) => {
        if (!player)
            return;
        playSpatial(player, 'whisper', pos, { radius: 22, volume: 0.72, rate: 0.92 });
        try {
            player.message('Voce sente um frio a sua frente... mas nao ha nada. Olhe pela Filmadora.');
        }
        catch { /* */ }
    };
    const onPhantomCaptured = (player) => {
        if (!player)
            return;
        const mask = attach.logs.get(player) ?? 0;
        const next = nextUndiscoveredLog(mask);
        if (next)
            silentUnlockLog(player, next.trigger);
        try {
            player.message('Filmadora: sinal EVP capturado na fita! A presenca se dissipou.');
        }
        catch { /* */ }
    };
    const gameNowS = () => {
        try {
            return (ctx.server?.gameTime?.() ?? 0) / 1000;
        }
        catch {
            return 0;
        }
    };
    /**
     * Dispatches a spatial 3D horror sound via our typed `sfx3d` channel so the browser plays it through
     * `ctx.audio` HRTF with automatic cave/room acoustics and wall occlusion, falling back to ServerApi/PlayerApi.
     */
    function playSpatial(player, sound, pos, opts = {}) {
        if (player && channels.sfx3d.canSend(player)) {
            try {
                const payload = {
                    sound,
                    radius: opts.radius ?? 28,
                    volume: opts.volume ?? 0.92,
                    rate: opts.rate ?? 1,
                };
                if (pos) {
                    payload.x = pos.x;
                    payload.y = pos.y;
                    payload.z = pos.z;
                }
                if (opts.duckMs)
                    payload.duckMs = opts.duckMs;
                if (opts.muffleMs)
                    payload.muffleMs = opts.muffleMs;
                channels.sfx3d.send(player, payload);
                return;
            }
            catch { /* fallback below */ }
        }
        const id = soundId(sound);
        try {
            if (pos && typeof opts.server?.playSound === 'function') {
                opts.server.playSound(id, pos, { radius: opts.radius ?? 24, volume: opts.volume ?? 0.9 });
            }
            else if (typeof player?.playSound === 'function') {
                player.playSound(id, { volume: opts.volume ?? 0.85 });
            }
        }
        catch { /* sound budget */ }
    }
    function isFlashlightLit(player) {
        if (!player || player.dead)
            return false;
        if (player.heldItem?.() !== ITEM.flashlight)
            return false;
        try {
            return !!attach.flashlightOn.get(player);
        }
        catch {
            return false;
        }
    }
    function isNightVisionOn(player) {
        if (!player || player.dead)
            return false;
        if (player.heldItem?.() !== ITEM.camcorder)
            return false;
        try {
            return !!attach.nightVisionOn.get(player);
        }
        catch {
            return false;
        }
    }
    function isNearWard(world, pos) {
        return !!findNearestBlock(world, pos, BLOCK.ward, TUNING.wardRadius, 6);
    }
    function sendJolt(player, intensity, ms, glitch, sound) {
        if (!player || !channels.jolt.canSend(player))
            return;
        try {
            const payload = {
                intensity: clamp(intensity, 0, 1.5),
                ms: Math.round(clamp(ms, 50, 4000)),
                glitch: clamp(glitch, 0, 1),
            };
            if (sound)
                payload.sound = sound;
            channels.jolt.send(player, payload);
        }
        catch { /* */ }
    }
    function sendFlash(player, text, ms = 600) {
        if (!player || !channels.flash.canSend(player))
            return;
        try {
            channels.flash.send(player, { text: text.slice(0, 32), ms: Math.round(clamp(ms, 150, 2000)) });
        }
        catch { /* */ }
    }
    function sendHallucination(player, kind, side) {
        if (!player || !channels.hallucination.canSend(player))
            return;
        try {
            channels.hallucination.send(player, { kind, side });
        }
        catch { /* */ }
    }
    function sendCameraScare(player, kind, side, ms = 1900, text) {
        if (!player || !channels.cameraScare.canSend(player))
            return;
        try {
            const payload = { kind, side: side < 0 ? -1 : 1, ms: Math.round(clamp(ms, 200, 4000)) };
            if (text)
                payload.text = text.slice(0, 40);
            channels.cameraScare.send(player, payload);
        }
        catch { /* */ }
    }
    function silentUnlockLog(player, trigger) {
        if (!player || player.bot)
            return false;
        const log = logByTrigger(trigger);
        if (!log)
            return false;
        let cur = 0;
        try {
            cur = attach.logs.get(player) ?? 0;
        }
        catch {
            return false;
        }
        const res = unlockLog(cur, log.index);
        if (!res.unlocked)
            return false;
        try {
            attach.logs.set(player, res.mask);
        }
        catch {
            return false;
        }
        return true;
    }
    function playTapeItem(player, server) {
        const cur = attach.logs.get(player) ?? 0;
        const next = nextUndiscoveredLog(cur);
        if (!next) {
            try {
                player.message('Todas as 7 fitas da Expedicao Marco Zero ja foram ouvidas (/eco fitas).');
            }
            catch { /* */ }
            return;
        }
        if (!player.take(ITEM.tape, 1))
            return;
        const res = unlockLog(cur, next.index);
        try {
            attach.logs.set(player, res.mask);
        }
        catch { /* */ }
        const found = countLogs(res.mask);
        playSpatial(player, 'beep', null, { volume: 0.8, server });
        try {
            player.message(`[Fita ${found}/${FIELD_LOGS.length} — ${next.code}] ${next.title}: "${next.body}"`);
        }
        catch { /* */ }
        if (channels.clue.canSend(player)) {
            try {
                channels.clue.send(player, { index: found, total: FIELD_LOGS.length, code: next.code, title: next.title, body: next.body });
            }
            catch { /* */ }
        }
    }
    function toggleFlashlight(player, server) {
        if (!horrorOn(ctx)) {
            try {
                player.message('O modo de terror esta desligado neste mundo.');
            }
            catch { /* */ }
            return false;
        }
        const held = player.heldItem?.();
        if (held === ITEM.flashlight) {
            const on = !attach.flashlightOn.get(player);
            attach.flashlightOn.set(player, on);
            playSpatial(player, 'click', null, { volume: 0.85, rate: on ? 1.04 : 0.92, server });
            return true;
        }
        if (held === ITEM.camcorder) {
            const on = !attach.nightVisionOn.get(player);
            attach.nightVisionOn.set(player, on);
            playSpatial(player, 'click', null, { volume: 0.85, rate: on ? 1.2 : 0.85, server });
            return true;
        }
        return false;
    }
    function snuffTorchNear(world, player, center, allowInFront = false, server) {
        if (!world || !player)
            return false;
        if (isNearWard(world, center))
            return false;
        const cx = Math.floor(center.x), cy = Math.floor(center.y), cz = Math.floor(center.z);
        const eye = player.eye ?? { x: player.pos.x, y: player.pos.y + 1.62, z: player.pos.z };
        const look = player.look ?? { x: 0, y: 0, z: -1 };
        for (let dx = -TUNING.snuffRadius; dx <= TUNING.snuffRadius; dx++) {
            for (let dz = -TUNING.snuffRadius; dz <= TUNING.snuffRadius; dz++) {
                if (dx * dx + dz * dz > TUNING.snuffRadius * TUNING.snuffRadius)
                    continue;
                for (let dy = -3; dy <= 3; dy++) {
                    const p = { x: cx + dx, y: cy + dy, z: cz + dz };
                    let b = null;
                    try {
                        b = world.getBlock(p);
                    }
                    catch {
                        continue;
                    }
                    if (b !== 'mineclaude:torch')
                        continue;
                    if (!allowInFront && !isBehindPlayer(eye, look, p))
                        continue;
                    try {
                        if (world.editProtection?.(p))
                            continue;
                    }
                    catch { /* */ }
                    try {
                        world.setBlock(p, BLOCK.snuffedTorch);
                    }
                    catch {
                        return false;
                    }
                    try {
                        world.spawnParticles?.(PARTICLE.coldSmoke, { x: p.x + 0.5, y: p.y + 0.65, z: p.z + 0.5 }, { count: 10 });
                    }
                    catch { /* */ }
                    playSpatial(player, 'snuff', p, { radius: 22, volume: 0.95, duckMs: 650, server });
                    sendJolt(player, 0.22, 280, 0.2);
                    return true;
                }
            }
        }
        return false;
    }
    /** Silently opens a nearby closed door with a chilling stick-slip rusty wooden door creak! */
    function toggleDoorNear(world, player, server) {
        const found = findNearestBlock(world, player.pos, 'mineclaude:door', 14, 4);
        if (!found)
            return false;
        const p = found.pos;
        try {
            if (world.editProtection?.(p))
                return false;
        }
        catch { /* */ }
        try {
            world.setBlock(p, 'mineclaude:door_open');
            const above = { x: p.x, y: p.y + 1, z: p.z };
            if (world.getBlock(above) === 'mineclaude:door')
                world.setBlock(above, 'mineclaude:door_open');
            const below = { x: p.x, y: p.y - 1, z: p.z };
            if (world.getBlock(below) === 'mineclaude:door')
                world.setBlock(below, 'mineclaude:door_open');
        }
        catch {
            return false;
        }
        playSpatial(player, 'door_creak', p, { radius: 24, volume: 0.95, duckMs: 900, server });
        return true;
    }
    function spawnCreatureAhead(world, player, mobName, distBlocks, angleOffsetRad = 0, label = 'Ouvinte Oco') {
        const look = player.look ?? { x: 0, y: 0, z: -1 };
        const hLen = Math.hypot(look.x, look.z) || 1;
        const fx = look.x / hLen, fz = look.z / hLen;
        const ca = Math.cos(angleOffsetRad), sa = Math.sin(angleOffsetRad);
        const dx = fx * ca - fz * sa, dz = fx * sa + fz * ca;
        const x = player.pos.x + dx * distBlocks;
        const z = player.pos.z + dz * distBlocks;
        let y = player.pos.y;
        try {
            const top = world.topBlock?.({ x: Math.floor(x), z: Math.floor(z) });
            if (Number.isFinite(top) && Math.abs(top - player.pos.y) < 12)
                y = top + 1;
        }
        catch { /* */ }
        const mob = world.spawnMob?.({ x, y, z }, mobName);
        if (mob)
            reportThreat(mob.id, label, mob.pos ?? { x, y, z }, gameNowS() * 1000);
        return mob;
    }
    function spawnApparition(world, player, distBlocks, angleOffsetRad, forceHunt = false) {
        const mob = spawnCreatureAhead(world, player, MOB.listener, distBlocks, angleOffsetRad, 'Ouvinte Oco');
        if (mob?.data) {
            mob.data.apparition = !forceHunt;
            mob.data.forceHunt = forceHunt;
        }
        return mob;
    }
    function deliverWarning(player, recentEvent = null) {
        const nowS = gameNowS();
        const m = memOf(player, nowS);
        const w = buildCreepyWarning({
            pos: player.pos,
            look: player.look ?? { x: 0, y: 0, z: -1 },
            inCave: player.pos.y < TUNING.caveY,
            stillSeconds: m.stillSeconds,
            flashlightOn: isFlashlightLit(player),
            recentEvent,
            seed: ++m.seq * 41 + Math.floor(nowS),
        });
        if (w.chat) {
            try {
                player.message(w.chat);
            }
            catch { /* */ }
        }
        if (w.flash)
            sendFlash(player, w.flash, w.flashMs);
        return w;
    }
    /** Executes any of the 17 distinct horror events, 3D hallucinations, and 3D structures! */
    function runHorrorEvent(eventId, world, player, force = false, server) {
        const nowS = gameNowS();
        const m = memOf(player, nowS);
        m.recentEvents.push(eventId);
        if (m.recentEvents.length > 5)
            m.recentEvents.shift();
        switch (eventId) {
            case 'vulto': {
                const mob = spawnApparition(world, player, 22, (hash01(++m.seq) - 0.5) * 0.45, false);
                if (mob) {
                    m.dread = clamp(m.dread + 0.36, 0, 1);
                    playSpatial(player, 'chime', mob.pos ?? player.pos, { radius: 34, volume: 0.85, duckMs: 800, server });
                    return 'Um vulto surgiu no limite da neblina.';
                }
                return 'Nao foi possivel manifestar o vulto aqui.';
            }
            case 'olhos': {
                const side = hash01(++m.seq * 19) > 0.5 ? 1 : -1;
                sendHallucination(player, 'eyes', side);
                const at = behindOffset(player.pos, player.look ?? { x: 0, y: 0, z: -1 }, -12, side * 6);
                playSpatial(player, 'whisper', at, { radius: 28, volume: 0.72, duckMs: 900, server });
                m.dread = clamp(m.dread + 0.35, 0, 1);
                return 'Fendas brilhantes estao te observando no escuro (olhe direto para ver sumir!).';
            }
            case 'sombra': {
                const side = hash01(++m.seq * 23) > 0.5 ? 1 : -1;
                sendHallucination(player, 'shadow', side);
                const at = behindOffset(player.pos, player.look ?? { x: 0, y: 0, z: -1 }, -9, side * 5);
                playSpatial(player, 'scrape', at, { radius: 24, volume: 0.82, rate: 1.15, duckMs: 600, server });
                sendJolt(player, 0.24, 280, 0.22);
                m.dread = clamp(m.dread + 0.34, 0, 1);
                return 'Uma sombra passou correndo no canto da sua visao.';
            }
            case 'espiada': {
                const side = hash01(++m.seq * 13) > 0.5 ? 0.62 : -0.62;
                const mob = spawnApparition(world, player, 16, side, false);
                if (mob) {
                    m.dread = clamp(m.dread + 0.42, 0, 1);
                    playSpatial(player, 'whisper', mob.pos ?? player.pos, { radius: 26, volume: 0.85, duckMs: 700, server });
                    return 'Algo esta te espiando pela lateral.';
                }
                return 'Sem espaco livre para a espiada.';
            }
            case 'porta': {
                if (toggleDoorNear(world, player, server)) {
                    m.dread = clamp(m.dread + 0.28, 0, 1);
                    deliverWarning(player, 'porta');
                    return 'Uma porta por perto rangeu e abriu sozinha.';
                }
                if (snuffTorchNear(world, player, player.pos, force, server)) {
                    m.dread = clamp(m.dread + 0.26, 0, 1);
                    deliverWarning(player, 'tocha');
                    return 'Uma tocha por perto apagou com cinza gelada.';
                }
                return 'Nenhuma porta ou tocha encontrada por perto.';
            }
            case 'batidas': {
                const look = player.look ?? { x: 0, y: 0, z: -1 };
                const roll = hash01(++m.seq * 29);
                const kind = roll < 0.42 ? 'knock' : roll < 0.75 ? 'scrape' : 'step';
                const at = behindOffset(player.pos, look, 4.2, (hash01(m.seq * 71) - 0.5) * 4.5);
                playSpatial(player, kind, at, { radius: 26, volume: 0.96, duckMs: 700, server });
                sendJolt(player, 0.25, 300, 0.18);
                m.dread = clamp(m.dread + 0.24, 0, 1);
                silentUnlockLog(player, 'phantom_echo');
                return kind === 'knock' ? 'Tres batidas lentas ecoaram atras de voce.'
                    : kind === 'scrape' ? 'Garras arranharam a pedra atras de voce.'
                        : 'Passos rapidos atras de voce pararam de repente.';
            }
            case 'falha': {
                m.beamCutUntil = nowS + 1.85;
                m.dread = clamp(m.dread + 0.46, 0, 1);
                playSpatial(player, 'static_burst', null, { volume: 0.92, duckMs: 1600, server });
                sendJolt(player, 0.38, 480, 0.65);
                deliverWarning(player, 'falha');
                if (force || hash01(++m.seq * 67) < 0.45) {
                    m.beamApparitionAt = nowS + 1.4;
                }
                return 'Interferencia eletrica na lanterna.';
            }
            case 'calafrio': {
                const at = behindOffset(player.pos, player.look ?? { x: 0, y: 0, z: -1 }, 1.6, 0.45);
                playSpatial(player, 'whisper', at, { radius: 18, volume: 0.98, duckMs: 1100, server });
                sendJolt(player, 0.42, 520, 0.35);
                sendFlash(player, hash01(++m.seq * 19) > 0.5 ? 'NAO VIRE' : 'NAO RESPIRE', 650);
                m.dread = clamp(m.dread + 0.42, 0, 1);
                return 'Um sussurro gelado passou rente ao seu ouvido.';
            }
            case 'sinal': {
                m.phantomSignalUntil = nowS + 5.5;
                m.dread = clamp(m.dread + 0.3, 0, 1);
                playSpatial(player, 'beep', null, { volume: 0.9, rate: 1.18, server });
                sendFlash(player, 'SINAL ATRAS', 650);
                return 'Interferencia fantasma disparada no Gravador.';
            }
            case 'aviso': {
                const w = deliverWarning(player, null);
                m.dread = clamp(m.dread + 0.16, 0, 1);
                return `Aviso estranho enviado (${w.chat ?? w.flash ?? 'silencio'}).`;
            }
            case 'cairn':
            case 'escavacao':
            case 'monolito':
            case 'acampamento':
            case 'porta_nada':
            case 'fazenda':
            case 'altar':
            case 'capela':
            case 'milharal':
            case 'estrada':
            case 'casa':
            case 'vila': {
                const kind = eventId === 'cairn' ? 'trail_cairn'
                    : eventId === 'escavacao' ? 'wrong_tunnel'
                        : eventId === 'acampamento' ? 'abandoned_camp'
                            : eventId === 'porta_nada' ? 'standalone_door'
                                : eventId === 'fazenda' ? 'abandoned_farm'
                                    : eventId === 'altar' ? 'bone_altar'
                                        : eventId === 'capela' ? 'ruined_chapel'
                                            : eventId === 'milharal' ? 'cornfield'
                                                : eventId === 'estrada' ? 'abandoned_road'
                                                    : eventId === 'casa' ? 'abandoned_house'
                                                        : eventId === 'vila' ? 'cursed_crossroads' : 'listening_site';
                const frontDist = kind === 'cursed_crossroads' ? 44 : kind === 'abandoned_road' ? 18 : 12;
                const spot = findStructureSpot(world, player, ++m.seq * 43 + Math.floor(nowS), force, frontDist);
                if (!spot)
                    return 'Sem terreno adequado para manifestar a estrutura.';
                const res = buildStructure(world, kind, spot, force);
                const sfx = kind === 'wrong_tunnel' ? 'cave_boom'
                    : (kind === 'abandoned_farm' || kind === 'bone_altar' || kind === 'ruined_chapel' || kind === 'cornfield' || kind === 'cursed_crossroads') ? 'caw'
                        : kind === 'abandoned_house' ? 'door_creak'
                            : kind === 'abandoned_road' ? 'static_burst'
                                : kind === 'trail_cairn' ? 'scrape'
                                    : kind === 'listening_site' ? 'chime' : 'whisper';
                playSpatial(player, sfx, spot, { radius: 44, volume: 0.94, duckMs: 900, server });
                m.dread = clamp(m.dread + 0.34, 0, 1);
                const labels = {
                    listening_site: 'Sitio de Escuta 3D',
                    abandoned_camp: 'Acampamento Abandonado',
                    standalone_door: 'Porta no Nada',
                    trail_cairn: 'Pilha de Pedras 3D',
                    wrong_tunnel: 'Tunel Errado',
                    abandoned_farm: 'Fazenda Amaldicoada (celeiro + espantalho animado + milharal + ossos + urubus)',
                    bone_altar: 'Altar de Ossos (totens animados + pilha de ossos + urubus)',
                    ruined_chapel: 'Capela Abandonada (ruina + altar de ossos + totem + urubu)',
                    cornfield: 'Milharal Amaldicoado (labirinto 15x15 de milho alto + trigo + espantalho animado + urubus)',
                    abandoned_road: 'Estrada Abandonada (asfalto rachado 39m + postes altos 5,4m piscando + trigo seco)',
                    abandoned_house: 'Casa Abandonada de 2 andares (varanda + poste alto piscando + sotao + ossos + totem)',
                    cursed_crossroads: 'Vila Abandonada Procedural (~26-32 chunks: avenidas + cemiterio + capela + 14 predios + 7 plantacoes + ~18 postes 5,4m + urubus!)',
                };
                return `${labels[kind]} manifestado em ${spot.x}, ${spot.y}, ${spot.z} (${res.blocksPlaced} blocos).`;
            }
            case 'urubus': {
                let spawned = 0;
                for (let i = 0; i < 3; i++) {
                    const ang = (i / 3) * Math.PI * 2;
                    const pos = { x: player.pos.x + Math.cos(ang) * 7, y: player.pos.y + 8 + i * 1.5, z: player.pos.z + Math.sin(ang) * 7 };
                    try {
                        if (world.spawnMob?.(pos, MOB.vulture))
                            spawned++;
                    }
                    catch { /* */ }
                }
                playSpatial(player, 'caw', { x: player.pos.x, y: player.pos.y + 8, z: player.pos.z }, { radius: 40, volume: 0.92, server });
                return spawned > 0
                    ? `Urubus do Pressagio (${spawned}) comecaram a circular sobre voce!`
                    : 'Nao foi possivel invocar urubus aqui.';
            }
            case 'espreitador': {
                const trunk = findNearestTreeTrunk(world, player.pos, 6, 18, null);
                let mob = null;
                if (trunk) {
                    const hide = behindTreeSpot(trunk, player.pos, 1.15);
                    try {
                        mob = world.spawnMob?.(hide, MOB.peeker);
                    }
                    catch { /* */ }
                }
                if (!mob) {
                    mob = spawnCreatureAhead(world, player, MOB.peeker, 13, (hash01(++m.seq) - 0.5) * 0.5, 'Espreitador das Arvores');
                }
                if (mob) {
                    try {
                        mob.setHealthBar?.(false);
                    }
                    catch { /* */ }
                    playSpatial(player, 'knock', mob.pos ?? player.pos, { radius: 22, volume: 0.55, server });
                    return trunk
                        ? 'Um Espreitador das Arvores se escondeu atras de uma arvore proxima (tente olhar para ele!).'
                        : 'Um Espreitador das Arvores surgiu na neblina procurando uma arvore para se esconder.';
                }
                return 'Nao foi possivel invocar o Espreitador aqui.';
            }
            case 'breu': {
                m.blackoutUntil = nowS + 75;
                m.dread = clamp(m.dread + 0.58, 0, 1);
                // Silent Hill audio contrast: 2.2s acoustic vacuum -> echoing rusted siren!
                playSpatial(player, 'siren', behindOffset(player.pos, player.look ?? { x: 0, y: 0, z: -1 }, 32, 0), {
                    radius: 72, volume: 0.92, rate: 0.92, duckMs: 2200, server,
                });
                sendJolt(player, 0.55, 720, 0.52);
                deliverWarning(player, 'breu');
                return 'Noite de Breu iniciada (sirene enferrujada + 75s de eclipse, neblina pesada e drone subgrave).';
            }
            case 'sangue': {
                m.bloodRainUntil = nowS + 85;
                m.bloodRainManual = !!force;
                m.bloodRainWasActive = true;
                m.bloodBeatIndex = 0;
                m.nextBloodBeatAt = nowS + 6;
                m.nextThunderAt = nowS + 15;
                m.dread = clamp(m.dread + 0.52, 0, 1);
                playSpatial(player, 'siren', behindOffset(player.pos, player.look ?? { x: 0, y: 0, z: -1 }, 36, 0), {
                    radius: 80, volume: 0.94, rate: 0.86, duckMs: 2200, server,
                });
                playSpatial(player, 'cave_boom', player.pos, { radius: 52, volume: 0.92, rate: 0.85, server });
                sendJolt(player, 0.48, 620, 0.45);
                sendFlash(player, 'NAO E AGUA', 700);
                try {
                    player.message('Uma sirene distante ecoou... o ceu escureceu e comecou a chover sangue.');
                }
                catch { /* */ }
                return 'Chuva de Sangue iniciada (sirene + 85s de tempestade carmesim com raios, aparicoes, mao na lente e eventos de terror!).';
            }
            case 'sirene': {
                const sPos = behindOffset(player.pos, player.look ?? { x: 0, y: 0, z: -1 }, 38, (hash01(++m.seq) - 0.5) * 16);
                playSpatial(player, 'siren', sPos, { radius: 96, volume: 0.96, rate: 0.90 + hash01(++m.seq) * 0.14, duckMs: 2400, server });
                m.dread = clamp(m.dread + 0.36, 0, 1);
                return 'Sirene enferrujada distante ecoou pela neblina apos silencio total.';
            }
            case 'fundo': {
                // 100% SILENT Hereditary/Conjuring background lurker: ZERO sound, ZERO chat, ZERO flash!
                const mob = spawnApparition(world, player, 22, (hash01(++m.seq) - 0.5) * 0.55, false);
                return mob
                    ? 'Vulto silencioso de fundo posicionado a 22 blocos na neblina (zero som, zero aviso).'
                    : 'Nao foi possivel posicionar vulto de fundo aqui.';
            }
            case 'falso_susto': {
                // Hitchcock false scare behind you -> 4.5s quiet relief -> real delayed payoff!
                const behind = behindOffset(player.pos, player.look ?? { x: 0, y: 0, z: -1 }, 3.8, (hash01(++m.seq) < 0.5 ? -1 : 1) * 1.4);
                playSpatial(player, 'knock', behind, { radius: 22, volume: 0.95, duckMs: 700, server });
                m.delayedPayoffAt = nowS + 4.5;
                const r = hash01(++m.seq * 37);
                m.delayedPayoffKind = r < 0.48 ? 'hand' : r < 0.78 ? 'phantom' : 'apparition';
                return 'Falso alarme atras de voce! (Quando baixar a guarda em 4.5s, o susto real acontece...)';
            }
            case 'gaslight': {
                // Silent Skinamarink / P.T. behind-your-back world change (zero chat, zero scream!)
                const eye = player.eye ?? { x: player.pos.x, y: player.pos.y + 1.62, z: player.pos.z };
                const look = player.look ?? { x: 0, y: 0, z: -1 };
                const door = findNearestBlock(world, player.pos, 'mineclaude:door', 14, 4);
                if (door && (force || isBehindPlayer(eye, look, door.pos))) {
                    try {
                        const st = world.getBlockState?.(door.pos) ?? {};
                        world.setBlockState?.(door.pos, { ...st, open: !st.open });
                        return 'Gaslighting silencioso: uma porta atras de voce mudou de estado sem fazer barulho.';
                    }
                    catch { /* */ }
                }
                const torch = findNearestBlock(world, player.pos, 'mineclaude:torch', 12, 4);
                if (torch && (force || isBehindPlayer(eye, look, torch.pos))) {
                    try {
                        world.setBlock(torch.pos, BLOCK.snuffedTorch);
                        return 'Gaslighting silencioso: uma tocha atras de voce virou cinza fria sem barulho.';
                    }
                    catch { /* */ }
                }
                const bPos = behindOffset(player.pos, look, 3.5, 0);
                const ax = Math.floor(bPos.x), ay = Math.floor(player.pos.y), az = Math.floor(bPos.z);
                try {
                    if (world.getBlock({ x: ax, y: ay, z: az }) === 'mineclaude:air' && world.getBlock({ x: ax, y: ay - 1, z: az }) !== 'mineclaude:air') {
                        world.setBlock({ x: ax, y: ay, z: az }, BLOCK.ritualAsh);
                    }
                }
                catch { /* */ }
                return 'Gaslighting silencioso: cinza fria surgiu no chao exatamente atras de voce.';
            }
            case 'mao': {
                const side = hash01(++m.seq * 13) < 0.5 ? -1 : 1;
                playSpatial(player, 'slap', player.pos, { radius: 18, volume: 0.98, duckMs: 550, server });
                sendJolt(player, 0.78, 560, 0.72);
                sendCameraScare(player, 'hand_slap', side, 1950);
                m.dread = clamp(m.dread + 0.42, 0, 1);
                return 'Uma mao palida 3D bateu e arranhou o vidro da sua camera/tela (marca de mao ficou no LCD!).';
            }
            case 'vhs': {
                const lines = ['NAO OLHE PARA CIMA', 'ELE ESTA NA CASA', 'NAO ABRA A PORTA', 'VOCE NAO ESTA SOZINHO', 'FITA CORROMPIDA'];
                const line = lines[Math.floor(hash01(++m.seq * 29) * lines.length) % lines.length];
                playSpatial(player, 'static_burst', player.pos, { radius: 20, volume: 0.85, rate: 0.85, duckMs: 400, server });
                sendJolt(player, 0.35, 450, 0.85);
                sendCameraScare(player, 'vhs_bleed', 1, 620, line);
                return `Frame de fita VHS sobrescrita disparado no LCD ("${line}").`;
            }
            case 'outro': {
                const mob = spawnCreatureAhead(world, player, MOB.doppelganger, 17, (hash01(++m.seq) - 0.5) * 0.45, 'O Outro');
                return mob
                    ? 'O Outro (Doppelganger) surgiu parado em silencio na neblina a 17 blocos!'
                    : 'Nao foi possivel invocar O Outro aqui.';
            }
            case 'rastejador': {
                const mob = spawnCreatureAhead(world, player, MOB.crawler, 11, (hash01(++m.seq) - 0.5) * 0.8, 'Rastejador de Costelas');
                if (mob) {
                    m.dread = clamp(m.dread + 0.52, 0, 1);
                    playSpatial(player, 'scrape', mob.pos ?? player.pos, { radius: 26, volume: 0.96, duckMs: 700, server });
                    sendJolt(player, 0.45, 420, 0.35);
                    return 'Um Rastejador de Costelas apareceu no escuro!';
                }
                return 'Nao foi possivel invocar o Rastejador aqui.';
            }
            case 'espectro': {
                const mob = spawnCreatureAhead(world, player, MOB.wraith, 15, (hash01(++m.seq) - 0.5) * 0.6, 'Espectro da Lente');
                if (mob) {
                    m.dread = clamp(m.dread + 0.60, 0, 1);
                    playSpatial(player, 'static_burst', mob.pos ?? player.pos, { radius: 30, volume: 0.96, duckMs: 1000, server });
                    sendJolt(player, 0.55, 550, 0.78);
                    sendFlash(player, 'SEM SINAL', 650);
                    return 'Um Espectro da Lente flutuou para fora da neblina!';
                }
                return 'Nao foi possivel invocar o Espectro aqui.';
            }
            case 'fantasma': {
                const mob = spawnCreatureAhead(world, player, MOB.phantom, 8, (hash01(++m.seq) - 0.5) * 0.4, 'Fantasma da Camera');
                if (mob) {
                    m.dread = clamp(m.dread + 0.48, 0, 1);
                    playSpatial(player, 'whisper', mob.pos ?? player.pos, { radius: 24, volume: 0.85, duckMs: 800, server });
                    if (!isHoldingCamcorder(player)) {
                        try {
                            player.message('Algo parou bem na sua frente... mas seus olhos nao veem nada. Levante a Filmadora.');
                        }
                        catch { /* */ }
                    }
                    return 'Um Fantasma da Camera invisivel surgiu a 8 blocos a frente (so aparece na tela da Filmadora!).';
                }
                return 'Nao foi possivel invocar o Fantasma da Camera aqui.';
            }
            case 'cacada': {
                const mob = spawnApparition(world, player, 16, 0, true);
                if (mob) {
                    m.dread = 0.95;
                    playSpatial(player, 'shriek', mob.pos ?? player.pos, { radius: 40, volume: 1.0, duckMs: 1200, muffleMs: 2200, server });
                    sendJolt(player, 0.98, 950, 0.92);
                    sendFlash(player, 'CORRA', 750);
                    return 'A Cacada comecou — o Ouvinte Oco esta atras de voce!';
                }
                return 'Nao foi possivel iniciar a cacada aqui.';
            }
        }
    }
    function runBloodRainBeat(beat, world, player) {
        const nowS = gameNowS();
        const m = memOf(player, nowS);
        const look = player.look ?? { x: 0, y: 0, z: -1 };
        const side = hash01(++m.seq * 19) < 0.5 ? -1 : 1;
        switch (beat) {
            case 'snuff_sabotage': {
                const snuffed = snuffTorchNear(world, player.pos);
                const sPos = behindOffset(player.pos, look, 5, side * 3);
                playSpatial(player, snuffed ? 'snuff' : 'door_creak', sPos, { radius: 24, volume: 0.9, duckMs: 550 });
                try {
                    player.message(snuffed
                        ? 'A chuva apagou uma tocha perto de voce...'
                        : 'Voce ouve algo ranger no meio da chuva de sangue.');
                }
                catch { /* */ }
                break;
            }
            case 'lightning_silhouette': {
                // Synced crimson lightning flash reveals a silent apparition standing in the red rain + peripheral eyes/shadow!
                playSpatial(player, 'cave_boom', player.pos, { radius: 56, volume: 0.96, rate: 0.86, duckMs: 500 });
                sendJolt(player, 0.52, 520, 0.50);
                sendHallucination(player, hash01(++m.seq) < 0.55 ? 'eyes' : 'shadow', side);
                if (stalkerOn(ctx)) {
                    spawnApparition(world, player, 15, (hash01(++m.seq) - 0.5) * 0.5, false);
                }
                sendFlash(player, 'NO CLARAO', 520);
                m.dread = clamp(m.dread + 0.25, 0, 1);
                break;
            }
            case 'rain_footsteps': {
                const p1 = behindOffset(player.pos, look, 4.2, side * 1.4);
                const p2 = behindOffset(player.pos, look, 2.2, -side * 0.8);
                playSpatial(player, 'step', p1, { radius: 20, volume: 0.94, rate: 0.88, duckMs: 450 });
                playSpatial(player, 'whisper', p2, { radius: 18, volume: 0.86, rate: 0.92 });
                sendJolt(player, 0.28, 320, 0.28);
                sendFlash(player, 'ALGUEM NA CHUVA', 600);
                break;
            }
            case 'ritual_omen': {
                const spot = findStructureSpot(world, player, ++m.seq * 59 + Math.floor(nowS), true);
                if (spot) {
                    buildStructure(world, 'trail_cairn', spot, true);
                    playSpatial(player, 'scrape', spot, { radius: 28, volume: 0.88 });
                }
                else {
                    playSpatial(player, 'knock', behindOffset(player.pos, look, 6, side * 3), { radius: 24, volume: 0.9 });
                }
                try {
                    player.message('Algo deixou marcas na lama atras de voce.');
                }
                catch { /* */ }
                break;
            }
            case 'rain_phantom': {
                if (stalkerOn(ctx)) {
                    const spawnWraith = m.dread > 0.72 && hash01(++m.seq * 13) < 0.35;
                    if (spawnWraith) {
                        const mob = spawnCreatureAhead(world, player, MOB.wraith, 13, side * 0.3, 'Espectro da Lente');
                        if (mob) {
                            playSpatial(player, 'static_burst', mob.pos ?? player.pos, { radius: 28, volume: 0.92, duckMs: 700 });
                            sendJolt(player, 0.45, 450, 0.72);
                            break;
                        }
                    }
                    const mob = spawnCreatureAhead(world, player, MOB.phantom, 8, side * 0.25, 'Fantasma da Camera');
                    if (mob) {
                        playSpatial(player, 'whisper', mob.pos ?? player.pos, { radius: 24, volume: 0.88, duckMs: 650 });
                        if (!isHoldingCamcorder(player)) {
                            try {
                                player.message('Algo parou na chuva bem na sua frente... levante a Filmadora.');
                            }
                            catch { /* */ }
                        }
                    }
                }
                break;
            }
            case 'storm_interference': {
                // Close lightning strikes and scrambles Flashlight & Camcorder optics — with 50% chance of a 3D Hand Slap on the glass!
                m.beamCutUntil = nowS + 1.65;
                playSpatial(player, 'cave_boom', player.pos, { radius: 52, volume: 0.98, rate: 0.95 });
                if (hash01(++m.seq * 43) < 0.55) {
                    playSpatial(player, 'slap', player.pos, { radius: 20, volume: 0.96 });
                    sendCameraScare(player, 'hand_slap', side, 1950);
                    sendJolt(player, 0.78, 680, 0.85);
                }
                else {
                    playSpatial(player, 'static_burst', player.pos, { radius: 24, volume: 0.92 });
                    sendCameraScare(player, 'vhs_bleed', side, 560, 'ESTA NA CHUVA');
                    sendJolt(player, 0.62, 680, 0.88);
                }
                sendFlash(player, 'OLHE PARA TRAS', 650);
                m.dread = clamp(m.dread + 0.30, 0, 1);
                break;
            }
        }
    }
    function scanAnomalies(world, player, phantomSignal) {
        let nearestDist = phantomSignal ? 3.0 : Infinity;
        let nearestKind = phantomSignal ? '???' : 'none';
        let nearestListener = Infinity;
        let staredAt = false;
        let nearMonolith = false;
        let monolithPos = null;
        const nowMs = gameNowS() * 1000;
        const eye = player.eye ?? { x: player.pos.x, y: player.pos.y + 1.62, z: player.pos.z };
        const look = player.look ?? { x: 0, y: 0, z: -1 };
        for (const [id, entry] of activeThreats) {
            if (nowMs - entry.atMs > 3000) {
                activeThreats.delete(id);
                continue;
            }
            const d = dist3(player.pos, entry.pos);
            if (d > 44)
                continue;
            if (d < nearestListener)
                nearestListener = d;
            if (d < nearestDist) {
                nearestDist = d;
                nearestKind = entry.kind;
            }
            if (isLookingAt(eye, look, { x: entry.pos.x, y: entry.pos.y + 1.8, z: entry.pos.z }, TUNING.stareDot, 34)) {
                staredAt = true;
            }
        }
        const mono = findNearestBlock(world, player.pos, BLOCK.monolith, 26, 6);
        if (mono) {
            nearMonolith = true;
            monolithPos = mono.pos;
            if (mono.dist < nearestDist) {
                nearestDist = mono.dist;
                nearestKind = 'Sitio de Escuta';
            }
        }
        const cairn = findNearestBlock(world, player.pos, BLOCK.cairn, 18, 4);
        if (cairn && cairn.dist < nearestDist) {
            nearestDist = cairn.dist;
            nearestKind = 'Pilha de Pedras';
        }
        const snuffed = findNearestBlock(world, player.pos, BLOCK.snuffedTorch, 14, 4);
        if (snuffed && snuffed.dist < nearestDist) {
            nearestDist = snuffed.dist;
            nearestKind = 'Cinza Fria';
        }
        return { nearestDist, nearestKind, nearestListener, staredAt, nearMonolith, monolithPos };
    }
    class HorrorSystem extends PlayerSystemType {
        order = 55;
        every = 10;
        tick(player, tickDt, _tick, world) {
            if (!player || player.dead || player.bot)
                return;
            const dt = tickDt * this.every;
            const nowS = gameNowS();
            const m = memOf(player, nowS);
            if (!horrorOn(ctx)) {
                if (!m.offSent) {
                    m.offSent = true;
                    if (channels.state.canSend(player)) {
                        try {
                            channels.state.send(player, {
                                horrorOn: false, bodycamOn: false, dread: 0, blackout: 0, bloodRain: 0, fogDensity: 0, beamFlicker: 1, phase: 0,
                                flashlightOn: false, nightVisionOn: false, battery: 1, camBattery: 1, signal: 0, anomalyDist: -1, anomalyKind: 'none', stared: false, evpDetected: false, evpProgress: 0, logsMask: 0,
                            });
                        }
                        catch { /* */ }
                    }
                }
                return;
            }
            m.offSent = false;
            if (m.lastPos && dist3(m.lastPos, player.pos) < 0.08)
                m.stillSeconds += dt;
            else {
                m.stillSeconds = 0;
                // Eerie rustling stalks when walking inside Tall Cursed Corn or Dead Wheat (+ occasional phantom rustle nearby!)
                try {
                    const feetBlk = world.getBlock({ x: Math.floor(player.pos.x), y: Math.floor(player.pos.y), z: Math.floor(player.pos.z) });
                    if (feetBlk === BLOCK.tallCorn || feetBlk === BLOCK.tallWheat) {
                        if ((m.seq++ % 2) === 0) {
                            playSpatial(player, 'scrape', player.pos, { radius: 12, volume: 0.32, rate: 1.55 });
                        }
                        if (hash01(m.seq * 71 + Math.floor(nowS)) < 0.14) {
                            const sideRustle = behindOffset(player.pos, player.look ?? { x: 0, y: 0, z: -1 }, 4.5, (hash01(m.seq) < 0.5 ? -1 : 1) * 4);
                            playSpatial(player, 'step', sideRustle, { radius: 18, volume: 0.72, rate: 1.15 });
                        }
                    }
                }
                catch { /* */ }
            }
            m.lastPos = { x: player.pos.x, y: player.pos.y, z: player.pos.z };
            if (nowS >= m.beamApparitionAt && m.beamApparitionAt > 0) {
                m.beamApparitionAt = -Infinity;
                if (stalkerOn(ctx))
                    spawnApparition(world, player, 17, 0, false);
            }
            // Hitchcock delayed payoff firing ~4.5s AFTER a false scare once the player drops their guard!
            if (nowS >= m.delayedPayoffAt && m.delayedPayoffAt > 0) {
                const kind = m.delayedPayoffKind;
                m.delayedPayoffAt = -Infinity;
                m.delayedPayoffKind = null;
                if (kind === 'hand') {
                    playSpatial(player, 'slap', player.pos, { radius: 18, volume: 0.98 });
                    sendJolt(player, 0.82, 600, 0.75);
                    sendCameraScare(player, 'hand_slap', hash01(++m.seq) < 0.5 ? -1 : 1, 1950);
                }
                else if (kind === 'phantom' && stalkerOn(ctx)) {
                    const mob = spawnCreatureAhead(world, player, MOB.phantom, 7, 0, 'Fantasma da Camera');
                    if (mob)
                        playSpatial(player, 'whisper', mob.pos ?? player.pos, { radius: 22, volume: 0.9, duckMs: 500 });
                }
                else if (stalkerOn(ctx)) {
                    spawnApparition(world, player, 12, 0, false);
                    playSpatial(player, 'chime', player.pos, { radius: 26, volume: 0.92 });
                    sendJolt(player, 0.52, 460, 0.52);
                }
            }
            const heldItem = player.heldItem?.();
            const holdingLight = heldItem === ITEM.flashlight;
            const holdingCam = heldItem === ITEM.camcorder;
            let lit = false;
            let nvOn = false;
            let battery = 1;
            let camBattery = 1;
            if (holdingLight) {
                lit = !!attach.flashlightOn.get(player);
                const stack = player.getItem?.('held');
                battery = batteryFraction(stack?.durability ?? stack?.dur, TUNING.flashlightMaxDur);
                if (lit) {
                    m.batteryAcc += dt;
                    if (m.batteryAcc >= 1) {
                        const spend = Math.floor(m.batteryAcc);
                        m.batteryAcc -= spend;
                        const broke = player.damageItem?.('held', spend);
                        if (broke) {
                            attach.flashlightOn.set(player, false);
                            lit = false;
                            battery = 0;
                            try {
                                player.message('A bateria da lanterna acabou.');
                            }
                            catch { /* */ }
                        }
                        else {
                            const after = player.getItem?.('held');
                            battery = batteryFraction(after?.durability ?? after?.dur, TUNING.flashlightMaxDur);
                        }
                    }
                }
            }
            else if (attach.flashlightOn.get(player)) {
                attach.flashlightOn.set(player, false);
            }
            if (holdingCam) {
                nvOn = !!attach.nightVisionOn.get(player);
                const stack = player.getItem?.('held');
                camBattery = batteryFraction(stack?.durability ?? stack?.dur, TUNING.camcorderMaxDur);
                if (nvOn) {
                    m.batteryAcc += dt;
                    if (m.batteryAcc >= 1) {
                        const spend = Math.floor(m.batteryAcc);
                        m.batteryAcc -= spend;
                        const broke = player.damageItem?.('held', spend);
                        if (broke) {
                            attach.nightVisionOn.set(player, false);
                            nvOn = false;
                            camBattery = 0;
                            try {
                                player.message('A bateria da Filmadora acabou.');
                            }
                            catch { /* */ }
                        }
                        else {
                            const after = player.getItem?.('held');
                            camBattery = batteryFraction(after?.durability ?? after?.dur, TUNING.camcorderMaxDur);
                        }
                    }
                }
            }
            else if (attach.nightVisionOn.get(player)) {
                attach.nightVisionOn.set(player, false);
            }
            let daylight = 1;
            try {
                daylight = world.daylight?.() ?? 1;
            }
            catch { /* */ }
            const inCave = player.pos.y < TUNING.caveY;
            const inDark = daylight < 0.35 || inCave;
            const nearWard = isNearWard(world, player.pos);
            const blackoutActive = nowS < m.blackoutUntil;
            const bloodRainActive = nowS < m.bloodRainUntil;
            if (bloodRainActive) {
                m.bloodRainWasActive = true;
                if (nowS >= m.nextThunderAt) {
                    m.nextThunderAt = nowS + 14 + hash01(++m.seq * 31) * 9;
                    const tPos = behindOffset(player.pos, player.look ?? { x: 0, y: 0, z: -1 }, 18, (hash01(++m.seq) - 0.5) * 14);
                    playSpatial(player, 'cave_boom', tPos, { radius: 56, volume: 0.82, rate: 0.78 + hash01(++m.seq) * 0.25 });
                }
                // Escalating horror beats during Blood Rain (also runs during manual /eco chuva in creative!)
                if (!nearWard && (m.bloodRainManual || !player.creative) && !(player.room && player.room !== 'mundo') && nowS >= m.nextBloodBeatAt) {
                    const beat = pickBloodRainBeat(m.bloodBeatIndex++, ++m.seq * 47 + Math.floor(nowS));
                    m.nextBloodBeatAt = nowS + 11 + hash01(++m.seq * 29) * 5;
                    runBloodRainBeat(beat, world, player);
                }
            }
            else if (m.bloodRainWasActive) {
                m.bloodRainWasActive = false;
                m.bloodRainManual = false;
                playSpatial(player, 'whisper', behindOffset(player.pos, player.look ?? { x: 0, y: 0, z: -1 }, 6, 0), { radius: 20, volume: 0.45, duckMs: 1400 });
                try {
                    player.message('A chuva de sangue parou. Algo ficou para tras.');
                }
                catch { /* */ }
            }
            const phantomSignal = nowS < m.phantomSignalUntil;
            const scan = scanAnomalies(world, player, phantomSignal);
            let exposure = 0;
            try {
                exposure = attach.exposure.get(player) ?? 0;
            }
            catch { /* */ }
            if (inDark && !nearWard && !player.creative) {
                exposure = Math.min(10000, exposure + 1);
                if (exposure % 10 === 0) {
                    try {
                        attach.exposure.set(player, exposure);
                    }
                    catch { /* */ }
                }
            }
            const phase = m.phaseOverride ?? phaseFromExposure(exposure);
            m.dread = stepDread(m.dread, {
                nearestListener: scan.nearestListener,
                staredAt: scan.staredAt,
                inDark: blackoutActive || bloodRainActive || (inDark && (scan.nearMonolith || scan.nearestListener < 36)),
                inCave: inCave && m.stillSeconds > 6,
                nearMonolith: scan.nearMonolith,
                nearWard,
                flashlightOn: lit,
            }, dt);
            // Automatic regional Overworld horror village & plantation generation as players explore!
            if ((m.seq % 4) === 0) {
                tryAutoGenerateRegion(world, player, m, nowS);
            }
            if (anomaliesOn(ctx) && !player.creative && !(player.room && player.room !== 'mundo')) {
                if (inCave)
                    silentUnlockLog(player, 'deep_cave');
                if (!nearWard && nowS >= m.nextEventAt) {
                    const gap = nextQuietGapSeconds(phase, ++m.seq * 17 + Math.floor(nowS));
                    m.nextEventAt = nowS + gap;
                    if (inDark || phase >= 2) {
                        const hasDoorOrTorch = !!findNearestBlock(world, player.pos, 'mineclaude:door', 14, 4)
                            || !!findNearestBlock(world, player.pos, 'mineclaude:torch', 11, 3);
                        const ev = pickNextHorrorEvent({
                            phase,
                            inDark,
                            inCave,
                            flashlightOn: lit,
                            hasRecorder: player.has?.(ITEM.recorder) ?? false,
                            hasDoorOrTorch,
                            blackoutActive,
                            recentEvents: m.recentEvents,
                            seed: ++m.seq * 31 + Math.floor(nowS),
                        });
                        runHorrorEvent(ev, world, player, false);
                    }
                }
            }
            if (nearWard && (m.seq++ % 4 === 0)) {
                const ward = findNearestBlock(world, player.pos, BLOCK.ward, TUNING.wardRadius, 6);
                if (ward) {
                    try {
                        world.spawnParticles?.(PARTICLE.wardMote, { x: ward.pos.x + 0.5, y: ward.pos.y + 0.85, z: ward.pos.z + 0.5 }, { count: 3 });
                    }
                    catch { /* */ }
                }
            }
            let beamFlicker = 1;
            if (nowS < m.beamCutUntil) {
                const rem = m.beamCutUntil - nowS;
                beamFlicker = rem > 1.35 || rem < 0.35 ? (Math.sin(nowS * 60) > 0 ? 0.6 : 0.05) : 0;
            }
            if (channels.state.canSend(player)) {
                const logsMask = attach.logs.get(player) ?? 0;
                const nowMs = nowS * 1000;
                const evpFresh = nowMs - m.evpAtMs < 1400;
                const payload = {
                    horrorOn: true,
                    bodycamOn: bodycamOn(ctx),
                    dread: Math.round(m.dread * 1000) / 1000,
                    blackout: blackoutActive ? 1 : 0,
                    bloodRain: bloodRainActive ? 1 : 0,
                    fogDensity: m.fogDensity,
                    beamFlicker: Math.round(beamFlicker * 100) / 100,
                    phase,
                    flashlightOn: lit,
                    nightVisionOn: nvOn,
                    battery: Math.round(battery * 1000) / 1000,
                    camBattery: Math.round(camBattery * 1000) / 1000,
                    signal: Math.round(signalStrength(scan.nearestDist, 36) * 1000) / 1000,
                    anomalyDist: Number.isFinite(scan.nearestDist) ? Math.round(scan.nearestDist * 10) / 10 : -1,
                    anomalyKind: scan.nearestKind,
                    stared: scan.staredAt,
                    evpDetected: evpFresh && m.evpDetected,
                    evpProgress: evpFresh ? Math.round(m.evpProgress * 1000) / 1000 : 0,
                    logsMask,
                };
                if (scan.monolithPos) {
                    payload.monoX = scan.monolithPos.x;
                    payload.monoY = scan.monolithPos.y;
                    payload.monoZ = scan.monolithPos.z;
                }
                try {
                    channels.state.send(player, payload);
                }
                catch { /* */ }
            }
        }
    }
    class EcoCommand extends CommandType {
        help = '/eco [kit | chuva | neblina | estrutura <nome> | evento <nome> | invocar <mob> | fase <0..3> | fitas | status]';
        run(e) {
            const [sub, arg] = e.args;
            const p = e.player;
            const world = ctx.dimensions.world(p.dimension);
            const m = memOf(p, gameNowS());
            if (sub === 'fitas' || sub === 'logs') {
                const mask = attach.logs.get(p) ?? 0;
                const lines = [`Expedicao Marco Zero — ${countLogs(mask)}/${FIELD_LOGS.length} fitas:`];
                for (const log of FIELD_LOGS) {
                    if (mask & log.bit)
                        lines.push(`  [${log.code}] ${log.title}: "${log.body}"`);
                    else
                        lines.push(`  [${log.code}] ???`);
                }
                e.reply(lines.join('\n'));
                return;
            }
            if (sub === 'status') {
                const mask = attach.logs.get(p) ?? 0;
                const exposure = attach.exposure.get(p) ?? 0;
                const phase = m.phaseOverride ?? phaseFromExposure(exposure);
                const scan = scanAnomalies(world, p, gameNowS() < m.phantomSignalUntil);
                e.reply(`Eco Oco: ${horrorOn(ctx) ? 'ON' : 'OFF'} | Ouvinte: ${stalkerOn(ctx) ? 'ON' : 'OFF'} | Fase: ${phase}/3 | ` +
                    `Tensao: ${Math.round(m.dread * 100)}% | Fitas: ${countLogs(mask)}/7 | ` +
                    `Sinal: ${Number.isFinite(scan.nearestDist) ? `${scan.nearestKind} (${scan.nearestDist.toFixed(1)}m)` : 'silencio'}`);
                return;
            }
            if (!p.isAdmin && !p.creative) {
                e.reply('Use /eco fitas ou /eco status (testes exigem admin ou criativo).');
                return;
            }
            if (sub === 'kit') {
                p.give(ITEM.flashlight, 1, { partial: true });
                p.give(ITEM.camcorder, 1, { partial: true });
                p.give(ITEM.recorder, 1, { partial: true });
                p.give(BLOCK.ward, 1, { partial: true });
                p.give(BLOCK.monolith, 1, { partial: true });
                p.give(BLOCK.cairn, 1, { partial: true });
                p.give(BLOCK.bonePile, 4, { partial: true });
                p.give(BLOCK.scarecrow, 1, { partial: true });
                p.give(BLOCK.totem, 2, { partial: true });
                p.give(BLOCK.tallCorn, 8, { partial: true });
                p.give(BLOCK.tallWheat, 8, { partial: true });
                p.give(BLOCK.flickeringLamp, 2, { partial: true });
                p.give(ITEM.tape, 1, { partial: true });
                e.reply('Kit 3D entregue: Lanterna, Filmadora 3D, Gravador, Resguardo, Marco 3D, Ossos, Espantalho, Totem, Milho Alto, Trigo, Poste e Fita.');
                return;
            }
            if (sub === 'estrutura' || sub === 'construir' || sub === 'build') {
                const allowed = ['vila', 'casa', 'estrada', 'milharal', 'fazenda', 'altar', 'capela', 'monolito', 'acampamento', 'porta_nada', 'cairn', 'escavacao'];
                const aliasStruct = { rua: 'estrada', rodovia: 'estrada', milho: 'milharal', trigo: 'milharal', encruzilhada: 'vila' };
                const chosen = (aliasStruct[arg] ?? arg);
                if (!allowed.includes(chosen)) {
                    e.reply(`Estruturas (${allowed.length}): ${allowed.join(', ')}`);
                    return;
                }
                e.reply(runHorrorEvent(chosen, world, p, true, e.server));
                return;
            }
            if (sub === 'fase') {
                const n = Number(arg);
                if (!Number.isInteger(n) || n < 0 || n > 3) {
                    e.reply('Uso: /eco fase <0|1|2|3>');
                    return;
                }
                m.phaseOverride = n;
                e.reply(`Fase de escalada ajustada para ${n}/3.`);
                return;
            }
            if (sub === 'chuva' || sub === 'sangue' || sub === 'rain') {
                if (arg === 'off' || arg === 'desliga' || arg === 'parar') {
                    m.bloodRainUntil = -Infinity;
                    e.reply('Chuva de Sangue encerrada.');
                    return;
                }
                e.reply(runHorrorEvent('sangue', world, p, true, e.server));
                return;
            }
            if (sub === 'neblina' || sub === 'fog') {
                const presets = { off: 0, desliga: 0, leve: 0.55, normal: 1.0, densa: 1.65, extrema: 2.0 };
                if (!arg || !(arg in presets)) {
                    e.reply(`Neblina atual: ${m.fogDensity.toFixed(2)} — uso: /eco neblina <off|leve|normal|densa|extrema>`);
                    return;
                }
                m.fogDensity = presets[arg];
                e.reply(`Neblina ajustada para "${arg}" (densidade ${m.fogDensity.toFixed(2)}).`);
                return;
            }
            if (sub === 'invocar' || sub === 'spawn') {
                if (arg === 'rastejador' || arg === 'aranha' || arg === 'crawler') {
                    const mob = spawnCreatureAhead(world, p, MOB.crawler, 11, 0, 'Rastejador de Costelas');
                    e.reply(mob ? 'Rastejador de Costelas invocado a 11 blocos a frente.' : 'Nao foi possivel invocar aqui.');
                    return;
                }
                if (arg === 'urubu' || arg === 'urubus' || arg === 'vulture') {
                    e.reply(runHorrorEvent('urubus', world, p, true, e.server));
                    return;
                }
                if (arg === 'espreitador' || arg === 'arvore' || arg === 'peeker') {
                    e.reply(runHorrorEvent('espreitador', world, p, true, e.server));
                    return;
                }
                if (arg === 'outro' || arg === 'doppelganger' || arg === 'copia') {
                    const mob = spawnCreatureAhead(world, p, MOB.doppelganger, 15, 0, 'O Outro');
                    e.reply(mob ? 'O Outro (Doppelganger) invocado a 15 blocos a frente na neblina!' : 'Nao foi possivel invocar aqui.');
                    return;
                }
                if (arg === 'fantasma' || arg === 'phantom' || arg === 'camera') {
                    const mob = spawnCreatureAhead(world, p, MOB.phantom, 8, 0, 'Fantasma da Camera');
                    e.reply(mob ? 'Fantasma da Camera invocado a 8 blocos a frente — invisivel a olho nu, olhe pela Filmadora!' : 'Nao foi possivel invocar aqui.');
                    return;
                }
                if (arg === 'espectro' || arg === 'wraith') {
                    const mob = spawnCreatureAhead(world, p, MOB.wraith, 14, 0, 'Espectro da Lente');
                    e.reply(mob ? 'Espectro da Lente invocado a 14 blocos a frente (mire a Filmadora nele!).' : 'Nao foi possivel invocar aqui.');
                    return;
                }
                const mob = spawnApparition(world, p, 16, 0, false);
                e.reply(mob ? 'Ouvinte Oco invocado a 16 blocos a frente (ou use /eco invocar fantasma | outro | espreitador | urubu | rastejador | espectro).' : 'Nao foi possivel invocar aqui.');
                return;
            }
            if (sub === 'evento' || sub === 'anomalia') {
                const alias = {
                    eco: 'batidas',
                    tocha: 'porta',
                    susto: 'calafrio',
                    estrutura: 'monolito',
                    tunel: 'escavacao',
                };
                const chosen = (alias[arg] ?? arg);
                if (!ALL_EVENT_IDS.includes(chosen)) {
                    e.reply(`Eventos (${ALL_EVENT_IDS.length}): ${ALL_EVENT_IDS.join(', ')}`);
                    return;
                }
                const msg = runHorrorEvent(chosen, world, p, true, e.server);
                e.reply(msg);
                return;
            }
            e.reply(this.help);
        }
    }
    function registerServerHooks() {
        ctx.systems.register('horror', new HorrorSystem());
        ctx.commands.register('eco', new EcoCommand());
        channels.toggleLight.on((player) => { toggleFlashlight(player); });
        ctx.interactions.onUseItem((e) => {
            if (!horrorOn(ctx))
                return 'pass';
            if (e.item === ITEM.flashlight || e.item === ITEM.camcorder)
                return toggleFlashlight(e.player, e.server) ? 'success' : 'fail';
            if (e.item === ITEM.recorder) {
                const world = ctx.dimensions.world(e.player.dimension);
                const m = memOf(e.player, gameNowS());
                const scan = scanAnomalies(world, e.player, gameNowS() < m.phantomSignalUntil);
                playSpatial(e.player, 'beep', null, { volume: 0.85, server: e.server });
                if (Number.isFinite(scan.nearestDist)) {
                    e.player.message(`Gravador: interferencia a ${scan.nearestDist.toFixed(1)}m (${scan.nearestKind}).`);
                }
                else {
                    e.player.message('Gravador: silencio estatico.');
                }
                return 'success';
            }
            if (e.item === ITEM.tape) {
                playTapeItem(e.player, e.server);
                return 'success';
            }
            return 'pass';
        });
        ctx.interactions.onUseBlock((e) => {
            if (!horrorOn(ctx))
                return 'pass';
            const world = ctx.dimensions.world(e.player.dimension);
            if (e.block === BLOCK.snuffedTorch) {
                try {
                    if (!world.editProtection?.(e.pos)) {
                        world.setBlock(e.pos, 'mineclaude:torch');
                        silentUnlockLog(e.player, 'snuffed_torch');
                        return 'success';
                    }
                }
                catch { /* */ }
            }
            if (e.block === BLOCK.monolith) {
                playSpatial(e.player, 'chime', e.pos, { radius: 26, volume: 0.95, duckMs: 700, server: e.server });
                sendJolt(e.player, 0.45, 500, 0.55);
                sendFlash(e.player, 'ESTAO OUVINDO', 650);
                silentUnlockLog(e.player, 'monolith');
                return 'success';
            }
            if (e.item === ITEM.flashlight || e.item === ITEM.camcorder)
                return toggleFlashlight(e.player, e.server) ? 'success' : 'fail';
            return 'pass';
        });
        ctx.events.on('blockPlace', (e) => {
            if (!horrorOn(ctx) || !e.player)
                return;
            if (e.block === BLOCK.ward) {
                playSpatial(e.player, 'chime', e.pos, { radius: 20, volume: 0.7, rate: 1.25, server: e.server });
                silentUnlockLog(e.player, 'ward_built');
            }
        });
        ctx.events.on('blockBreak', (e) => {
            if (!horrorOn(ctx) || !e.player)
                return;
            if (e.block === BLOCK.monolith)
                silentUnlockLog(e.player, 'monolith');
        });
    }
    return {
        isFlashlightLit,
        isHoldingCamcorder,
        isNightVisionOn,
        isNearWard,
        snuffTorchNear,
        runHorrorEvent,
        sendJolt,
        sendFlash,
        sendCameraScare,
        silentUnlockLog,
        onPhantomHint,
        onPhantomCaptured,
        reportEvp,
        reportListener,
        reportThreat,
        registerServerHooks,
    };
}
