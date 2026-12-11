// Generated from wraith-model.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Procedural 3D Model & Uncanny Animations for the Lens Wraith (hollow_echo:lens_wraith — "Espectro da Lente").
// Original floating phantom design:
//   - Hovering tattered charcoal-black shroud (zero legs — 6 long ragged cloth strips swaying out of phase);
//   - Blank pale-grey concave oval face split vertically by a single deep black void tear (no eyes, no mouth);
//   - Head slowly rotates 180 degrees upside-down while watching you;
//   - During `manifest`, the void tear stretches open with cold static glow and the entire body jitters like a corrupted video frame!
import { hash01 } from './math.ts';
import { twitchPulse } from './echo-model.ts';
const P = Object.freeze({
    shroud: 0x16191f,
    shroudMid: 0x242932,
    tatter: 0x0e1116,
    facePale: 0xc2c6cc,
    faceEdge: 0x7e858e,
    voidTear: 0x050608,
    staticGlow: 0x9cf8e4,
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
export function buildLensWraith({ THREE }) {
    const group = new THREE.Group();
    const litMat = new THREE.MeshLambertMaterial({ color: 0xffffff, vertexColors: true });
    const glowMat = new THREE.MeshBasicMaterial({ color: P.staticGlow });
    let seq = 1;
    const vary = (hex) => {
        const k = 0.92 + hash01(++seq * 29) * 0.16;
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
    // Hovering body root (~1.15 blocks above ground — no legs!)
    const body = joint(group, 0, 1.15, 0);
    addLit(body, [
        { w: 0.44, h: 0.85, d: 0.26, c: P.shroud, y: 0.35 },
        { w: 0.56, h: 0.22, d: 0.32, c: P.shroudMid, y: 0.78 }, // draped gaunt cowl shoulders
        { w: 0.34, h: 0.42, d: 0.22, c: P.tatter, y: -0.22 }, // tapered lower shroud
    ]);
    // 6 long hanging tattered shroud strips swaying independently below the torso
    const strips = [];
    const stripCoords = [
        [-0.18, -0.10, 0.82], [0, -0.12, 0.96], [0.18, -0.10, 0.78],
        [-0.16, 0.10, 0.88], [0, 0.12, 0.74], [0.16, 0.10, 0.90],
    ];
    for (const [sx, sz, len] of stripCoords) {
        const st = joint(body, sx, -0.20, sz);
        addLit(st, [{ w: 0.10, h: len, d: 0.04, c: P.tatter, y: -len * 0.5 }]);
        strips.push(st);
    }
    // Blank pale-grey concave oval face with a deep black vertical void tear!
    const head = joint(body, 0, 1.06, -0.02);
    addLit(head, [
        { w: 0.44, h: 0.54, d: 0.42, c: P.shroud, y: 0.08, z: 0.05 }, // dark hood
        { w: 0.34, h: 0.46, d: 0.10, c: P.faceEdge, y: 0.06, z: -0.14 },
        { w: 0.28, h: 0.42, d: 0.08, c: P.facePale, y: 0.06, z: -0.17 }, // smooth blank face
    ]);
    // Central vertical void tear (stretches open horizontally/vertically during manifest!)
    const tear = joint(head, 0, 0.06, -0.215);
    addLit(tear, [{ w: 0.06, h: 0.34, d: 0.03, c: P.voidTear }]);
    const tearCore = new THREE.Mesh(mergeBoxes(THREE, [
        { w: 0.026, h: 0.26, d: 0.02, c: P.staticGlow, z: -0.01 },
    ], false), glowMat);
    tear.add(tearCore);
    // Two impossibly thin elongated floating arms with long pale fingers
    function buildArm(side) {
        const sh = joint(body, side * 0.32, 0.72, 0);
        addLit(sh, [
            { w: 0.065, h: 1.15, d: 0.065, c: P.shroudMid, y: -0.57 },
            { w: 0.025, h: 0.24, d: 0.025, c: P.facePale, x: -0.02, y: -1.24 },
            { w: 0.025, h: 0.28, d: 0.025, c: P.facePale, x: 0.01, y: -1.26 },
            { w: 0.025, h: 0.24, d: 0.025, c: P.facePale, x: 0.035, y: -1.24 },
        ]);
        return sh;
    }
    const armL = buildArm(-1);
    const armR = buildArm(1);
    return { group, legs: [], arms: [], rig: { body, head, tear, tearCore, armL, armR, strips, glowMat } };
}
export function poseLensWraith(rig, st) {
    const pose = st.pose || 'drift';
    const t = st.time || 0;
    const tw = twitchPulse(t, 2.2, 0.5);
    const manifest = pose === 'manifest';
    // Video-frame corruption jitter during manifest!
    const jx = manifest ? (Math.sin(t * 71) > 0.55 ? (Math.sin(t * 113) * 0.14) : 0) : tw * 0.08;
    const jz = manifest ? (Math.cos(t * 63) > 0.6 ? (Math.cos(t * 97) * 0.09) : 0) : 0;
    rig.body.position.set(jx, 1.15 + Math.sin(t * 1.4) * 0.08, jz);
    rig.body.rotation.set(manifest ? 0.16 : 0.05, 0, Math.sin(t * 0.9) * 0.06);
    // Signature creepy upside-down head rotation: slowly twists 180 deg (PI) sideways/inverted!
    const slowInvert = manifest
        ? Math.PI + Math.sin(t * 36) * 0.18
        : (Math.sin(t * 0.45) > 0.3 ? Math.PI * 0.92 : 0.35) + tw * 0.6;
    rig.head.rotation.set(manifest ? -0.15 : 0.04, tw * 0.25, slowInvert);
    // Stretch vertical void tear wide open during manifest
    if (rig.tear?.scale) {
        rig.tear.scale.set(manifest ? 2.4 + Math.sin(t * 48) * 0.5 : 1.0, manifest ? 1.18 : 1.0, 1);
    }
    if (rig.tearCore) {
        rig.tearCore.visible = manifest || Math.abs(tw) > 0.2;
    }
    // Arms drift outstretched during manifest or hang lifelessly
    rig.armL.rotation.set(manifest ? -1.25 + Math.sin(t * 12) * 0.15 : -0.12 + Math.sin(t * 1.5) * 0.08, 0, manifest ? 0.32 : 0.08);
    rig.armR.rotation.set(manifest ? -1.25 - Math.sin(t * 12) * 0.15 : -0.12 - Math.sin(t * 1.5) * 0.08, 0, manifest ? -0.32 : -0.08);
    // Hanging tattered shroud strips writhe asynchronously
    for (let i = 0; i < rig.strips.length; i++) {
        const ph = t * (manifest ? 5.2 : 1.8) + i * 1.3;
        rig.strips[i].rotation.set(Math.sin(ph) * (manifest ? 0.35 : 0.14), 0, Math.cos(ph * 0.8) * (manifest ? 0.25 : 0.1));
    }
}
