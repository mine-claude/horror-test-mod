// Generated from doppelganger-model.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Procedural 3D Model for "O Outro" — The Uncanny Doppelganger (hollow_echo:doppelganger):
//   - Inspired by *It Follows* and *The Mandela Catalogue*:
//     * In `disguise`: stands motionless in the fog with deceptively normal player-like proportions & desaturated clothes;
//     * In `reveal` & `follow`: head snaps ~80 deg sideways, its pale face opens into a stretched hollow black void oval,
//       its arms physically elongate 38% past human length, and it marches steadily straight toward the player with eerie
//       rigid zero-swing arms!
import { twitchPulse } from './echo-model.ts';
export function buildDoppelganger(kit) {
    const { THREE } = kit;
    const group = new THREE.Group();
    const skinMat = new THREE.MeshBasicMaterial({ color: 0xb7b2a8 });
    const shirtMat = new THREE.MeshBasicMaterial({ color: 0x3b4d56 });
    const pantsMat = new THREE.MeshBasicMaterial({ color: 0x262b33 });
    const hairMat = new THREE.MeshBasicMaterial({ color: 0x1c1918 });
    const voidMat = new THREE.MeshBasicMaterial({ color: 0x040507 });
    const box = (w, h, d, mat, x = 0, y = 0, z = 0) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
        m.position.set(x, y, z);
        return m;
    };
    const facing = new THREE.Group();
    facing.rotation.y = Math.PI; // align +Z sculpted face to MineClaude's -Z forward axis
    group.add(facing);
    const body = new THREE.Group();
    body.position.set(0, 0.72, 0);
    facing.add(body);
    // Deceptively player-like torso
    body.add(box(0.50, 0.72, 0.26, shirtMat, 0, 0.36, 0));
    // Head + hair cap + hidden stretched void face that opens on reveal!
    const head = new THREE.Group();
    head.position.set(0, 0.74, 0);
    body.add(head);
    head.add(box(0.46, 0.46, 0.46, skinMat, 0, 0.23, 0));
    head.add(box(0.48, 0.14, 0.48, hairMat, 0, 0.41, -0.01));
    // Subtle normal shadow eyes in disguise that stretch into a horrifying vertical hollow oval on reveal
    const faceVoid = box(0.24, 0.30, 0.04, voidMat, 0, 0.21, 0.222);
    faceVoid.visible = false;
    head.add(faceVoid);
    const eyeL = box(0.08, 0.05, 0.03, voidMat, -0.10, 0.24, 0.222);
    const eyeR = box(0.08, 0.05, 0.03, voidMat, 0.10, 0.24, 0.222);
    head.add(eyeL, eyeR);
    // Arms that physically elongate past knees on reveal!
    const armL = new THREE.Group();
    armL.position.set(-0.36, 0.68, 0);
    armL.add(box(0.20, 0.26, 0.22, shirtMat, 0, -0.13, 0));
    armL.add(box(0.18, 0.46, 0.18, skinMat, 0, -0.49, 0));
    body.add(armL);
    const armR = new THREE.Group();
    armR.position.set(0.36, 0.68, 0);
    armR.add(box(0.20, 0.26, 0.22, shirtMat, 0, -0.13, 0));
    armR.add(box(0.18, 0.46, 0.18, skinMat, 0, -0.49, 0));
    body.add(armR);
    // Legs
    const legL = new THREE.Group();
    legL.position.set(-0.13, 0.72, 0);
    legL.add(box(0.22, 0.72, 0.24, pantsMat, 0, -0.36, 0));
    facing.add(legL);
    const legR = new THREE.Group();
    legR.position.set(0.13, 0.72, 0);
    legR.add(box(0.22, 0.72, 0.24, pantsMat, 0, -0.36, 0));
    facing.add(legR);
    return { group, legs: [], arms: [], rig: { body, head, faceVoid, eyeL, eyeR, armL, armR, legL, legR } };
}
export function poseDoppelganger(rig, st) {
    const pose = st.pose || 'disguise';
    const t = st.time || 0;
    const tw = twitchPulse(t, 2.3, 0.9);
    const revealed = pose === 'reveal' || pose === 'follow';
    if (rig.faceVoid)
        rig.faceVoid.visible = revealed;
    if (rig.eyeL)
        rig.eyeL.visible = !revealed;
    if (rig.eyeR)
        rig.eyeR.visible = !revealed;
    if (!revealed) {
        // Eerily normal motionless silhouette standing in the fog
        rig.body.position.set(0, 0.72, 0);
        rig.body.rotation.set(0, 0, 0);
        rig.head.rotation.set(0.02, Math.sin(t * 0.4) * 0.04, 0);
        if (rig.armL.scale)
            rig.armL.scale.set(1, 1, 1);
        if (rig.armR.scale)
            rig.armR.scale.set(1, 1, 1);
        rig.armL.rotation.set(0, 0, 0.03);
        rig.armR.rotation.set(0, 0, -0.03);
        rig.legL.rotation.set(0, 0, 0);
        rig.legR.rotation.set(0, 0, 0);
        return;
    }
    // Uncanny reveal & relentless *It Follows* march: head snapped ~80 deg sideways, arms stretched unnaturally long!
    const step = pose === 'follow' ? Math.sin(t * 4.2) * 0.48 : 0;
    rig.body.position.set(0, 0.74 + Math.abs(step) * 0.03, 0);
    rig.body.rotation.set(0.08, 0, tw * 0.05);
    const headSnap = (pose === 'reveal' ? 1.32 : 1.18) + tw * 0.35;
    rig.head.rotation.set(-0.14, tw * 0.22, headSnap);
    if (rig.faceVoid?.scale) {
        rig.faceVoid.scale.set(1.05 + Math.abs(tw) * 0.25, 1.28 + Math.sin(t * 14) * 0.1, 1);
    }
    // Arms elongate 38% past human length and hang dead stiff while marching (zero natural arm swing!)
    if (rig.armL.scale)
        rig.armL.scale.set(0.86, 1.38, 0.86);
    if (rig.armR.scale)
        rig.armR.scale.set(0.86, 1.38, 0.86);
    rig.armL.rotation.set(-0.08 + tw * 0.12, 0, 0.06);
    rig.armR.rotation.set(-0.08 - tw * 0.12, 0, -0.06);
    rig.legL.rotation.set(step, 0, 0);
    rig.legR.rotation.set(-step, 0, 0);
}
