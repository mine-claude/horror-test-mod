// Generated from peeker-model.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Procedural 3D Model for the Tree Peeker (hollow_echo:tree_peeker — "Espreitador das Arvores"):
//   - Gnarled bark-dark tall forest entity with crooked antler-twigs sprouting from its shoulders, pale hollow
//     crescent-mask face with two unblinking white pinpoint eyes, and abnormally long spindly tree-gripping arms!
//   - Procedural animations:
//     * `peek_left` / `peek_right`: keeps lower body tucked behind a tree trunk while leaning its spine, neck &
//       watching head 45 deg sideways OUT from behind the bark with one clawed hand gripping the trunk!
//     * `duck_hide`: snaps violently straight back behind the tree trunk the instant the player turns to look!
//     * `dart`: crouched rapid spider-like dash between trees!
import { twitchPulse } from './echo-model.ts';
export function buildTreePeeker(kit) {
    const { THREE } = kit;
    const group = new THREE.Group();
    const barkMat = new THREE.MeshBasicMaterial({ color: 0x1b1714 });
    const darkMat = new THREE.MeshBasicMaterial({ color: 0x0e0c0a });
    const maskMat = new THREE.MeshBasicMaterial({ color: 0xc8c3b8 });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xf0fff8 });
    const box = (w, h, d, mat, x = 0, y = 0, z = 0) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.set(x, y, z);
        return m;
    };
    const facing = new THREE.Group();
    facing.rotation.y = Math.PI; // align +Z sculpted mask face to MineClaude's -Z forward axis
    group.add(facing);
    const pelvis = new THREE.Group();
    pelvis.position.set(0, 1.05, 0);
    facing.add(pelvis);
    // Lean bark-dark torso + spine pivot (leans sharply sideways out from behind tree trunks!)
    const spine = new THREE.Group();
    spine.position.set(0, 0.10, 0);
    spine.add(box(0.32, 0.92, 0.22, barkMat, 0, 0.46, 0));
    // Crooked wooden branch-antlers sprouting asymmetrically from shoulders
    const twigL = box(0.06, 0.48, 0.06, darkMat, -0.22, 0.96, -0.02);
    twigL.rotation.z = 0.42;
    const twigR = box(0.06, 0.56, 0.06, darkMat, 0.22, 1.02, -0.02);
    twigR.rotation.z = -0.36;
    spine.add(twigL, twigR);
    pelvis.add(spine);
    // Elongated neck + pale sunken mask face with unblinking pinpoint eyes
    const head = new THREE.Group();
    head.position.set(0, 0.94, 0.04);
    head.add(box(0.14, 0.22, 0.14, darkMat, 0, 0.10, 0));
    head.add(box(0.28, 0.36, 0.26, darkMat, 0, 0.34, 0));
    head.add(box(0.24, 0.32, 0.05, maskMat, 0, 0.34, 0.125));
    head.add(box(0.06, 0.05, 0.03, darkMat, -0.065, 0.38, 0.15));
    head.add(box(0.06, 0.05, 0.03, darkMat, 0.065, 0.38, 0.15));
    head.add(box(0.024, 0.024, 0.02, eyeMat, -0.065, 0.38, 0.165));
    head.add(box(0.024, 0.024, 0.02, eyeMat, 0.065, 0.38, 0.165));
    spine.add(head);
    // Spindly elongated bark-gripping arms
    function buildArm(side) {
        const sh = new THREE.Group();
        sh.position.set(side * 0.22, 0.84, 0);
        sh.add(box(0.08, 0.68, 0.08, barkMat, 0, -0.34, 0));
        const fore = new THREE.Group();
        fore.position.set(0, -0.68, 0);
        fore.add(box(0.065, 0.68, 0.065, darkMat, 0, -0.34, 0));
        // Long clawed fingers for wrapping around tree trunks!
        for (let f = -1; f <= 1; f++) {
            fore.add(box(0.02, 0.22, 0.02, maskMat, f * 0.028, -0.76, 0.02));
        }
        sh.add(fore);
        spine.add(sh);
        return { sh, fore };
    }
    const armL = buildArm(-1);
    const armR = buildArm(1);
    // Tall dark legs
    const legL = new THREE.Group();
    legL.position.set(-0.12, 1.05, 0);
    legL.add(box(0.11, 1.05, 0.11, barkMat, 0, -0.52, 0));
    facing.add(legL);
    const legR = new THREE.Group();
    legR.position.set(0.12, 1.05, 0);
    legR.add(box(0.11, 1.05, 0.11, barkMat, 0, -0.52, 0));
    facing.add(legR);
    return { group, legs: [], arms: [], rig: { pelvis, spine, head, armL, armR, legL, legR } };
}
export function poseTreePeeker(rig, st) {
    const pose = st.pose || 'peek_right';
    const t = st.time || 0;
    const tw = twitchPulse(t, 2.2, 0.6);
    if (pose === 'peek_left' || pose === 'peek_right') {
        // Lean upper body & staring head sharply sideways OUT from behind the tree trunk while gripping the bark!
        const dir = pose === 'peek_left' ? -1 : 1;
        const breath = Math.sin(t * 1.4) * 0.03;
        rig.pelvis.position.set(dir * 0.18, 1.04, 0);
        rig.spine.rotation.set(0.08, 0, dir * (-0.54 + breath));
        // Head counter-tilts slightly to stare dead level at the player!
        rig.head.rotation.set(-0.08, tw * 0.18, dir * 0.42 + tw * 0.25);
        // Inner arm wraps horizontally gripping the tree trunk; outer arm hangs eerily low
        if (dir > 0) {
            rig.armL.sh.rotation.set(-0.95, 0, 0.65);
            rig.armL.fore.rotation.set(-0.65, 0, 0);
            rig.armR.sh.rotation.set(0.08, 0, -0.25);
            rig.armR.fore.rotation.set(-0.22, 0, 0);
        }
        else {
            rig.armR.sh.rotation.set(-0.95, 0, -0.65);
            rig.armR.fore.rotation.set(-0.65, 0, 0);
            rig.armL.sh.rotation.set(0.08, 0, 0.25);
            rig.armL.fore.rotation.set(-0.22, 0, 0);
        }
        rig.legL.rotation.set(0, 0, 0);
        rig.legR.rotation.set(0, 0, 0);
        return;
    }
    if (pose === 'duck_hide') {
        // Snapped tight and narrow straight behind the tree trunk!
        rig.pelvis.position.set(0, 0.88, 0);
        rig.spine.rotation.set(0.12, 0, 0);
        rig.head.rotation.set(0.28, 0, 0);
        rig.armL.sh.rotation.set(-0.35, 0, 0.18);
        rig.armL.fore.rotation.set(-0.55, 0, 0);
        rig.armR.sh.rotation.set(-0.35, 0, -0.18);
        rig.armR.fore.rotation.set(-0.55, 0, 0);
        rig.legL.rotation.set(-0.22, 0, 0);
        rig.legR.rotation.set(0.22, 0, 0);
        return;
    }
    // 'dart': rapid crouched dash to the next tree trunk!
    const stride = Math.sin(t * 14.0) * 0.75;
    rig.pelvis.position.set(0, 0.84 + Math.abs(stride) * 0.08, 0);
    rig.spine.rotation.set(0.46, 0, Math.sin(t * 14) * 0.08);
    rig.head.rotation.set(-0.38, tw * 0.25, 0);
    rig.armL.sh.rotation.set(-stride * 0.8 - 0.3, 0, 0.14);
    rig.armL.fore.rotation.set(-0.5, 0, 0);
    rig.armR.sh.rotation.set(stride * 0.8 - 0.3, 0, -0.14);
    rig.armR.fore.rotation.set(-0.5, 0, 0);
    rig.legL.rotation.set(stride, 0, 0);
    rig.legR.rotation.set(-stride, 0, 0);
}
