// Generated from phantom-model.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Procedural 3D Model for the Camera Phantom (hollow_echo:camera_phantom — "Fantasma da Camera"):
//   - 100% INVISIBLE to the naked eye (camRaise < 0.55 => group.visible = false)!
//   - Materializes ONLY when viewed through the Field Camcorder's live LCD screen (flickering ghostly EVP
//     opacity in normal camera mode, razor-sharp glowing spectral clarity in Night Vision)!
//   - Features sunken pitch-black eye hollows with pinpoint glints, a separate articulated jaw that unhinges wide
//     open when caught on camera, ghostly translucent rib-mist torso with 7 floating ectoplasm wisps, abnormally
//     long reaching arms with crooked pointing fingers, and terrifying 6-FPS stop-motion horror-film frames
//     during `lunge_cam`!
import { twitchPulse } from './echo-model.ts';
import { clamp } from './math.ts';
export function cameraOnlyOpacity(camRaise, nightVisionOn, time, pose) {
    if (camRaise < 0.55)
        return 0;
    const fade = clamp((camRaise - 0.55) / 0.25, 0, 1);
    if (pose === 'banish') {
        const strobe = Math.sin(time * 48) > -0.2 ? 0.96 : 0.25;
        return fade * strobe;
    }
    if (nightVisionOn) {
        // Crisp, vivid infrared ghost visibility when Night Vision is ON
        const shimmer = 0.92 + 0.08 * Math.sin(time * 19.0);
        return fade * shimmer;
    }
    // Normal Camcorder mode: eerie erratic VHS/EVP phase flicker
    const phase = 0.52 + 0.18 * Math.sin(time * 5.4) + 0.10 * Math.sin(time * 17.3);
    const dropout = Math.sin(time * 31.7) > 0.92 ? 0.35 : 1.0;
    return clamp(fade * phase * dropout, 0.14, 0.78);
}
export function buildCameraPhantom(kit) {
    const { THREE } = kit;
    const group = new THREE.Group();
    // Start hidden until the Camcorder's LCD screen reveals it!
    group.visible = false;
    const skinMat = new THREE.MeshBasicMaterial({
        color: 0xd0e6ec,
        transparent: true,
        opacity: 0.75,
        depthWrite: false,
    });
    const veilMat = new THREE.MeshBasicMaterial({
        color: 0x7fa6b8,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        side: THREE.DoubleSide,
    });
    const voidMat = new THREE.MeshBasicMaterial({
        color: 0x050709,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
    });
    const glintMat = new THREE.MeshBasicMaterial({
        color: 0xb8fff0,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
    });
    const box = (w, h, d, mat, x = 0, y = 0, z = 0) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.set(x, y, z);
        return m;
    };
    const facing = new THREE.Group();
    facing.rotation.y = Math.PI; // align +Z sculpted face/jaw to MineClaude's -Z forward axis
    group.add(facing);
    const body = new THREE.Group();
    body.position.set(0, 1.25, 0);
    facing.add(body);
    // Gaunt ghostly rib-mist torso (layered inner core + translucent spectral shroud)
    body.add(box(0.32, 0.74, 0.18, skinMat, 0, 0.06, 0));
    body.add(box(0.42, 0.82, 0.24, veilMat, 0, 0.04, 0));
    // Subtle hollow dark rib gaps inside the translucent chest
    for (let i = 0; i < 4; i++) {
        body.add(box(0.24, 0.032, 0.19, voidMat, 0, 0.26 - i * 0.11, 0.01));
    }
    // 7 trailing translucent ectoplasm hem strips (no legs, floats eerily!)
    const wisps = [];
    for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * Math.PI * 2;
        const pivot = new THREE.Group();
        pivot.position.set(Math.cos(ang) * 0.17, -0.34, Math.sin(ang) * 0.11);
        const len = 0.65 + (i % 3) * 0.18;
        pivot.add(box(0.10, len, 0.03, i % 2 === 0 ? veilMat : skinMat, 0, -len * 0.5, 0));
        body.add(pivot);
        wisps.push(pivot);
    }
    // Elongated pale spectral skull-head + articulated unhinging jaw
    const head = new THREE.Group();
    head.position.set(0, 0.52, 0.04);
    body.add(head);
    head.add(box(0.30, 0.34, 0.28, skinMat, 0, 0.19, 0));
    head.add(box(0.35, 0.38, 0.32, veilMat, 0, 0.20, -0.02));
    // Sunken pitch-black eye hollows + pinpoint spectral pupils staring into the lens
    head.add(box(0.085, 0.10, 0.04, voidMat, -0.075, 0.22, 0.132));
    head.add(box(0.085, 0.10, 0.04, voidMat, 0.075, 0.22, 0.132));
    head.add(box(0.022, 0.022, 0.02, glintMat, -0.075, 0.22, 0.148));
    head.add(box(0.022, 0.022, 0.02, glintMat, 0.075, 0.22, 0.148));
    // Gaping dark mouth interior (exposed when jaw unhinges!)
    const mouthVoid = box(0.16, 0.18, 0.06, voidMat, 0, 0.07, 0.125);
    head.add(mouthVoid);
    // Articulated lower jaw bone
    const jaw = new THREE.Group();
    jaw.position.set(0, 0.05, 0.06);
    jaw.add(box(0.22, 0.12, 0.20, skinMat, 0, -0.05, 0.04));
    head.add(jaw);
    // Two abnormally long gaunt spectral arms with crooked reaching/pointing fingers
    function buildArm(side) {
        const sh = new THREE.Group();
        sh.position.set(side * 0.24, 0.40, 0);
        sh.add(box(0.075, 0.56, 0.075, skinMat, 0, -0.28, 0));
        const fore = new THREE.Group();
        fore.position.set(0, -0.56, 0);
        fore.add(box(0.062, 0.54, 0.062, skinMat, 0, -0.27, 0));
        // 3 elongated crooked bony fingers
        for (let f = -1; f <= 1; f++) {
            const fLen = f === 0 ? 0.24 : 0.17;
            fore.add(box(0.018, fLen, 0.018, skinMat, f * 0.026, -0.54 - fLen * 0.45, 0.015));
        }
        sh.add(fore);
        body.add(sh);
        return { sh, fore };
    }
    const armL = buildArm(-1);
    const armR = buildArm(1);
    return {
        group,
        legs: [],
        arms: [],
        rig: { group, body, head, jaw, mouthVoid, armL, armR, wisps, skinMat, veilMat, voidMat, glintMat },
    };
}
export function poseCameraPhantom(rig, st) {
    const pose = st.pose || 'haunt';
    const rawT = st.time || 0;
    const opacity = cameraOnlyOpacity(st.camRaise ?? 0, !!st.nightVisionOn, rawT, pose);
    if (rig.group) {
        rig.group.visible = opacity > 0.01;
    }
    if (opacity <= 0.01)
        return;
    // Apply translucent spectral opacity across all ghost materials
    if (rig.skinMat)
        rig.skinMat.opacity = clamp(opacity * 0.86, 0, 1);
    if (rig.veilMat)
        rig.veilMat.opacity = clamp(opacity * 0.48, 0, 1);
    if (rig.voidMat)
        rig.voidMat.opacity = clamp(opacity * 0.96, 0, 1);
    if (rig.glintMat) {
        rig.glintMat.opacity = clamp(opacity, 0, 1);
        if (rig.glintMat.color?.setRGB) {
            if (pose === 'banish')
                rig.glintMat.color.setRGB(1.0, 1.0, 1.0);
            else if (pose === 'lunge_cam')
                rig.glintMat.color.setRGB(1.0, 0.35, 0.35);
            else
                rig.glintMat.color.setRGB(0.72, 1.0, 0.92);
        }
    }
    // Choppy 6-FPS stop-motion horror-film frame quantization during lunge_cam!
    const t = pose === 'lunge_cam' ? Math.floor(rawT * 6.5) / 6.5 : rawT;
    const tw = twitchPulse(t, 2.0, 1.2);
    if (pose === 'caught') {
        // Frozen dead still staring into the lens, jaw slowly unhinging open!
        rig.body.position.set(tw * 0.05, 1.28 + Math.sin(t * 1.4) * 0.03, 0);
        rig.body.rotation.set(0.06, 0, tw * 0.06);
        rig.head.rotation.set(-0.08, tw * 0.35, 0.42 + tw * 0.45);
        rig.jaw.rotation.set(0.62 + Math.sin(t * 6) * 0.06, 0, 0);
        if (rig.mouthVoid?.scale)
            rig.mouthVoid.scale.set(1.1, 1.35, 1);
        // Right arm slowly pointing straight at the camera lens
        rig.armR.sh.rotation.set(-1.38, 0, -0.06);
        rig.armR.fore.rotation.set(-0.12, 0, 0);
        rig.armL.sh.rotation.set(0.10, 0, 0.14);
        rig.armL.fore.rotation.set(-0.22, 0, 0);
    }
    else if (pose === 'lunge_cam') {
        // Terrifying 6-FPS stop-motion lunge with gaping unhinged jaw and both arms reaching for the lens!
        const jitterX = Math.sin(t * 97) * 0.12;
        const jitterZ = Math.cos(t * 73) * 0.07;
        rig.body.position.set(jitterX, 1.32 + Math.sin(t * 9) * 0.08, jitterZ);
        rig.body.rotation.set(0.24, Math.sin(t * 31) * 0.1, Math.cos(t * 27) * 0.12);
        rig.head.rotation.set(-0.26, Math.sin(t * 41) * 0.25, -0.52 + Math.sin(t * 53) * 0.35);
        rig.jaw.rotation.set(1.02 + Math.sin(t * 19) * 0.12, 0, 0);
        if (rig.mouthVoid?.scale)
            rig.mouthVoid.scale.set(1.45, 1.85, 1);
        rig.armL.sh.rotation.set(-1.52 + Math.sin(t * 15) * 0.2, 0, 0.25);
        rig.armL.fore.rotation.set(-0.18, 0, 0);
        rig.armR.sh.rotation.set(-1.52 - Math.sin(t * 15) * 0.2, 0, -0.25);
        rig.armR.fore.rotation.set(-0.18, 0, 0);
    }
    else if (pose === 'banish') {
        // Convulsing violently as the Camcorder captures & exorcises its EVP signal!
        const shake = Math.sin(rawT * 58) * 0.16;
        rig.body.position.set(shake, 1.38 + Math.cos(rawT * 42) * 0.08, Math.sin(rawT * 47) * 0.09);
        rig.body.rotation.set(-0.32, Math.sin(rawT * 24) * 0.28, shake * 1.4);
        rig.head.rotation.set(-0.68, Math.sin(rawT * 51) * 0.4, Math.cos(rawT * 39) * 0.55);
        rig.jaw.rotation.set(1.12, 0, 0);
        if (rig.mouthVoid?.scale)
            rig.mouthVoid.scale.set(1.6, 2.0, 1);
        rig.armL.sh.rotation.set(-2.2 + Math.sin(rawT * 30) * 0.3, 0, -0.45);
        rig.armL.fore.rotation.set(-0.85, 0, 0);
        rig.armR.sh.rotation.set(-2.2 - Math.sin(rawT * 30) * 0.3, 0, 0.45);
        rig.armR.fore.rotation.set(-0.85, 0, 0);
    }
    else {
        // 'haunt': eerie silent hovering with crooked sideways head tilt and pointing right hand
        rig.body.position.set(tw * 0.04, 1.24 + Math.sin(t * 1.35) * 0.08, 0);
        rig.body.rotation.set(0.04, 0, Math.sin(t * 0.85) * 0.05);
        rig.head.rotation.set(0.05, tw * 0.22, 0.48 + Math.sin(t * 0.7) * 0.08);
        rig.jaw.rotation.set(0.16 + Math.abs(tw) * 0.35, 0, 0);
        if (rig.mouthVoid?.scale)
            rig.mouthVoid.scale.set(0.95, 1.0, 1);
        rig.armR.sh.rotation.set(-0.92 + Math.sin(t * 1.2) * 0.08, 0, -0.08);
        rig.armR.fore.rotation.set(-0.22, 0, 0);
        rig.armL.sh.rotation.set(-0.08 + Math.sin(t * 1.1) * 0.06, 0, 0.12);
        rig.armL.fore.rotation.set(-0.18, 0, 0);
    }
    for (let i = 0; i < rig.wisps.length; i++) {
        const ph = t * (pose === 'banish' ? 14 : pose === 'lunge_cam' ? 6.5 : 1.9) + i * 1.15;
        rig.wisps[i].rotation.set(Math.sin(ph) * 0.22, 0, Math.cos(ph * 0.85) * 0.18);
    }
}
