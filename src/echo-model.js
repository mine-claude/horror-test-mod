// Generated from echo-model.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Upgraded Procedural 3D Model & Nightmare-Fuel Unnatural Animations for the Hollow Listener (hollow_echo:hollow_listener).
// Articulated rig:
//   - pelvis -> torso -> spineMid -> neck -> head (with splitting front slats `slatL` / `slatR` that tear apart on shriek!);
//   - uneven hunched clavicles (`clavL` / `clavR`) -> overly long asymmetrical upper arms -> elbows -> articulated twitching clawed wrists;
//   - spindly double-jointed legs (`hip` -> `knee`) driven by a broken-joint lurching step curve (NOT smooth sine waves!).
// Signature horror motion:
//   - `watch`: eerie frozen stillness broken every ~2.4s by violent staccato Jacob's-Ladder head twitches & slat shudders;
//   - `stalk`: dislocated spider-limp — steeply hunched twisted spine, uneven shoulders, right claw dragging low, jerky lurching strides;
//   - `shriek`: broken-marionette back arch, head vibrating at 58 Hz, mask slats physically splitting open to expose blazing cyan core;
//   - `hunt`: horrifying low half-quadruped insect gallop — torso nearly horizontal while head cranks UP locking onto your face;
//   - `retreat`: visceral light-burn convulsions, both clawed arms slammed defensively over its slatted mask.
import { LISTENER_POSES } from './constants.ts';
import { clamp, hash01 } from './math.ts';
export const ECHO_PALETTE = Object.freeze({
    ash: 0x8e939a,
    ashLight: 0xb8bec6,
    ashDark: 0x565c64,
    charcoal: 0x22262c,
    cavity: 0x0d1218,
    slitGlow: 0x8ceeff,
    slitHot: 0xe6fbff,
    coreGlow: 0x45a9c4,
});
function mergeBoxes(THREE, specs, vertexColors) {
    let vertCount = 0, idxCount = 0;
    const geoms = specs.map((s) => {
        const g = new THREE.BoxGeometry(s.w, s.h, s.d);
        const m = new THREE.Matrix4();
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(s.rx ?? 0, s.ry ?? 0, s.rz ?? 0));
        m.compose(new THREE.Vector3(s.x ?? 0, s.y ?? 0, s.z ?? 0), q, new THREE.Vector3(1, 1, 1));
        g.applyMatrix4(m);
        vertCount += g.attributes.position.count;
        idxCount += g.index ? g.index.count : g.attributes.position.count;
        return { g, c: s.c };
    });
    const pos = new Float32Array(vertCount * 3);
    const norm = new Float32Array(vertCount * 3);
    const col = vertexColors ? new Float32Array(vertCount * 3) : null;
    const idx = new Uint16Array(idxCount);
    let vOff = 0, iOff = 0;
    const color = new THREE.Color();
    for (const { g, c } of geoms) {
        const p = g.attributes.position.array;
        const n = g.attributes.normal.array;
        const count = g.attributes.position.count;
        pos.set(p, vOff * 3);
        norm.set(n, vOff * 3);
        if (col) {
            color.setHex(c);
            for (let i = 0; i < count; i++) {
                col[(vOff + i) * 3] = color.r;
                col[(vOff + i) * 3 + 1] = color.g;
                col[(vOff + i) * 3 + 2] = color.b;
            }
        }
        if (g.index) {
            const src = g.index.array;
            for (let i = 0; i < src.length; i++)
                idx[iOff + i] = src[i] + vOff;
            iOff += src.length;
        }
        else {
            for (let i = 0; i < count; i++)
                idx[iOff + i] = vOff + i;
            iOff += count;
        }
        vOff += count;
        g.dispose();
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
    if (col)
        out.setAttribute('color', new THREE.BufferAttribute(col, 3));
    out.setIndex(new THREE.BufferAttribute(idx, 1));
    return out;
}
/** Staccato horror twitch impulse: dead still most of the time, then violently snaps in a 0.15s spasm! */
export function twitchPulse(t, period = 2.6, phaseOffset = 0) {
    const cyc = ((t + phaseOffset) % period + period) % period;
    if (cyc > 0.18)
        return 0;
    const u = cyc / 0.18;
    // Jagged double-snap waveform
    return Math.sin(u * Math.PI * 5) * Math.sin(u * Math.PI);
}
/** Broken-joint lurching step curve: tense slow coil followed by a sudden jerky snap stride. */
export function lurchStep(phase) {
    const s = Math.sin(phase);
    // Sharpens zero-crossings and adds subtle secondary joint hitch
    return Math.sign(s) * Math.pow(Math.abs(s), 0.62) + Math.sin(phase * 3) * 0.14;
}
export function buildHollowListener({ THREE }) {
    const P = ECHO_PALETTE;
    const group = new THREE.Group();
    const litMat = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
    const slitMat = new THREE.MeshBasicMaterial({ color: P.slitGlow });
    const coreMat = new THREE.MeshBasicMaterial({ color: P.coreGlow });
    let seq = 1;
    const vary = (hex) => {
        const k = 0.91 + hash01(++seq * 17) * 0.18;
        const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
        return (f((hex >> 16) & 255) << 16) | (f((hex >> 8) & 255) << 8) | f(hex & 255);
    };
    const joint = (parent, x = 0, y = 0, z = 0) => {
        const g = new THREE.Group();
        g.position.set(x, y, z);
        parent.add(g);
        return g;
    };
    const addLit = (parent, specs) => {
        parent.add(new THREE.Mesh(mergeBoxes(THREE, specs.map((s) => ({ ...s, c: vary(s.c) })), true), litMat));
    };
    const addGlow = (parent, specs, mat) => {
        parent.add(new THREE.Mesh(mergeBoxes(THREE, specs, false), mat));
    };
    // Pelvis (tall spindly stance)
    const pelvis = joint(group, 0, 1.18, 0);
    addLit(pelvis, [
        { w: 0.36, h: 0.14, d: 0.24, c: P.ashDark, y: 0 },
        { w: 0.20, h: 0.16, d: 0.16, c: P.charcoal, y: 0.11 },
    ]);
    // Lower torso (lumbar spine + lower ribs)
    const torso = joint(pelvis, 0, 0.15, 0);
    const lowerSpecs = [
        { w: 0.11, h: 0.44, d: 0.12, c: P.charcoal, y: 0.22, z: 0.05 },
        { w: 0.18, h: 0.34, d: 0.13, c: P.cavity, y: 0.24, z: -0.02 },
    ];
    for (let i = 0; i < 2; i++) {
        const ry = 0.14 + i * 0.12;
        lowerSpecs.push({ w: 0.20, h: 0.042, d: 0.20, c: P.ashLight, x: -0.11, y: ry, z: -0.01, rz: 0.18 }, { w: 0.20, h: 0.042, d: 0.20, c: P.ashLight, x: 0.11, y: ry, z: -0.01, rz: -0.18 });
    }
    addLit(torso, lowerSpecs);
    // Articulated Upper Chest (`spineMid` — lets the back hunch or arch like a broken puppet!)
    const spineMid = joint(torso, 0, 0.42, 0);
    const upperSpecs = [
        { w: 0.12, h: 0.46, d: 0.13, c: P.charcoal, y: 0.23, z: 0.06 },
        { w: 0.56, h: 0.13, d: 0.26, c: P.ash, y: 0.44, z: 0 },
        { w: 0.22, h: 0.36, d: 0.15, c: P.cavity, y: 0.22, z: -0.02 },
        // Protruding dorsal spine vertebrae spikes along the hunched back!
        { w: 0.05, h: 0.08, d: 0.12, c: P.ashLight, y: 0.12, z: 0.14, rx: 0.35 },
        { w: 0.05, h: 0.09, d: 0.14, c: P.ashLight, y: 0.26, z: 0.15, rx: 0.35 },
        { w: 0.05, h: 0.09, d: 0.13, c: P.ashLight, y: 0.39, z: 0.14, rx: 0.35 },
    ];
    for (let i = 0; i < 3; i++) {
        const ry = 0.08 + i * 0.12;
        const width = 0.24 + (i === 1 ? 0.06 : 0);
        upperSpecs.push({ w: width, h: 0.046, d: 0.24, c: P.ashLight, x: -width * 0.52, y: ry, z: -0.01, rz: 0.12 }, { w: width, h: 0.046, d: 0.24, c: P.ashLight, x: width * 0.52, y: ry, z: -0.01, rz: -0.12 });
    }
    addLit(spineMid, upperSpecs);
    addGlow(spineMid, [{ w: 0.08, h: 0.34, d: 0.08, c: P.coreGlow, y: 0.22, z: -0.04 }], coreMat);
    // Long eerie neck & Slatted Acoustic Mask Head (with SPLITTING front slat halves!)
    const neck = joint(spineMid, 0, 0.49, -0.02);
    addLit(neck, [{ w: 0.10, h: 0.20, d: 0.10, c: P.charcoal, y: 0.10 }]);
    const head = joint(neck, 0, 0.19, 0);
    addLit(head, [
        { w: 0.32, h: 0.52, d: 0.24, c: P.cavity, y: 0.27, z: 0.02 },
        { w: 0.38, h: 0.06, d: 0.30, c: P.ashDark, y: 0.55, z: 0 },
        { w: 0.28, h: 0.06, d: 0.24, c: P.ashDark, y: 0.01, z: 0 },
        { w: 0.06, h: 0.52, d: 0.22, c: P.ash, x: -0.18, y: 0.27, z: 0.02 },
        { w: 0.06, h: 0.52, d: 0.22, c: P.ash, x: 0.18, y: 0.27, z: 0.02 },
        { w: 0.32, h: 0.50, d: 0.06, c: P.ashDark, x: 0, y: 0.27, z: 0.13 },
    ]);
    // Two articulated front slat halves that physically spread open during shrieks!
    const slatL = joint(head, 0, 0, 0);
    addLit(slatL, [
        { w: 0.065, h: 0.55, d: 0.07, c: P.ashLight, x: -0.155, y: 0.28, z: -0.125 },
        { w: 0.065, h: 0.59, d: 0.08, c: P.ashLight, x: -0.055, y: 0.29, z: -0.138 },
    ]);
    const slatR = joint(head, 0, 0, 0);
    addLit(slatR, [
        { w: 0.065, h: 0.59, d: 0.08, c: P.ashLight, x: 0.055, y: 0.29, z: -0.138 },
        { w: 0.065, h: 0.55, d: 0.07, c: P.ashLight, x: 0.155, y: 0.28, z: -0.125 },
    ]);
    // Three glowing vertical resonance slits behind the slats
    addGlow(head, [
        { w: 0.036, h: 0.38, d: 0.04, c: P.slitGlow, x: -0.105, y: 0.29, z: -0.105 },
        { w: 0.050, h: 0.44, d: 0.05, c: P.slitGlow, x: 0, y: 0.30, z: -0.11 },
        { w: 0.036, h: 0.38, d: 0.04, c: P.slitGlow, x: 0.105, y: 0.29, z: -0.105 },
    ], slitMat);
    // Uneven Clavicles + Overly Long Multi-Jointed Arms + Twitching Clawed Wrists
    function buildArm(side, extraLen) {
        const clav = joint(spineMid, side * 0.26, 0.44, 0);
        const sh = joint(clav, side * 0.09, 0, 0);
        const upperLen = 0.62 + extraLen * 0.5;
        addLit(sh, [
            { w: 0.14, h: 0.14, d: 0.14, c: P.ashDark, y: 0 },
            { w: 0.082, h: upperLen, d: 0.082, c: P.ash, y: -upperLen * 0.5 },
        ]);
        const elbow = joint(sh, 0, -upperLen, 0);
        const foreLen = 0.68 + extraLen * 0.5;
        addLit(elbow, [
            { w: 0.10, h: 0.10, d: 0.10, c: P.charcoal, y: 0 },
            { w: 0.072, h: foreLen, d: 0.072, c: P.ashLight, y: -foreLen * 0.5 },
        ]);
        const wrist = joint(elbow, 0, -foreLen, 0);
        const handSpecs = [{ w: 0.11, h: 0.10, d: 0.08, c: P.ashDark, y: -0.04 }];
        for (let f = 0; f < 4; f++) {
            const fx = (f - 1.5) * 0.038;
            const fl = 0.25 + (f === 1 || f === 2 ? 0.06 : 0);
            handSpecs.push({ w: 0.022, h: fl, d: 0.022, c: P.ashLight, x: fx, y: -0.08 - fl * 0.5, z: -0.025, rx: -0.26 });
        }
        addLit(wrist, handSpecs);
        return { clav, sh, elbow, wrist };
    }
    const armL = buildArm(-1, 0);
    const armR = buildArm(1, 0.18); // noticeably too long!
    // Tall spindly legs
    function buildLeg(side) {
        const hip = joint(pelvis, side * 0.14, -0.04, 0);
        addLit(hip, [{ w: 0.095, h: 0.60, d: 0.095, c: P.ashDark, y: -0.30 }]);
        const knee = joint(hip, 0, -0.60, 0);
        addLit(knee, [
            { w: 0.085, h: 0.58, d: 0.085, c: P.ash, y: -0.29 },
            { w: 0.14, h: 0.07, d: 0.26, c: P.charcoal, y: -0.57, z: -0.06 },
        ]);
        return { hip, knee };
    }
    const legL = buildLeg(-1);
    const legR = buildLeg(1);
    return {
        group,
        legs: [],
        arms: [],
        rig: { pelvis, torso, spineMid, neck, head, slatL, slatR, armL, armR, legL, legR, slitMat, coreMat },
    };
}
/** Pure nightmare-fuel procedural pose solver for the Hollow Listener. */
export function poseHollowListener(rig, st) {
    const pose = st.pose || LISTENER_POSES.watch;
    const t = st.time || 0;
    const move = clamp((st.speed || 0) / 4.2, 0, 1.35);
    const breath = Math.sin(t * 1.7);
    const twHead = twitchPulse(t, 2.4, 0.3);
    const twArm = twitchPulse(t, 3.1, 1.4);
    let pelvisY = 1.18, pelvisRz = 0;
    let torsoRx = 0.08, torsoRy = 0, torsoRz = 0.04;
    let spineMidRx = 0.08, spineMidRz = 0;
    let headRx = 0.06, headRy = 0, headRz = 0.42;
    let slatOpen = 0;
    let clavLY = 0.44, clavRY = 0.44;
    let armLRx = 0.04, armLRz = 0.07, elbowLRx = -0.18, wristLRx = 0, wristLRz = 0;
    let armRRx = 0.10, armRRz = -0.04, elbowRRx = -0.08, wristRRx = 0, wristRRz = 0;
    let legLA = 0, legRA = 0, kneeLA = 0.16, kneeRA = 0.16;
    let slitGlow = 0.65 + 0.18 * Math.sin(t * 2.2);
    if (pose === LISTENER_POSES.watch) {
        // DEAD STILL fog watcher interrupted by sudden violent Jacob's-Ladder head & wrist twitches!
        pelvisY = 1.18;
        torsoRx = 0.06 + breath * 0.015;
        spineMidRx = 0.09 + breath * 0.015;
        clavLY = 0.47; // left shoulder subtly hunched higher
        clavRY = 0.40; // right shoulder dropped dead low
        headRz = 0.44 + twHead * 0.58;
        headRy = twHead * 0.34;
        headRx = 0.06 + Math.abs(twHead) * 0.22;
        slatOpen = Math.abs(twHead) * 0.045;
        armLRx = 0.05;
        armLRz = 0.08 + twArm * 0.18;
        elbowLRx = -0.22;
        wristLRx = twArm * 0.45;
        armRRx = 0.11;
        armRRz = -0.03;
        elbowRRx = -0.06;
        wristRRz = twHead * 0.35;
        slitGlow = 0.58 + 0.22 * Math.sin(t * 2.0) + Math.abs(twHead) * 0.35;
    }
    else if (pose === LISTENER_POSES.stalk) {
        // DISLOCATED SPIDER-LIMP: twisted hunch, jerky lurching step, right claw dragging near ground!
        const stepPh = t * 4.4;
        const lurch = lurchStep(stepPh);
        pelvisY = 0.98 + Math.abs(lurch) * 0.06;
        pelvisRz = -0.11 + lurch * 0.08;
        torsoRx = 0.34;
        torsoRy = -0.18 + lurch * 0.14;
        torsoRz = 0.14;
        spineMidRx = 0.28 + breath * 0.04;
        spineMidRz = -0.16;
        clavLY = 0.49;
        clavRY = 0.36;
        // Head twisted sideways locking toward prey with erratic twitches
        headRx = -0.52 + twHead * 0.22;
        headRz = -0.34 + twHead * 0.45;
        headRy = 0.18 - lurch * 0.08;
        slatOpen = 0.018 + Math.abs(twHead) * 0.035;
        armLRx = -0.65 + lurch * 0.38;
        armLRz = 0.22;
        elbowLRx = -0.72;
        wristLRx = -0.35 + Math.sin(t * 14) * 0.22;
        armRRx = -0.18 - lurch * 0.28;
        armRRz = -0.14;
        elbowRRx = -0.15;
        wristRRx = 0.3 + twArm * 0.5;
        const amp = 0.58 * Math.max(0.55, move);
        legLA = lurch * amp - 0.16;
        legRA = -lurch * amp - 0.06;
        kneeLA = Math.max(0.15, -lurch * amp * 1.15 + 0.34);
        kneeRA = Math.max(0.10, lurch * amp * 0.95 + 0.24);
        slitGlow = 0.48 + 0.18 * Math.sin(t * 4.8);
    }
    else if (pose === LISTENER_POSES.shriek) {
        // BROKEN-MARIONETTE SHRIEK: spine wrenches backward, mask slats SPLIT OPEN exposing blazing core!
        pelvisY = 1.24;
        torsoRx = -0.26;
        spineMidRx = -0.34 + Math.sin(t * 48) * 0.05;
        headRx = -0.58 + Math.sin(t * 58) * 0.12;
        headRz = Math.sin(t * 67) * 0.18;
        headRy = Math.sin(t * 43) * 0.14;
        slatOpen = 0.09 + Math.sin(t * 52) * 0.02;
        clavLY = 0.50;
        clavRY = 0.50;
        armLRx = -0.85;
        armLRz = 0.95 + Math.sin(t * 36) * 0.12;
        elbowLRx = -0.45;
        wristLRx = -0.55 + Math.sin(t * 44) * 0.25;
        armRRx = -0.85;
        armRRz = -0.95 - Math.sin(t * 36) * 0.12;
        elbowRRx = -0.45;
        wristRRx = -0.55 - Math.sin(t * 44) * 0.25;
        slitGlow = 1.0;
    }
    else if (pose === LISTENER_POSES.hunt) {
        // HORRIFYING LOW INSECT GALLOP: body nearly horizontal while head cranks straight UP staring at you!
        const gallopPh = t * 11.2;
        const g = lurchStep(gallopPh);
        pelvisY = 0.80 + Math.abs(Math.sin(gallopPh)) * 0.12;
        pelvisRz = g * 0.14;
        torsoRx = 0.56;
        torsoRy = g * 0.18;
        spineMidRx = 0.34;
        clavLY = 0.48;
        clavRY = 0.42;
        // Head cranks sharply upward so its blazing slits stare right into your face!
        headRx = -0.82 + Math.sin(t * 26) * 0.07;
        headRz = Math.sin(t * 22) * 0.16;
        slatOpen = 0.065 + Math.sin(t * 34) * 0.015;
        armLRx = -1.42 + g * 0.72;
        armLRz = 0.24;
        elbowLRx = -0.55;
        wristLRx = -0.45 + g * 0.4;
        armRRx = -1.42 - g * 0.72;
        armRRz = -0.24;
        elbowRRx = -0.55;
        wristRRx = -0.45 - g * 0.4;
        legLA = g * 0.92 - 0.25;
        legRA = -g * 0.92 - 0.25;
        kneeLA = Math.max(0.2, -g * 1.1 + 0.55);
        kneeRA = Math.max(0.2, g * 1.1 + 0.55);
        slitGlow = 0.92 + 0.08 * Math.sin(t * 32);
    }
    else if (pose === LISTENER_POSES.retreat || pose === LISTENER_POSES.vanish) {
        // VISCERAL FLASHLIGHT BURN RECOIL: convulsing back, both clawed arms slammed over its slatted face!
        const conv = Math.sin(t * 42);
        pelvisY = 1.06;
        torsoRx = -0.18 + conv * 0.04;
        spineMidRx = -0.14;
        headRx = 0.32;
        headRz = -0.28 + conv * 0.15;
        slatOpen = 0;
        armLRx = -2.15 + conv * 0.08;
        armLRz = -0.38;
        elbowLRx = -1.25;
        wristLRx = 0.35;
        armRRx = -2.05 - conv * 0.08;
        armRRz = 0.38;
        elbowRRx = -1.20;
        wristRRx = 0.35;
        const walk = Math.sin(t * 9.5);
        legLA = walk * 0.65;
        legRA = -walk * 0.65;
        kneeLA = Math.max(0.12, -walk * 0.6 + 0.25);
        kneeRA = Math.max(0.12, walk * 0.6 + 0.25);
        slitGlow = 0.18 + Math.max(0, conv) * 0.28;
    }
    rig.pelvis.position.y = pelvisY;
    rig.pelvis.rotation.set(0, 0, pelvisRz);
    rig.torso.rotation.set(torsoRx, torsoRy, torsoRz);
    if (rig.spineMid)
        rig.spineMid.rotation.set(spineMidRx, 0, spineMidRz);
    rig.head.rotation.set(headRx, headRy, headRz);
    // Split front mask slats open during shrieks & spasms!
    if (rig.slatL) {
        rig.slatL.position.x = -slatOpen;
        rig.slatL.rotation.z = slatOpen * 1.8;
    }
    if (rig.slatR) {
        rig.slatR.position.x = slatOpen;
        rig.slatR.rotation.z = -slatOpen * 1.8;
    }
    if (rig.armL.clav)
        rig.armL.clav.position.y = clavLY;
    if (rig.armR.clav)
        rig.armR.clav.position.y = clavRY;
    rig.armL.sh.rotation.set(armLRx, 0, armLRz);
    rig.armL.elbow.rotation.set(elbowLRx, 0, 0);
    if (rig.armL.wrist)
        rig.armL.wrist.rotation.set(wristLRx, 0, wristLRz);
    rig.armR.sh.rotation.set(armRRx, 0, armRRz);
    rig.armR.elbow.rotation.set(elbowRRx, 0, 0);
    if (rig.armR.wrist)
        rig.armR.wrist.rotation.set(wristRRx, 0, wristRRz);
    rig.legL.hip.rotation.set(legLA, 0, 0);
    rig.legL.knee.rotation.set(kneeLA, 0, 0);
    rig.legR.hip.rotation.set(legRA, 0, 0);
    rig.legR.knee.rotation.set(kneeRA, 0, 0);
    if (rig.slitMat?.color) {
        rig.slitMat.color.setRGB(0.32 + slitGlow * 0.65, 0.70 + slitGlow * 0.30, 0.84 + slitGlow * 0.16);
    }
    if (rig.coreMat?.color) {
        const c = 0.25 + slitGlow * 0.65;
        rig.coreMat.color.setRGB(c * 0.45, c * 0.88, c);
    }
}
