// Generated from camera.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Immersive Horror Handheld & Bodycam Camera Modifier + Optional Chest Bodycam CameraMode:
//   - Always-on grounded handheld feel (when hollow_echo:bodycam modifier is ON):
//       * natural organic breathing sway (accelerates & deepens with dread),
//       * tactile footstep bob & lateral weight shift derived from actual horizontal movement speed,
//       * smooth banking roll when turning quickly,
//       * subtle dolly-zoom FOV squeeze & cold micro-tremor when staring at an entity or at high dread,
//       * deterministic decaying scare/jolt shaker returning cleanly to exact zero;
//   - Optional Chest/Shoulder Bodycam CameraMode toggled with hotkey V.
import { CameraMode } from '../mineclaude-sdk.js';
import { clamp } from './math.ts';
const wave = (t, a, b, c) => Math.sin(t * a) * 0.55 + Math.sin(t * b + 1.3) * 0.3 + Math.sin(t * c + 2.1) * 0.15;
export function joltEnvelope(u, attack = 0.07) {
    if (!(u >= 0) || u >= 1)
        return 0;
    return Math.min(1, u / attack) * (1 - u) * (1 - u);
}
/** Deterministic stackable scare/jolt shaker with explicit clock (ms). */
export function createJoltShaker() {
    const list = [];
    const zero = () => ({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, amp: 0, glitch: 0 });
    return {
        add(amp, ms, glitch, nowMs) {
            if (!(amp > 0.002) || !(ms > 0) || !Number.isFinite(nowMs))
                return false;
            if (list.length >= 8)
                list.shift();
            list.push({ amp: clamp(amp, 0, 1.5), glitch: clamp(glitch, 0, 1), start: nowMs, dur: ms });
            return true;
        },
        sample(nowMs) {
            let amp = 0, glitch = 0;
            for (let i = list.length - 1; i >= 0; i--) {
                const s = list[i], u = (nowMs - s.start) / s.dur;
                if (u >= 1) {
                    list.splice(i, 1);
                    continue;
                }
                const env = joltEnvelope(u);
                amp += s.amp * env;
                glitch = Math.max(glitch, s.glitch * env);
            }
            if (!(amp > 0))
                return zero();
            amp = Math.min(1.5, amp);
            const t = nowMs / 1000;
            return {
                x: 0.07 * amp * wave(t, 61, 107, 149),
                y: 0.07 * amp * wave(t, 73, 127, 163),
                z: 0.035 * amp * wave(t, 53, 97, 139),
                yaw: 0.022 * amp * wave(t, 47, 89, 131),
                pitch: 0.020 * amp * wave(t, 59, 103, 149),
                roll: 0.042 * amp * wave(t, 43, 83, 127),
                amp,
                glitch,
            };
        },
        active: () => list.length,
        clear() { list.length = 0; },
    };
}
/**
 * Tactile bodycam & dread camera motion solver:
 *   - Calm: subtle grounded handheld breathing + responsive walk/run step bob + turn banking roll;
 *   - Dread rising / direct stare: heavier faster breathing, subtle dolly-zoom FOV squeeze, fine cold tremor.
 */
export function sampleBodycamMotion(timeS, dread, stared, yawDelta, bodycamActive, moveSpeed = 0, stepPhase = 0) {
    const d = clamp(dread, 0, 1);
    const scale = bodycamActive ? 1.0 : 0.45;
    const breathHz = 0.32 + d * 0.85;
    const bPhase = timeS * Math.PI * 2 * breathHz;
    // Breathing sway (gentle when calm, tight and heavy at high dread)
    const breathPitch = Math.sin(bPhase) * (0.0028 + d * 0.0085) * scale;
    const breathRoll = Math.cos(bPhase * 0.5) * (0.0032 + d * 0.010) * scale;
    // Real handheld footstep bob & lateral bodycam sway while walking/sprinting
    const walk = clamp(moveSpeed / 4.8, 0, 1.35);
    const stepPitch = Math.sin(stepPhase * 2) * 0.0055 * walk * scale;
    const stepRoll = Math.cos(stepPhase) * 0.011 * walk * scale;
    const stepBobY = Math.abs(Math.sin(stepPhase)) * -0.032 * walk * scale;
    const stepBobX = Math.cos(stepPhase) * 0.018 * walk * scale;
    // Smooth inertia bank when turning the camera
    const turnRoll = clamp(-yawDelta * 0.16, -0.048, 0.048) * scale;
    // Fine panic shiver when staring at the Listener or at high dread
    const tremor = (stared || d > 0.55)
        ? Math.sin(timeS * 47) * Math.cos(timeS * 31) * (stared ? 0.0044 : 0.0024 * d)
        : 0;
    // Subtle dolly-zoom FOV tension on dread/stare (stays crisp and playable)
    const fovNarrow = d * 0.055 + (stared ? 0.05 : 0);
    const breathBobY = Math.sin(bPhase) * (0.010 + d * 0.015) * scale;
    return {
        pitch: breathPitch + stepPitch + tremor,
        roll: breathRoll + stepRoll + turnRoll + tremor * 1.35,
        fovScale: clamp(1 - fovNarrow, 0.84, 1),
        bobY: breathBobY + stepBobY,
        bobX: stepBobX,
    };
}
/** Optional toggleable Chest/Shoulder Bodycam CameraMode (hotkey V). */
export class BodycamCameraMode extends CameraMode {
    id = 'bodycam';
    name = 'Camera Corporal (Eco Oco)';
    showBody = false;
    cyclable = false;
    smooth = 0.08;
    update(f) {
        const rightX = Math.cos(f.yaw), rightZ = -Math.sin(f.yaw);
        const fwdX = -Math.sin(f.yaw) * Math.cos(f.pitch);
        const fwdZ = -Math.cos(f.yaw) * Math.cos(f.pitch);
        return {
            position: {
                x: f.eye.x + rightX * 0.10 + fwdX * 0.06,
                y: f.eye.y - 0.14,
                z: f.eye.z + rightZ * 0.10 + fwdZ * 0.06,
            },
            rotation: { yaw: f.yaw, pitch: f.pitch },
        };
    }
}
