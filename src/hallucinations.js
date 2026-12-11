// Generated from hallucinations.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Purely visual, client-side 3D peripheral-vision horror hallucinations (ctx.render.pass, stage: 'afterWorld'):
//   - "eyes":   Three cold pale-cyan glowing vertical slits hovering silently 16-22 blocks away in the darkness,
//               staring straight at the player — and blinking OUT the exact millisecond your crosshair or
//               flashlight beam sweeps near them!
//   - "shadow": A tall, gaunt dark voxel silhouette darting silently across the edge of your peripheral vision
//               for 0.55 seconds before vanishing into nothing.
// Zero server mob cost, zero collisions — pure psychological dread!
import { clamp } from './math.ts';
/** Pure spawn math for placing a peripheral 3D hallucination relative to camera pose. */
export function createHallucinationSpec(kind, camPos, camFwd, sideSign, nowS) {
    const hLen = Math.hypot(camFwd.x, camFwd.z) || 1;
    const fx = camFwd.x / hLen, fz = camFwd.z / hLen;
    const rx = -fz, rz = fx; // right vector
    if (kind === 'eyes') {
        const dist = 17.5;
        const lateral = sideSign * 7.2; // ~23 deg off center (peripheral!)
        const x = camPos.x + fx * dist + rx * lateral;
        const z = camPos.z + fz * dist + rz * lateral;
        return {
            kind,
            bornS: nowS,
            maxLifeS: 6.5,
            origin: { x, y: camPos.y + 0.45, z },
            vel: { x: 0, y: 0, z: 0 },
            yaw: Math.atan2(camPos.x - x, camPos.z - z),
        };
    }
    // Darting shadow: starts ~14 blocks ahead, 4.5 blocks off to one side, darts quickly further outward!
    const dist = 14.5;
    const startLat = sideSign * 4.2;
    const x = camPos.x + fx * dist + rx * startLat;
    const z = camPos.z + fz * dist + rz * startLat;
    return {
        kind: 'shadow',
        bornS: nowS,
        maxLifeS: 0.58,
        origin: { x, y: camPos.y - 1.55, z },
        vel: { x: rx * sideSign * 11.5, y: 0, z: rz * sideSign * 11.5 },
        yaw: Math.atan2(rx * sideSign, rz * sideSign),
    };
}
/** Pure check: should the watching eyes blink out because the player looked directly or aimed their flashlight at them? */
export function shouldEyesBlinkOut(camPos, camFwd, eyePos, flashlightOn) {
    const dx = eyePos.x - camPos.x, dy = eyePos.y - camPos.y, dz = eyePos.z - camPos.z;
    const len = Math.hypot(dx, dy, dz);
    if (!(len > 0.1))
        return true;
    const fLen = Math.hypot(camFwd.x, camFwd.y, camFwd.z) || 1;
    const dot = (dx * camFwd.x + dy * camFwd.y + dz * camFwd.z) / (len * fLen);
    return dot > (flashlightOn ? 0.89 : 0.945);
}
export function registerHallucinationPass(ctx, opts) {
    let pending = null;
    let active = null;
    const trigger = (kind, side = 1) => {
        pending = { kind, side };
    };
    ctx.render.pass('horror_hallucinations', {
        stage: 'afterWorld',
        priority: 15,
        enabled: true,
        setup(frame) {
            const { THREE, renderer } = frame;
            const hallScene = new THREE.Scene();
            // 1) Watching glowing vertical slits (exact Hollow Listener mask signature)
            const eyesGroup = new THREE.Group();
            const slitMat = new THREE.MeshBasicMaterial({ color: 0xa4f5ff, transparent: true, opacity: 0.92, depthTest: true });
            frame.track(slitMat);
            const slitSpecs = [
                { w: 0.05, h: 0.42, x: -0.13 },
                { w: 0.065, h: 0.50, x: 0 },
                { w: 0.05, h: 0.42, x: 0.13 },
            ];
            for (const s of slitSpecs) {
                const g = new THREE.BoxGeometry(s.w, s.h, 0.04);
                frame.track(g);
                const m = new THREE.Mesh(g, slitMat);
                m.position.set(s.x, 0, 0);
                eyesGroup.add(m);
            }
            eyesGroup.visible = false;
            hallScene.add(eyesGroup);
            // 2) Tall gaunt dark darting shadow figure
            const shadowGroup = new THREE.Group();
            const shadowMat = new THREE.MeshBasicMaterial({ color: 0x05070a, transparent: true, opacity: 0.86, depthTest: true });
            frame.track(shadowMat);
            const parts = [
                [0.42, 1.05, 0.24, 0, 1.55, 0, 0.25, 0], // hunched torso
                [0.34, 0.54, 0.28, 0, 2.38, -0.08, 0, 0.35], // tilted elongated head
                [0.12, 1.25, 0.12, -0.34, 1.35, 0, -0.3, 0], // long left arm
                [0.12, 1.42, 0.12, 0.34, 1.26, 0, 0.35, 0], // overly long right arm
                [0.14, 1.15, 0.14, -0.14, 0.58, 0, 0.4, 0], // striding left leg
                [0.14, 1.15, 0.14, 0.14, 0.58, 0, -0.4, 0], // striding right leg
            ];
            for (const [w, h, d, x, y, z, rx, rz] of parts) {
                const g = new THREE.BoxGeometry(w, h, d);
                frame.track(g);
                const m = new THREE.Mesh(g, shadowMat);
                m.position.set(x, y, z);
                m.rotation.set(rx, 0, rz);
                shadowGroup.add(m);
            }
            shadowGroup.visible = false;
            hallScene.add(shadowGroup);
            const camPos = new THREE.Vector3();
            const camFwd = new THREE.Vector3();
            return {
                render(f) {
                    f.camera.getWorldPosition(camPos);
                    f.camera.getWorldDirection(camFwd);
                    if (pending) {
                        active = createHallucinationSpec(pending.kind, camPos, camFwd, pending.side, f.time);
                        pending = null;
                    }
                    if (!active)
                        return;
                    const age = f.time - active.bornS;
                    if (age < 0 || age >= active.maxLifeS) {
                        active = null;
                        eyesGroup.visible = false;
                        shadowGroup.visible = false;
                        return;
                    }
                    if (active.kind === 'eyes') {
                        if (age > 0.25 && shouldEyesBlinkOut(camPos, camFwd, active.origin, opts.isFlashlightOn())) {
                            active = null;
                            eyesGroup.visible = false;
                            opts.onEyesBlink?.();
                            return;
                        }
                        eyesGroup.visible = true;
                        shadowGroup.visible = false;
                        eyesGroup.position.set(active.origin.x, active.origin.y + Math.sin(f.time * 2.2) * 0.05, active.origin.z);
                        eyesGroup.lookAt(camPos);
                        // Subtle eerie tilt & fade-in/out
                        eyesGroup.rotation.z += 0.34;
                        const fade = Math.min(1, age * 3.5) * clamp((active.maxLifeS - age) * 2.0, 0, 1);
                        slitMat.opacity = fade * (0.78 + 0.18 * Math.sin(f.time * 9.0));
                    }
                    else {
                        eyesGroup.visible = false;
                        shadowGroup.visible = true;
                        const u = age / active.maxLifeS;
                        shadowGroup.position.set(active.origin.x + active.vel.x * age, active.origin.y + Math.abs(Math.sin(age * 24)) * 0.14, active.origin.z + active.vel.z * age);
                        shadowGroup.rotation.y = active.yaw;
                        shadowMat.opacity = Math.sin(Math.PI * u) * 0.88;
                    }
                    const prevAutoClear = renderer.autoClear;
                    renderer.autoClear = false;
                    try {
                        renderer.render(hallScene, f.camera);
                    }
                    finally {
                        renderer.autoClear = prevAutoClear;
                    }
                },
            };
        },
    });
    return { trigger };
}
