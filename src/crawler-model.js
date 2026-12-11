// Generated from crawler-model.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Procedural 3D Model & Nightmare Animations for the Rib Crawler (hollow_echo:rib_crawler — "Rastejador de Costelas").
// Original horror arachnid anatomy:
//   - Wide, inverted pale-bone & obsidian ribcage thorax with exposed upward-curving ribs;
//   - Six long jagged multi-jointed spider legs (coxa -> high-arching femur -> needle tibia);
//   - Hanging pale skull-pendulum swinging beneath its front rib-maw with ONE tiny staring cold white pinhole eye!
// Poses: crouch (flattened bone-pile ambush), skitter (frantic erratic 6-leg scuttle), lunge (rearing front legs), recoil.
import { clamp, hash01 } from './math.ts';
import { lurchStep, twitchPulse } from './echo-model.ts';
const P = Object.freeze({
    bone: 0xbcb8ac,
    boneDark: 0x7e7a70,
    obsidian: 0x1e2228,
    sinew: 0x3b2a2a,
    cavity: 0x0e1116,
    eyeWhite: 0xeefbff,
    eyeDim: 0x4b6a75,
});
function mergeBoxes(THREE, specs, vertexColors) {
    let vc = 0, ic = 0;
    const geoms = specs.map((s) => {
        const g = new THREE.BoxGeometry(s.w, s.h, s.d);
        const m = new THREE.Matrix4();
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(s.rx ?? 0, s.ry ?? 0, s.rz ?? 0));
        m.compose(new THREE.Vector3(s.x ?? 0, s.y ?? 0, s.z ?? 0), q, new THREE.Vector3(1, 1, 1));
        g.applyMatrix4(m);
        vc += g.attributes.position.count;
        ic += g.index ? g.index.count : g.attributes.position.count;
        return { g, c: s.c };
    });
    const pos = new Float32Array(vc * 3), norm = new Float32Array(vc * 3);
    const col = vertexColors ? new Float32Array(vc * 3) : null;
    const idx = new Uint16Array(ic);
    let vo = 0, io = 0;
    const cObj = new THREE.Color();
    for (const { g, c } of geoms) {
        pos.set(g.attributes.position.array, vo * 3);
        norm.set(g.attributes.normal.array, vo * 3);
        const n = g.attributes.position.count;
        if (col) {
            cObj.setHex(c);
            for (let i = 0; i < n; i++) {
                col[(vo + i) * 3] = cObj.r;
                col[(vo + i) * 3 + 1] = cObj.g;
                col[(vo + i) * 3 + 2] = cObj.b;
            }
        }
        if (g.index) {
            const s = g.index.array;
            for (let i = 0; i < s.length; i++)
                idx[io + i] = s[i] + vo;
            io += s.length;
        }
        else {
            for (let i = 0; i < n; i++)
                idx[io + i] = vo + i;
            io += n;
        }
        vo += n;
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
export function buildRibCrawler({ THREE }) {
    const group = new THREE.Group();
    const litMat = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
    const eyeMat = new THREE.MeshBasicMaterial({ color: P.eyeWhite });
    let seq = 1;
    const vary = (hex) => {
        const k = 0.92 + hash01(++seq * 23) * 0.16;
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
    // Low inverted ribcage thorax
    const body = joint(group, 0, 0.56, 0);
    const bodySpecs = [
        { w: 0.20, h: 0.14, d: 1.05, c: P.obsidian, y: 0, z: 0 }, // central spine keel
        { w: 0.44, h: 0.16, d: 0.78, c: P.cavity, y: 0.10, z: 0.04 }, // dark inner hollow
    ];
    // 5 pairs of exposed pale jagged ribs curving UP & outward like an inverted cage
    for (let i = 0; i < 5; i++) {
        const rz = -0.36 + i * 0.18;
        const span = 0.24 + Math.sin((i / 4) * Math.PI) * 0.14;
        bodySpecs.push({ w: span, h: 0.055, d: 0.06, c: P.bone, x: -span * 0.52, y: 0.06, z: rz, rz: -0.45 }, { w: span, h: 0.055, d: 0.06, c: P.bone, x: span * 0.52, y: 0.06, z: rz, rz: 0.45 }, { w: 0.05, h: 0.28, d: 0.055, c: P.boneDark, x: -span * 0.92, y: 0.22, z: rz, rz: 0.25 }, { w: 0.05, h: 0.28, d: 0.055, c: P.boneDark, x: span * 0.92, y: 0.22, z: rz, rz: -0.25 });
    }
    addLit(body, bodySpecs);
    // Hanging inverted skull-pendulum beneath the front rib-maw (-z = forward)
    const pendulum = joint(body, 0, -0.02, -0.48);
    addLit(pendulum, [
        { w: 0.07, h: 0.22, d: 0.07, c: P.sinew, y: -0.10 },
        { w: 0.28, h: 0.26, d: 0.24, c: P.bone, y: -0.26, z: -0.04 },
        { w: 0.20, h: 0.12, d: 0.16, c: P.cavity, y: -0.27, z: -0.14 }, // deep hollow socket
        // Jagged jaw teeth framing the single staring eye
        { w: 0.04, h: 0.10, d: 0.04, c: P.boneDark, x: -0.10, y: -0.37, z: -0.12 },
        { w: 0.04, h: 0.10, d: 0.04, c: P.boneDark, x: 0.10, y: -0.37, z: -0.12 },
    ]);
    pendulum.add(new THREE.Mesh(mergeBoxes(THREE, [
        { w: 0.065, h: 0.065, d: 0.04, c: P.eyeWhite, x: 0, y: -0.26, z: -0.18 },
    ], false), eyeMat));
    // Six overly long multi-jointed spider legs (3 left, 3 right) arching HIGH over the body!
    const legs = [];
    const legZ = [-0.34, 0.0, 0.34];
    for (let idx = 0; idx < 3; idx++) {
        for (const side of [-1, 1]) {
            const coxa = joint(body, side * 0.22, 0.08, legZ[idx]);
            const femurLen = idx === 0 ? 0.72 : 0.64;
            const femur = joint(coxa, 0, 0, 0);
            addLit(femur, [
                { w: 0.07, h: femurLen, d: 0.07, c: P.obsidian, y: femurLen * 0.5 },
                { w: 0.09, h: 0.09, d: 0.09, c: P.boneDark, y: femurLen }, // bony knee spur
            ]);
            const tibia = joint(femur, 0, femurLen, 0);
            const tibiaLen = idx === 0 ? 0.95 : 0.86;
            addLit(tibia, [
                { w: 0.055, h: tibiaLen * 0.6, d: 0.055, c: P.bone, y: -tibiaLen * 0.3 },
                { w: 0.032, h: tibiaLen * 0.45, d: 0.032, c: P.obsidian, y: -tibiaLen * 0.78 }, // needle claw tip
            ]);
            legs.push({ side, index: idx, coxa, femur, tibia });
        }
    }
    return { group, legs: [], arms: [], rig: { body, pendulum, legs, eyeMat } };
}
export function poseRibCrawler(rig, st) {
    const pose = st.pose || 'crouch';
    const t = st.time || 0;
    const move = clamp((st.speed || 0) / 4.0, 0, 1.5);
    const tw = twitchPulse(t, 1.9, 0.7);
    let bodyY = 0.56, bodyRx = 0, bodyRz = 0;
    let pendRx = 0.15, pendRz = 0;
    let eyeGlow = 0.9;
    if (pose === 'crouch') {
        // Flattened low ambush pile of bones — almost invisible on cave floors!
        bodyY = 0.22;
        bodyRx = 0.04;
        bodyRz = tw * 0.12;
        pendRx = 0.45 + Math.sin(t * 1.4) * 0.04;
        pendRz = tw * 0.45;
        eyeGlow = 0.22 + Math.abs(tw) * 0.45;
    }
    else if (pose === 'lunge') {
        // Rears front rib-maw high in the air with front legs raised to strike!
        bodyY = 0.72;
        bodyRx = -0.58 + Math.sin(t * 28) * 0.06;
        bodyRz = Math.sin(t * 34) * 0.1;
        pendRx = 0.52 + Math.sin(t * 36) * 0.22;
        pendRz = Math.sin(t * 42) * 0.25;
        eyeGlow = 1.0;
    }
    else if (pose === 'recoil') {
        bodyY = 0.46;
        bodyRx = 0.22;
        bodyRz = Math.sin(t * 38) * 0.22;
        pendRx = -0.3 + Math.sin(t * 30) * 0.3;
        eyeGlow = 0.35;
    }
    else {
        // Frantic erratic 6-leg arachnid skitter!
        const fast = Math.max(0.6, move);
        bodyY = 0.54 + Math.abs(Math.sin(t * 15)) * 0.06 * fast;
        bodyRx = 0.12 + Math.sin(t * 11) * 0.07;
        bodyRz = lurchStep(t * 10) * 0.16 * fast;
        pendRx = 0.2 + Math.sin(t * 15) * 0.28 * fast;
        pendRz = Math.cos(t * 13) * 0.36 * fast + tw * 0.4;
        eyeGlow = 0.95;
    }
    rig.body.position.y = bodyY;
    rig.body.rotation.set(bodyRx, 0, bodyRz);
    rig.pendulum.rotation.set(pendRx, 0, pendRz);
    for (const leg of rig.legs) {
        const { side, index, coxa, femur, tibia } = leg;
        // Alternating tripod gait (legs 0+2 on one side sync with leg 1 on the other)
        const tripod = (index % 2 === 0 ? 1 : -1) * side;
        const baseYaw = (index === 0 ? 0.55 : index === 1 ? 0.0 : -0.55) * side;
        if (pose === 'crouch') {
            coxa.rotation.set(0, baseYaw, 0);
            femur.rotation.set(0, 0, side * -1.25);
            tibia.rotation.set(0, 0, side * 1.15);
        }
        else if (pose === 'lunge' && index === 0) {
            // Front two spiked legs reared high overhead!
            coxa.rotation.set(-0.5, baseYaw * 0.5, 0);
            femur.rotation.set(-0.45, 0, side * -0.45 + Math.sin(t * 32) * 0.14);
            tibia.rotation.set(-0.5, 0, side * 0.35);
        }
        else {
            const rate = pose === 'recoil' ? 18 : 15.5;
            const ph = t * rate + (tripod > 0 ? 0 : Math.PI) + index * 0.45;
            const swing = lurchStep(ph) * 0.42;
            const lift = Math.max(0, Math.sin(ph)) * 0.45;
            coxa.rotation.set(0, baseYaw + swing * side, 0);
            femur.rotation.set(0, 0, side * (-0.72 + lift * 0.55));
            tibia.rotation.set(0, 0, side * (0.58 - lift * 0.35));
        }
    }
    if (rig.eyeMat?.color) {
        rig.eyeMat.color.setRGB(0.25 + eyeGlow * 0.72, 0.38 + eyeGlow * 0.62, 0.42 + eyeGlow * 0.58);
    }
}
