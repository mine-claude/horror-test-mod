// Generated from math.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Pure geometry, dread, flashlight, and anomaly math for Hollow Echo.
// Zero engine/DOM/Three.js dependencies: imported by both server, client, and fast unit tests.
import { TUNING } from './constants.ts';
export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export function horizDist(a, b) {
    return Math.hypot(a.x - b.x, a.z - b.z);
}
export function dist3(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}
/** Unit forward vector from yaw/pitch when a look vector is not directly supplied. */
export function forwardFromAngles(yaw, pitch) {
    const cp = Math.cos(pitch);
    return { x: -Math.sin(yaw) * cp, y: Math.sin(pitch), z: -Math.cos(yaw) * cp };
}
/** Cosine of angle between viewer's look vector and direction from eye -> target (-1..1). */
export function lookAlignment(eye, look, target) {
    const dx = target.x - eye.x, dy = target.y - eye.y, dz = target.z - eye.z;
    const len = Math.hypot(dx, dy, dz);
    if (!(len > 1e-6))
        return 1;
    const lLen = Math.hypot(look.x, look.y, look.z) || 1;
    return (dx * look.x + dy * look.y + dz * look.z) / (len * lLen);
}
/** True when viewer is looking directly at `target` within `maxDist` and cone cosine `minDot`. */
export function isLookingAt(eye, look, target, minDot = TUNING.stareDot, maxDist = TUNING.sightRange) {
    const d = dist3(eye, target);
    if (d > maxDist || d < 0.01)
        return false;
    return lookAlignment(eye, look, target) >= minDot;
}
/** True when `pos` lies behind or outside the viewer's forward field of view. */
export function isBehindPlayer(eye, look, pos) {
    return lookAlignment(eye, look, pos) < 0.15;
}
/** Computes a spatial 3D point behind the player (plus optional lateral jitter) for phantom audio cues. */
export function behindOffset(pos, look, dist, side = 0) {
    const hLen = Math.hypot(look.x, look.z) || 1;
    const fx = look.x / hLen, fz = look.z / hLen;
    // Right vector in horizontal plane
    const rx = -fz, rz = fx;
    return {
        x: pos.x - fx * dist + rx * side,
        y: pos.y + 0.9,
        z: pos.z - fz * dist + rz * side,
    };
}
/** Acoustic interference strength (0..1) read by the Field Recorder given nearest anomaly distance. */
export function signalStrength(dist, maxDist = 36) {
    if (!(dist >= 0) || !(maxDist > 0) || dist >= maxDist)
        return 0;
    const u = 1 - dist / maxDist;
    return clamp(u * u, 0, 1);
}
/** Normalized flashlight battery charge (0..1). Fresh items without explicit dur report 1. */
export function batteryFraction(durability, maxDur = TUNING.flashlightMaxDur) {
    if (durability === null || durability === undefined)
        return 1;
    if (!(maxDur > 0))
        return 0;
    return clamp(durability / maxDur, 0, 1);
}
/** Advances player dread (0..1) over `dt` game seconds. Protected wards calm dread rapidly. */
export function stepDread(current, input, dt) {
    if (!(dt > 0))
        return clamp(current, 0, 1);
    if (input.nearWard && input.nearestListener > 10) {
        return clamp(current - TUNING.dreadDecaySafe * 2.2 * dt, 0, 1);
    }
    let target = 0;
    if (input.inDark)
        target = Math.max(target, 0.16);
    if (input.inCave)
        target = Math.max(target, 0.24);
    if (input.nearMonolith)
        target = Math.max(target, 0.45);
    if (input.nearestListener < 36) {
        const prox = clamp(1 - input.nearestListener / 36, 0, 1);
        target = Math.max(target, 0.28 + prox * 0.65);
    }
    if (input.staredAt)
        target = Math.max(target, 0.92);
    if (input.flashlightOn && !input.staredAt && input.nearestListener > 8) {
        target *= 0.72;
    }
    const rate = target > current
        ? (input.nearestListener < 26 || input.staredAt ? TUNING.dreadRiseNear : TUNING.dreadRiseDark)
        : TUNING.dreadDecaySafe;
    const delta = target - current;
    const step = Math.sign(delta) * Math.min(Math.abs(delta), rate * dt);
    return clamp(current + step, 0, 1);
}
/** Deterministic pseudo-random float in [0, 1) from an integer seed. */
export function hash01(n) {
    let x = (n | 0) ^ 0x9e3779b9;
    x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
    x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
    return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
