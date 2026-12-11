// Generated from client.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Hollow Echo v4 Browser Entrypoint:
//   - Sculpted 3D Item Models (Flashlight, Camcorder, Field Recorder, Resonance Shard, Expedition Tape);
//   - 3 Terrifying Procedural 3D Creatures: Hollow Listener, 6-Legged Rib Crawler, and Floating Lens Wraith;
//   - Living 3D Block Anomaly Renderers (Listening Monolith floating crystal + Acoustic Ward halo);
//   - Camcorder-linked Bodycam Lens: holding the 3D Camcorder auto-activates REC viewfinder, optical zoom (Z),
//     handheld bodycam camera motion, and Night Vision (F / right-click)! Put it away -> clean screen (or toggle B anytime);
//   - Binaural 3D HRTF Horror Soundscape Engine + 3D Peripheral Hallucinations + Eclipse Sky Darkening!
import { InputAction } from '../mineclaude-sdk.js';
import { ITEM, MOB, bodycamOn, horrorOn } from './constants.ts';
import { declareChannels } from './channels.ts';
import { buildHollowListener, poseHollowListener } from './echo-model.ts';
import { buildRibCrawler, poseRibCrawler } from './crawler-model.ts';
import { buildLensWraith, poseLensWraith } from './wraith-model.ts';
import { buildCameraPhantom, poseCameraPhantom } from './phantom-model.ts';
import { buildDoppelganger, poseDoppelganger } from './doppelganger-model.ts';
import { buildOmenVulture, poseOmenVulture } from './vulture-model.ts';
import { buildTreePeeker, poseTreePeeker } from './peeker-model.ts';
import { registerHollowItemModels } from './item-models.ts';
import { registerAnomalyRenderers } from './anomaly-render.ts';
import { createHorrorSoundscape } from './soundscape.ts';
import { registerHallucinationPass } from './hallucinations.ts';
import { BodycamCameraMode, createJoltShaker, sampleBodycamMotion } from './camera.ts';
import { registerHorrorShader } from './shader.ts';
import { registerBloodRainPass } from './blood-rain.ts';
import { registerFlashlightBeamPass } from './flashlight-beam.ts';
import { registerCamcorderRigPass } from './camcorder-rig.ts';
import { registerHorrorHud } from './hud.ts';
import { clamp } from './math.ts';
const INPUT_CATEGORY = 'O Eco Oco (Terror)';
class ToggleFlashlightAction extends InputAction {
    id = 'flashlight';
    name = 'Lanterna / Visao Noturna da Filmadora';
    category = INPUT_CATEGORY;
    defaultKeys = ['KeyF'];
}
class ToggleLensAction extends InputAction {
    id = 'bodycam_lens';
    name = 'Lente Bodycam manual (ligar/desligar)';
    category = INPUT_CATEGORY;
    defaultKeys = ['KeyB'];
}
class ToggleBodycamModeAction extends InputAction {
    id = 'bodycam_mode';
    name = 'Modo Camera Corporal';
    category = INPUT_CATEGORY;
    defaultKeys = ['KeyV'];
}
class CamZoomAction extends InputAction {
    id = 'cam_zoom';
    name = 'Zoom da Filmadora (segurar)';
    category = INPUT_CATEGORY;
    defaultKeys = ['KeyZ'];
}
/**
 * Extracts real-time procedural animation inputs from the engine's `animate(m, frame)` signature:
 *   - `frame.now` is `performance.now()` in ms -> converted to seconds + deterministic per-mob phase offset (`m.id`),
 *   - `frame.speed` is horizontal ground/air speed in blocks/s,
 *   - `m.pose` is the server-replicated `MobInfo.setPose(...)` state,
 *   - `m.flash` is > 0 during hit recoil.
 * Also supports legacy single-argument test mocks `{ rig, pose, time, speed, hurt }`.
 */
export function sampleMobAnimFrame(m, frame, defaultPose) {
    const phase = typeof m?.id === 'number' ? (m.id * 1.37) % 100 : 0;
    let time;
    if (typeof frame?.now === 'number') {
        time = frame.now / 1000 + phase;
    }
    else if (typeof m?.time === 'number') {
        time = m.time;
    }
    else if (typeof performance !== 'undefined') {
        time = performance.now() / 1000 + phase;
    }
    else {
        time = 0;
    }
    const speed = typeof frame?.speed === 'number' ? frame.speed : (m?.speed ?? 0);
    const pose = m?.pose ?? m?.mob?.pose ?? defaultPose;
    const hurt = (typeof m?.flash === 'number' && m.flash > 0) || !!m?.hurt;
    return { pose, time, speed, hurt };
}
export class HollowListenerRenderer {
    build(kit) { return buildHollowListener(kit); }
    animate(m, frame) {
        const rig = m?.model?.rig ?? m?.rig;
        if (!rig)
            return;
        poseHollowListener(rig, sampleMobAnimFrame(m, frame, 'watch'));
    }
}
export class RibCrawlerRenderer {
    build(kit) { return buildRibCrawler(kit); }
    animate(m, frame) {
        const rig = m?.model?.rig ?? m?.rig;
        if (!rig)
            return;
        poseRibCrawler(rig, sampleMobAnimFrame(m, frame, 'crouch'));
    }
}
export class LensWraithRenderer {
    build(kit) { return buildLensWraith(kit); }
    animate(m, frame) {
        const rig = m?.model?.rig ?? m?.rig;
        if (!rig)
            return;
        poseLensWraith(rig, sampleMobAnimFrame(m, frame, 'drift'));
    }
}
export class CameraPhantomRenderer {
    #getCamState;
    constructor(getCamState) {
        this.#getCamState = getCamState;
    }
    build(kit) { return buildCameraPhantom(kit); }
    animate(m, frame) {
        const rig = m?.model?.rig ?? m?.rig;
        if (!rig)
            return;
        const cs = this.#getCamState();
        const st = sampleMobAnimFrame(m, frame, 'haunt');
        poseCameraPhantom(rig, {
            pose: st.pose,
            time: st.time,
            speed: st.speed,
            camRaise: cs.camRaise,
            nightVisionOn: cs.nightVisionOn,
        });
    }
}
export class DoppelgangerRenderer {
    build(kit) { return buildDoppelganger(kit); }
    animate(m, frame) {
        const rig = m?.model?.rig ?? m?.rig;
        if (!rig)
            return;
        poseDoppelganger(rig, sampleMobAnimFrame(m, frame, 'disguise'));
    }
}
export class OmenVultureRenderer {
    build(kit) { return buildOmenVulture(kit); }
    animate(m, frame) {
        const rig = m?.model?.rig ?? m?.rig;
        if (!rig)
            return;
        poseOmenVulture(rig, sampleMobAnimFrame(m, frame, 'circle'));
    }
}
export class TreePeekerRenderer {
    build(kit) { return buildTreePeeker(kit); }
    animate(m, frame) {
        const rig = m?.model?.rig ?? m?.rig;
        if (!rig)
            return;
        poseTreePeeker(rig, sampleMobAnimFrame(m, frame, 'peek_right'));
    }
}
export const echoJoltShaker = createJoltShaker();
export default function registerClient(ctx) {
    const channels = declareChannels(ctx);
    // Bodycam lens turns ON AUTOMATICALLY when holding the 3D Camcorder, or manually anytime with B!
    const state = {
        horrorOn: horrorOn(ctx),
        bodycamOn: bodycamOn(ctx),
        lensEnabled: false,
        holdingCamcorder: false,
        camRaise: 0,
        nightVisionOn: false,
        camZoom: 0,
        dread: 0,
        targetDread: 0,
        blackout: 0,
        targetBlackout: 0,
        bloodRain: 0,
        targetBloodRain: 0,
        lightningUntilMs: 0,
        fogDensity: 1,
        beamFlicker: 1,
        flashlightOn: false,
        battery: 1,
        camBattery: 1,
        signal: 0,
        anomalyDist: -1,
        anomalyKind: 'none',
        stared: false,
        evpDetected: false,
        evpProgress: 0,
        handScareStartMs: -1e9,
        handScareDurMs: 1900,
        handScareSide: 1,
        handprintUntilMs: 0,
        handprintX: 0.56,
        handprintY: 0.52,
        vhsUntilMs: 0,
        vhsDurMs: 600,
        vhsText: '',
        logsMask: 0,
        startMs: typeof performance !== 'undefined' ? performance.now() : 0,
        flash: null,
        clue: null,
        lastYaw: null,
        lastPitch: null,
        yawDelta: 0,
        pitchDelta: 0,
        joltPitch: 0,
        joltRoll: 0,
        lastPos: null,
        smoothSpeed: 0,
        stepPhase: 0,
        monolithPos: null,
    };
    // 1) Sculpted 3D Items, Living 3D Block Anomalies, and ALL 3 Nightmare 3D Creatures
    registerHollowItemModels(ctx);
    registerAnomalyRenderers(ctx);
    ctx.render.mobModel(MOB.listenerPath, new HollowListenerRenderer());
    ctx.render.mobModel(MOB.crawlerPath, new RibCrawlerRenderer());
    ctx.render.mobModel(MOB.wraithPath, new LensWraithRenderer());
    ctx.render.mobModel(MOB.phantomPath, new CameraPhantomRenderer(() => ({
        camRaise: state.camRaise,
        nightVisionOn: state.nightVisionOn && state.holdingCamcorder,
    })));
    ctx.render.mobModel(MOB.doppelgangerPath, new DoppelgangerRenderer());
    ctx.render.mobModel(MOB.vulturePath, new OmenVultureRenderer());
    ctx.render.mobModel(MOB.peekerPath, new TreePeekerRenderer());
    // 2) Binaural 3D HRTF Soundscape Engine
    const soundscape = createHorrorSoundscape(ctx);
    // 3) Purely visual 3D peripheral-vision hallucinations
    const hallucinations = registerHallucinationPass(ctx, {
        isFlashlightOn: () => state.flashlightOn || state.nightVisionOn,
        onEyesBlink: () => {
            const now = typeof performance !== 'undefined' ? performance.now() : 0;
            echoJoltShaker.add(0.18, 220, 0.28, now);
            soundscape.play3d('whisper', { volume: 0.45, rate: 1.25 });
        },
    });
    // 3b) 3D Falling Crimson Blood Rain (world-space depth-occluded + visible inside Camcorder LCD!)
    registerBloodRainPass(ctx, () => (state.horrorOn ? state.bloodRain : 0));
    // 3c) 3D Volumetric Flashlight Light Beam & Illuminated Dust Motes (depth-occluded in world + visible in LCD!)
    registerFlashlightBeamPass(ctx, {
        enabled: () => state.horrorOn && state.bodycamOn,
        flashlightOn: () => state.flashlightOn,
        beamFlicker: () => state.beamFlicker,
        battery: () => state.battery,
        fogDensity: () => state.fogDensity,
        dread: () => state.dread,
        blackout: () => state.blackout,
        bloodRain: () => state.bloodRain,
        isThirdPerson: () => !!ctx.client?.camera?.current?.()?.showBody,
    });
    // 4) Eclipse & Blood-Rain Sky Darkening during Blackout Fog Nights / Blood Rain / extreme dread
    if (ctx.render?.modifySky) {
        try {
            ctx.render.modifySky('mineclaude:overworld', (s) => {
                if (!state.horrorOn)
                    return;
                const gloom = clamp(Math.max(state.blackout * 0.9, state.bloodRain * 0.72, (state.dread - 0.45) * 0.9), 0, 0.92);
                if (gloom <= 0.02)
                    return;
                if (typeof s.daylight === 'number')
                    s.daylight *= (1 - gloom * 0.78);
                if (typeof s.stars === 'number')
                    s.stars *= (1 - gloom * 0.85);
            });
        }
        catch { /* optional sky hook */ }
    }
    // 5) Network receivers
    channels.state.on((d) => {
        state.horrorOn = !!d.horrorOn;
        state.bodycamOn = !!d.bodycamOn;
        state.targetDread = clamp(d.dread ?? 0, 0, 1);
        state.targetBlackout = clamp(d.blackout ?? 0, 0, 1);
        state.targetBloodRain = clamp(d.bloodRain ?? 0, 0, 1);
        state.fogDensity = clamp(d.fogDensity ?? 1, 0, 2);
        state.beamFlicker = clamp(d.beamFlicker ?? 1, 0, 1);
        state.flashlightOn = !!d.flashlightOn;
        state.nightVisionOn = !!d.nightVisionOn;
        state.battery = clamp(d.battery ?? 1, 0, 1);
        state.camBattery = clamp(d.camBattery ?? 1, 0, 1);
        state.signal = clamp(d.signal ?? 0, 0, 1);
        state.anomalyDist = d.anomalyDist ?? -1;
        state.anomalyKind = d.anomalyKind ?? 'none';
        state.stared = !!d.stared;
        state.evpDetected = !!d.evpDetected;
        state.evpProgress = clamp(d.evpProgress ?? 0, 0, 1);
        state.logsMask = d.logsMask ?? 0;
        state.monolithPos = Number.isFinite(d.monoX) ? { x: d.monoX, y: d.monoY, z: d.monoZ } : null;
    });
    channels.sfx3d.on((d) => {
        if (!state.horrorOn)
            return;
        const now = typeof performance !== 'undefined' ? performance.now() : 0;
        if (d.duckMs > 0)
            soundscape.duck(d.duckMs, now);
        if (d.muffleMs > 0)
            soundscape.muffle(d.muffleMs, now);
        if (d.sound === 'cave_boom' && state.bloodRain > 0.15) {
            state.lightningUntilMs = now + 480;
        }
        soundscape.play3d(d.sound, { x: d.x, y: d.y, z: d.z, radius: d.radius, volume: d.volume, rate: d.rate });
    });
    channels.hallucination.on((d) => {
        if (!state.horrorOn)
            return;
        hallucinations.trigger(d.kind === 'shadow' ? 'shadow' : 'eyes', d.side < 0 ? -1 : 1);
    });
    channels.cameraScare.on((d) => {
        if (!state.horrorOn)
            return;
        const now = typeof performance !== 'undefined' ? performance.now() : 0;
        const dur = clamp(d.ms ?? 1900, 200, 4000);
        if (d.kind === 'hand_slap') {
            state.handScareStartMs = now;
            state.handScareDurMs = dur;
            state.handScareSide = d.side < 0 ? -1 : 1;
            state.handprintUntilMs = now + 12500;
            state.handprintX = state.handScareSide < 0 ? 0.34 : 0.66;
            state.handprintY = 0.54;
        }
        else if (d.kind === 'vhs_bleed') {
            state.vhsUntilMs = now + dur;
            state.vhsDurMs = dur;
            state.vhsText = String(d.text ?? 'NAO OLHE PARA CIMA');
        }
    });
    channels.jolt.on((d) => {
        if (!state.horrorOn)
            return;
        const now = typeof performance !== 'undefined' ? performance.now() : 0;
        echoJoltShaker.add(d.intensity ?? 0.4, d.ms ?? 400, d.glitch ?? 0.4, now);
        if (d.sound)
            soundscape.play3d(d.sound, { volume: 0.85 });
    });
    channels.flash.on((d) => {
        if (!state.horrorOn)
            return;
        const now = typeof performance !== 'undefined' ? performance.now() : 0;
        const durMs = clamp(d.ms ?? 600, 150, 2000);
        state.flash = { text: String(d.text ?? ''), untilMs: now + durMs, durMs };
    });
    channels.clue.on((d) => {
        const now = typeof performance !== 'undefined' ? performance.now() : 0;
        state.clue = {
            index: d.index, total: d.total, code: d.code, title: d.title, body: d.body,
            untilMs: now + 8000,
        };
    });
    // 6) Camcorder-linked Camera Modifier + Soundscape Tick + Optional Bodycam Mode
    const camera = ctx.client?.camera;
    const input = ctx.client?.input;
    if (camera?.mode)
        camera.mode(new BodycamCameraMode());
    if (input?.action) {
        input.action(new ToggleFlashlightAction());
        input.action(new ToggleLensAction());
        input.action(new ToggleBodycamModeAction());
        input.action(new CamZoomAction());
        input.on('flashlight', (e) => {
            if (e.phase !== 'down' || e.repeat)
                return;
            if (channels.toggleLight.canSend()) {
                try {
                    channels.toggleLight.send({ toggle: true });
                }
                catch { /* */ }
            }
        });
        input.on('bodycam_lens', (e) => {
            if (e.phase !== 'down' || e.repeat)
                return;
            state.lensEnabled = !state.lensEnabled;
        });
        input.on('bodycam_mode', (e) => {
            if (e.phase !== 'down' || e.repeat || !camera)
                return;
            const active = camera.current?.()?.id === 'hollow_echo:bodycam';
            camera.set(active ? 'mineclaude:first_person' : 'hollow_echo:bodycam');
        });
    }
    const isCamLensActive = () => state.holdingCamcorder || state.lensEnabled;
    if (camera?.modify) {
        camera.modify((pose, frame) => {
            const dt = Math.min(0.1, Math.max(0.001, frame?.dt ?? 0.016));
            state.dread += (state.targetDread - state.dread) * Math.min(1, dt * 2.8);
            state.blackout += (state.targetBlackout - state.blackout) * Math.min(1, dt * 1.2);
            state.bloodRain += (state.targetBloodRain - state.bloodRain) * Math.min(1, dt * 0.95);
            // Detect whether player is currently holding the 3D Field Camcorder!
            const hand = ctx.client?.playerState?.()?.hand?.name ?? null;
            state.holdingCamcorder = hand === ITEM.camcorder;
            // Smooth optical zoom when holding Z with the Camcorder
            const wantZoom = state.holdingCamcorder && input?.isDown?.('cam_zoom') ? 1 : 0;
            state.camZoom += (wantZoom - state.camZoom) * Math.min(1, dt * 9);
            const nowMs = typeof performance !== 'undefined' ? performance.now() : (frame?.time ?? 0) * 1000;
            const holdingRecorder = hand === ITEM.recorder;
            soundscape.update({
                horrorOn: state.horrorOn,
                dread: state.dread,
                blackout: Math.max(state.blackout, state.bloodRain * 0.75),
                radioStatic: (state.holdingCamcorder || holdingRecorder) ? state.signal : 0,
                rain: state.bloodRain,
                monolithPos: state.monolithPos,
            }, dt, nowMs);
            if (!state.horrorOn)
                return;
            const yaw = frame?.yaw ?? pose.yaw ?? 0;
            const pitch = frame?.pitch ?? pose.pitch ?? 0;
            let yawDelta = state.lastYaw === null ? 0 : (yaw - state.lastYaw);
            while (yawDelta > Math.PI)
                yawDelta -= Math.PI * 2;
            while (yawDelta < -Math.PI)
                yawDelta += Math.PI * 2;
            const pitchDelta = state.lastPitch === null ? 0 : (pitch - state.lastPitch);
            state.lastYaw = yaw;
            state.lastPitch = pitch;
            state.yawDelta = yawDelta;
            state.pitchDelta = pitchDelta;
            const ex = frame?.eye?.x ?? pose.x ?? 0;
            const ez = frame?.eye?.z ?? pose.z ?? 0;
            let instSpeed = 0;
            if (state.lastPos) {
                const dMoved = Math.hypot(ex - state.lastPos.x, ez - state.lastPos.z);
                instSpeed = dMoved < 3 ? dMoved / dt : 0;
            }
            state.lastPos = { x: ex, z: ez };
            state.smoothSpeed += (instSpeed - state.smoothSpeed) * Math.min(1, dt * 10);
            if (state.smoothSpeed > 0.25) {
                state.stepPhase += dt * (4.2 + Math.min(state.smoothSpeed, 7) * 0.9);
            }
            if (state.bodycamOn) {
                const bodycamMode = camera.current?.()?.id === 'hollow_echo:bodycam';
                const camOn = bodycamMode || isCamLensActive();
                // Tactile bodycam motion when using the Camcorder (or manual B/V), subtle tension sway otherwise
                if (camOn || state.dread > 0.05 || state.stared) {
                    const motion = sampleBodycamMotion(frame?.time ?? 0, state.dread, state.stared, yawDelta, camOn, state.smoothSpeed, state.stepPhase);
                    const rx = Math.cos(yaw), rz = -Math.sin(yaw);
                    pose.x += rx * motion.bobX;
                    pose.z += rz * motion.bobX;
                    pose.pitch += motion.pitch;
                    pose.roll += motion.roll;
                    pose.y += motion.bobY;
                    const zoomScale = 1 - state.camZoom * 0.56;
                    const combinedFov = motion.fovScale * zoomScale;
                    if (combinedFov < 0.999) {
                        pose.fov = (pose.fov ?? frame?.fov ?? 75) * combinedFov;
                    }
                }
            }
            const jolt = echoJoltShaker.sample(nowMs);
            state.joltPitch = jolt.pitch;
            state.joltRoll = jolt.roll;
            if (jolt.amp > 0) {
                pose.x += jolt.x;
                pose.y += jolt.y;
                pose.z += jolt.z;
                pose.yaw += jolt.yaw;
                pose.pitch += jolt.pitch;
                pose.roll += jolt.roll;
            }
        }, { order: 45 });
    }
    const isThirdPerson = () => !!camera?.current?.()?.showBody;
    const computeGlitch = () => {
        const now = typeof performance !== 'undefined' ? performance.now() : 0;
        const camStatic = isCamLensActive() && state.signal > 0.35 ? (state.signal - 0.35) * 0.45 : 0;
        return clamp(echoJoltShaker.sample(now).glitch + (state.stared ? 0.14 : 0) + camStatic, 0, 1);
    };
    // 7) Bright 3D Flashlight + Camcorder Night Vision + Atmospheric Horror Fog + Live LCD Camera Feed Shader
    const shaderHandle = registerHorrorShader(ctx, {
        enabled: () => {
            if (!state.horrorOn || !state.bodycamOn)
                return false;
            const now = typeof performance !== 'undefined' ? performance.now() : 0;
            const glitch = echoJoltShaker.sample(now).glitch;
            return state.fogDensity > 0.01 || state.flashlightOn || state.nightVisionOn || isCamLensActive() || state.camRaise > 0.005 || state.dread > 0.02 || state.blackout > 0.01 || glitch > 0.02;
        },
        dread: () => state.dread,
        blackout: () => state.blackout,
        bloodRain: () => state.bloodRain,
        lightning: () => {
            if (state.bloodRain <= 0.1)
                return 0;
            const now = typeof performance !== 'undefined' ? performance.now() : 0;
            const rem = state.lightningUntilMs - now;
            if (rem <= 0)
                return 0;
            // Double-strobe realistic storm lightning envelope (sharp peak -> dip -> second peak -> fade)
            const p = 1 - rem / 480;
            return p < 0.22 ? 1.0 : p < 0.38 ? 0.25 : p < 0.56 ? 0.85 : clamp((1 - p) / 0.44, 0, 1);
        },
        fogDensity: () => state.fogDensity,
        glitch: computeGlitch,
        flashlight: () => (state.flashlightOn ? 1 : 0),
        nightVision: () => (state.nightVisionOn && state.holdingCamcorder ? 1 : 0),
        battery: () => (state.holdingCamcorder ? state.camBattery : state.battery),
        bodycamLens: () => isCamLensActive(),
        beamFlicker: () => state.beamFlicker,
        camcorderRaise: () => (state.holdingCamcorder && !isThirdPerson() ? Math.max(0.02, state.camRaise) : state.camRaise),
    });
    // 8) Full-Screen Physical 3D Handheld Camcorder Rig rendering live feed directly on the camera's LCD screen!
    registerCamcorderRigPass(ctx, {
        enabled: () => state.horrorOn && state.bodycamOn,
        holdingCamcorder: () => state.holdingCamcorder,
        isThirdPerson,
        nightVision: () => state.nightVisionOn && state.holdingCamcorder,
        camZoom: () => state.camZoom,
        camBattery: () => state.camBattery,
        dread: () => state.dread,
        bloodRain: () => state.bloodRain,
        glitch: computeGlitch,
        handScare: () => {
            const now = typeof performance !== 'undefined' ? performance.now() : 0;
            const elapsedS = (now - state.handScareStartMs) / 1000;
            const durS = state.handScareDurMs / 1000;
            const active = elapsedS >= 0 && elapsedS <= durS;
            const printRem = (state.handprintUntilMs - now) / 12500;
            const printFade = elapsedS >= 0.06 && printRem > 0 ? clamp(printRem, 0, 1) : 0;
            return {
                active, elapsedS, durS, side: state.handScareSide,
                printFade, printX: state.handprintX, printY: state.handprintY,
            };
        },
        vhsBleed: () => {
            const now = typeof performance !== 'undefined' ? performance.now() : 0;
            const rem = state.vhsUntilMs - now;
            return {
                active: rem > 0,
                intensity: rem > 0 ? clamp(rem / Math.max(100, state.vhsDurMs) * 1.4, 0, 1) : 0,
                text: state.vhsText,
            };
        },
        signal: () => state.signal,
        anomalyDist: () => state.anomalyDist,
        evpDetected: () => state.evpDetected,
        evpProgress: () => state.evpProgress,
        logsMask: () => state.logsMask,
        startMs: () => state.startMs,
        walkSpeed: () => state.smoothSpeed,
        stepPhase: () => state.stepPhase,
        yawDelta: () => state.yawDelta,
        pitchDelta: () => state.pitchDelta,
        joltPitch: () => state.joltPitch,
        joltRoll: () => state.joltRoll,
        getCamFeedTexture: shaderHandle.getCamFeedTexture,
        onRaiseUpdate: (r) => { state.camRaise = r; },
    });
    // 9) Fallback Viewfinder HUD (when manual B lens is on without Camcorder) & Subliminal Flashes
    registerHorrorHud(ctx, state);
}
