// Generated from vulture-model.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Procedural 3D Model for the Omen Vulture (hollow_echo:omen_vulture — "Urubu do Pressagio"):
//   - Dark-feathered scavenger bird with wide articulated two-segment wings (inner wing + phased outer primary
//     feather tips), fanned tail feathers, hunched pale-grey bald neck & curved bone beak, and tucked talons!
//   - Procedural poses:
//     * `circle`: heavy slow thermal soaring with banked body roll, realistic phase-lagged wingtip flex & head scanning;
//     * `perch`: folded dark wings tucked at sides with eerie sudden avian head-snaps staring sideways at the player;
//     * `startle`: explosive rapid takeoff wingbeats + open beak shriek!
import { twitchPulse } from './echo-model.ts';
export function buildOmenVulture(kit) {
    const { THREE } = kit;
    const group = new THREE.Group();
    const featherMat = new THREE.MeshBasicMaterial({ color: 0x1a1c20 });
    const tipMat = new THREE.MeshBasicMaterial({ color: 0x2a2d33 });
    const collarMat = new THREE.MeshBasicMaterial({ color: 0x3a3632 });
    const skinMat = new THREE.MeshBasicMaterial({ color: 0x7d6c68 });
    const beakMat = new THREE.MeshBasicMaterial({ color: 0xbcb29d });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xe6d68a });
    const box = (w, h, d, mat, x = 0, y = 0, z = 0) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.set(x, y, z);
        return m;
    };
    const facing = new THREE.Group();
    facing.rotation.y = Math.PI; // align +Z sculpted beak/neck to MineClaude's -Z forward axis
    group.add(facing);
    const body = new THREE.Group();
    body.position.set(0, 0.48, 0);
    facing.add(body);
    // Hunched avian torso + ruffled dark neck collar
    body.add(box(0.32, 0.28, 0.56, featherMat, 0, 0, 0));
    body.add(box(0.26, 0.22, 0.24, collarMat, 0, 0.08, 0.24));
    // Hunched bald vulture neck + head + curved hooked beak + staring pale eyes
    const neck = new THREE.Group();
    neck.position.set(0, 0.12, 0.30);
    neck.add(box(0.11, 0.14, 0.22, skinMat, 0, 0.04, 0.08));
    const head = new THREE.Group();
    head.position.set(0, 0.07, 0.18);
    head.add(box(0.14, 0.13, 0.18, skinMat, 0, 0, 0.06));
    head.add(box(0.06, 0.06, 0.12, beakMat, 0, -0.01, 0.18));
    head.add(box(0.05, 0.07, 0.05, beakMat, 0, -0.05, 0.23)); // hooked tip
    head.add(box(0.025, 0.025, 0.025, eyeMat, -0.07, 0.02, 0.10));
    head.add(box(0.025, 0.025, 0.025, eyeMat, 0.07, 0.02, 0.10));
    neck.add(head);
    body.add(neck);
    // Two-segment articulated flapping wings (inner wing + phased flexible outer primary feathers!)
    function buildWing(side) {
        const inner = new THREE.Group();
        inner.position.set(side * 0.16, 0.08, 0.06);
        inner.add(box(0.56, 0.05, 0.34, featherMat, side * 0.28, 0, -0.04));
        const tip = new THREE.Group();
        tip.position.set(side * 0.54, 0, -0.02);
        tip.add(box(0.46, 0.035, 0.26, tipMat, side * 0.23, 0, -0.04));
        // Splayed individual primary wingtip feathers!
        for (let f = 0; f < 3; f++) {
            tip.add(box(0.22, 0.02, 0.06, featherMat, side * (0.48 + f * 0.03), 0, -0.11 + f * 0.09));
        }
        inner.add(tip);
        body.add(inner);
        return { inner, tip };
    }
    const wingL = buildWing(-1);
    const wingR = buildWing(1);
    // Fanned tail feathers
    const tail = new THREE.Group();
    tail.position.set(0, 0.02, -0.28);
    tail.add(box(0.32, 0.04, 0.34, featherMat, 0, 0, -0.17));
    body.add(tail);
    // Talons
    const legs = new THREE.Group();
    legs.position.set(0, -0.14, -0.04);
    legs.add(box(0.05, 0.18, 0.05, skinMat, -0.09, -0.09, 0));
    legs.add(box(0.05, 0.18, 0.05, skinMat, 0.09, -0.09, 0));
    body.add(legs);
    return { group, legs: [], arms: [], rig: { body, neck, head, wingL, wingR, tail, legs } };
}
export function poseOmenVulture(rig, st) {
    const pose = st.pose || 'circle';
    const t = st.time || 0;
    const tw = twitchPulse(t, 2.5, 0.4);
    if (pose === 'perch') {
        // Perched darkly with wings folded tight and jerky avian head snaps peering at you
        rig.body.position.set(0, 0.36 + Math.sin(t * 2.2) * 0.015, 0);
        rig.body.rotation.set(-0.42, 0, 0);
        rig.neck.rotation.set(0.32, Math.sin(t * 0.9) * 0.15, 0);
        rig.head.rotation.set(0.10, tw * 0.85, tw * 0.35);
        rig.wingL.inner.rotation.set(0, 0.25, 1.25);
        rig.wingL.tip.rotation.set(0, 0.35, 0.65);
        rig.wingR.inner.rotation.set(0, -0.25, -1.25);
        rig.wingR.tip.rotation.set(0, -0.35, -0.65);
        rig.tail.rotation.set(-0.22, 0, 0);
        rig.legs.rotation.set(0.42, 0, 0);
        return;
    }
    const rapid = pose === 'startle';
    // Expressive thermal soaring: deep powerful wingbeats alternating with banked gliding!
    const glideCycle = Math.sin(t * 0.65);
    const smoothGlide = 0.5 + 0.5 * Math.tanh(glideCycle * 2.2);
    const flapAmp = rapid ? 0.88 : (0.16 + smoothGlide * 0.52);
    const flapFreq = rapid ? 13.5 : 5.4;
    const beat = Math.sin(t * flapFreq) * flapAmp;
    const tipLag = Math.sin(t * flapFreq - 0.9) * (flapAmp * 0.82);
    rig.body.position.set(0, 0.56 - beat * 0.16, 0);
    rig.body.rotation.set(rapid ? -0.24 : 0.05 + Math.cos(t * flapFreq) * 0.06, 0, rapid ? Math.sin(t * 8.5) * 0.2 : 0.22 + Math.sin(t * 0.7) * 0.12); // dynamic banked circling roll!
    rig.neck.rotation.set(0.18 + Math.sin(t * 1.6) * 0.06, Math.sin(t * 1.1) * 0.26, 0);
    rig.head.rotation.set(0.28, Math.sin(t * 1.5) * 0.50 + tw * 0.35, -0.15);
    rig.wingL.inner.rotation.set(0, 0.05 * beat, beat + 0.14);
    rig.wingL.tip.rotation.set(0, 0, tipLag - 0.10);
    rig.wingR.inner.rotation.set(0, -0.05 * beat, -(beat + 0.14));
    rig.wingR.tip.rotation.set(0, 0, -(tipLag - 0.10));
    rig.tail.rotation.set(0.10 - beat * 0.20, Math.sin(t * 0.9) * 0.14, 0);
    rig.legs.rotation.set(-1.15 + beat * 0.08, 0, 0); // talons tucked back in flight
}
