// Generated from item-models.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Sculpted 3D item models for every Hollow Echo item (hand, inventory icon, ground drop) via ctx.render.itemModel.
//   - Field Flashlight: rugged cylindrical dark metal body, knurled grip rings, flared reflector head, glass lens,
//     bright glowing LED emitter, yellow battery indicator strip, and red tactical switch;
//   - Field Recorder / EMF: handheld black-metal deck with telescopic antenna, glowing cyan waveform screen,
//     two recessed tape reels, red REC LED, and tactile buttons;
//   - Resonance Shard: jagged pale ash-stone faceted crystal with glowing cyan vertical fissure;
//   - Expedition Tape: analog cassette shell with red header label, clear tape window, and dual white spools.
import { sharedModel, hex, tone } from './sculpt.ts';
import { ITEM } from './constants.ts';
const sculpted = (key, build, opts = {}) => ({
    build({ THREE, context }) {
        const group = sharedModel(THREE, `hollow_echo:${key}`, build, { transform: opts.transform });
        if (context !== 'hand' || !opts.handScale)
            return group;
        group.scale.setScalar(opts.handScale);
        const root = new THREE.Group();
        root.add(group);
        return root;
    },
});
const flashlightModel = sculpted('flashlight', (s, glass) => {
    const body = hex('#2c333b'), grip = hex('#1c2127'), ring = hex('#4b5560');
    const bezel = hex('#3d4650'), refl = hex('#c8dce8'), led = hex('#fff7dc');
    const batt = hex('#e8be42'), sw = hex('#c93a32'), lens = hex('#d8f4ff');
    // Cylindrical handle & knurled grip along +y (pointed forward in hand!)
    s.lathe([[0.11, -0.44], [0.125, -0.40], [0.125, 0.08], [0.115, 0.12]], 10, body, 0, 0, 0, { gloss: 0.45 });
    // Grip rings
    for (const y of [-0.32, -0.22, -0.12, -0.02]) {
        s.lathe([[0.132, y - 0.025], [0.135, y], [0.132, y + 0.025]], 10, grip, 0, 0, 0, { gloss: 0.2 });
    }
    // Tail cap ring
    s.lathe([[0.10, -0.46], [0.132, -0.44], [0.132, -0.40]], 10, ring, 0, 0, 0, { gloss: 0.6 });
    // Flared tactical reflector head
    s.lathe([[0.125, 0.08], [0.21, 0.22], [0.225, 0.36], [0.19, 0.38]], 10, bezel, 0, 0, 0, { gloss: 0.55 });
    // Inner shiny reflector cup & bright emissive LED core
    s.lathe([[0.05, 0.20], [0.16, 0.35], [0.18, 0.36]], 10, refl, 0, 0, 0, { gloss: 0.85, shade: 1.2 });
    s.lathe([[0.06, 0.24], [0.08, 0.28], [0, 0.30]], 8, led, 0, 0, 0, { shade: 1.55 });
    // Front translucent glass lens
    glass.lathe([[0.185, 0.36], [0.185, 0.39], [0, 0.40]], 10, lens, 0, 0, 0, { shade: 1.3 });
    // Side tactical red power switch & yellow battery strip
    s.box(0.06, 0.11, 0.05, sw, 0, 0.05, 0.135, { gloss: 0.3 });
    s.box(0.04, 0.14, 0.025, batt, 0, -0.14, 0.13, { shade: 1.25 });
}, { transform: (g) => g.rotateX(Math.PI / 2.6).rotateZ(-0.22), handScale: 0.92 });
const recorderModel = sculpted('field_recorder', (s, glass) => {
    const shell = hex('#2c3239'), dark = hex('#181d22'), metal = hex('#6e7882');
    const screen = hex('#0c1a22'), wave = hex('#88f4ff'), red = hex('#e03b3b');
    const reel = hex('#d9d4c7'), btn = hex('#4a545e');
    // Rugged handheld cassette/EMF chassis
    s.box(0.46, 0.68, 0.18, shell, 0, -0.06, 0, { gloss: 0.3 });
    s.box(0.49, 0.06, 0.20, dark, 0, -0.38, 0); // rubber bumper bottom
    s.box(0.49, 0.06, 0.20, dark, 0, 0.26, 0); // rubber bumper top
    // Telescopic metal antenna on top-left
    s.rod([-0.15, 0.28, -0.02], [-0.15, 0.62, -0.02], 0.022, metal, { gloss: 0.8 });
    s.box(0.05, 0.05, 0.05, red, -0.15, 0.63, -0.02, { shade: 1.3 }); // antenna tip
    // Glowing cyan acoustic signal screen
    s.box(0.36, 0.20, 0.025, screen, 0, 0.10, 0.095);
    for (let i = 0; i < 6; i++) {
        const bh = [0.04, 0.11, 0.15, 0.08, 0.13, 0.05][i];
        s.box(0.036, bh, 0.015, wave, -0.125 + i * 0.05, 0.04 + bh * 0.5, 0.112, { shade: 1.5 });
    }
    glass.box(0.36, 0.20, 0.012, hex('#a8f4ff'), 0, 0.10, 0.116, { shade: 1.2 });
    // Cassette deck window with two visible spools
    s.box(0.36, 0.17, 0.02, dark, 0, -0.14, 0.095);
    s.lathe([[0.055, -0.015], [0.055, 0.015], [0, 0.015]], 8, reel, -0.09, -0.14, 0.105, { rot: [Math.PI / 2, 0, 0] });
    s.lathe([[0.055, -0.015], [0.055, 0.015], [0, 0.015]], 8, reel, 0.09, -0.14, 0.105, { rot: [Math.PI / 2, 0, 0] });
    // Red REC button & playback keys
    s.box(0.07, 0.06, 0.04, red, -0.13, -0.29, 0.10, { shade: 1.25 });
    s.box(0.07, 0.06, 0.04, btn, -0.03, -0.29, 0.10);
    s.box(0.07, 0.06, 0.04, btn, 0.07, -0.29, 0.10);
    s.box(0.05, 0.05, 0.03, red, 0.15, 0.22, 0.10, { shade: 1.5 }); // LED dot
}, { transform: (g) => g.rotateY(0.45).rotateX(0.22), handScale: 0.82 });
const shardModel = sculpted('resonance_shard', (s, glass) => {
    const stone = hex('#88929b'), light = hex('#bcc6d0'), dark = hex('#3d464f');
    const glow = hex('#9af6ff');
    // Faceted vertical crystal obelisk shard
    s.lathe([[0, -0.44], [0.16, -0.22], [0.22, 0.05], [0.14, 0.28], [0, 0.46]], 5, stone, 0, 0, 0, { twist: 0.22, gloss: 0.35 });
    s.box(0.08, 0.56, 0.14, light, -0.09, 0.02, 0.03, { rot: [0.08, 0.2, 0.12] });
    s.box(0.07, 0.42, 0.12, dark, 0.10, -0.05, -0.04, { rot: [-0.06, -0.3, -0.1] });
    // Glowing cyan vertical resonance fissure
    glass.box(0.055, 0.64, 0.24, glow, 0, 0.02, 0, { shade: 1.6 });
}, { transform: (g) => g.rotateZ(-0.25).rotateY(0.4), handScale: 0.78 });
const tapeModel = sculpted('field_tape', (s) => {
    const shell = hex('#242930'), label = hex('#9e2b2b'), paper = hex('#e4dfd4');
    const spool = hex('#d8d8d8'), dark = hex('#12161b');
    s.box(0.66, 0.42, 0.10, shell, 0, 0, 0, { gloss: 0.25 });
    s.box(0.56, 0.12, 0.11, label, 0, 0.11, 0);
    s.box(0.48, 0.05, 0.116, paper, 0, 0.11, 0);
    s.box(0.42, 0.14, 0.108, dark, 0, -0.04, 0);
    s.lathe([[0.055, -0.06], [0.055, 0.06], [0, 0.06]], 8, spool, -0.11, -0.04, 0, { rot: [Math.PI / 2, 0, 0] });
    s.lathe([[0.055, -0.06], [0.055, 0.06], [0, 0.06]], 8, spool, 0.11, -0.04, 0, { rot: [Math.PI / 2, 0, 0] });
    s.box(0.46, 0.07, 0.12, tone(shell, 0.75), 0, -0.18, 0);
}, { transform: (g) => g.rotateY(0.4).rotateX(0.3), handScale: 0.75 });
const camcorderModel = sculpted('camcorder', (s, glass) => {
    const body = hex('#242a31'), dark = hex('#15191e'), metal = hex('#525d68');
    const screen = hex('#112a22'), glow = hex('#6effb8'), red = hex('#e03b3b'), lens = hex('#88d8e8');
    // Main camcorder body box along z (lens faces forward!)
    s.box(0.34, 0.32, 0.62, body, 0, -0.02, 0, { gloss: 0.35 });
    // Top carry handle arch + directional shotgun mic
    s.box(0.12, 0.06, 0.44, dark, 0, 0.24, -0.02);
    s.box(0.10, 0.12, 0.08, dark, 0, 0.16, 0.16);
    s.box(0.10, 0.12, 0.08, dark, 0, 0.16, -0.20);
    s.lathe([[0.055, -0.14], [0.055, 0.14], [0, 0.14]], 8, metal, 0, 0.30, 0.12, { rot: [Math.PI / 2, 0, 0], gloss: 0.6 });
    // Protruding wide-angle lens barrel & hood up front (+z)
    s.lathe([[0.13, 0], [0.15, 0.14], [0.16, 0.18], [0.13, 0.18]], 10, dark, 0, -0.02, 0.31, { rot: [Math.PI / 2, 0, 0], gloss: 0.55 });
    glass.lathe([[0.115, 0.14], [0.115, 0.17], [0, 0.175]], 10, lens, 0, -0.02, 0.31, { rot: [Math.PI / 2, 0, 0], shade: 1.35 });
    // Rear rubber eyepiece viewfinder (-z)
    s.box(0.16, 0.14, 0.14, dark, 0, 0.04, -0.35);
    // Flip-out side LCD screen on the left (-x) glowing green night-vision tint!
    s.box(0.04, 0.24, 0.30, dark, -0.24, -0.02, -0.04, { rot: [0, 0.35, 0] });
    s.box(0.02, 0.19, 0.24, screen, -0.255, -0.02, -0.04, { rot: [0, 0.35, 0] });
    glass.box(0.015, 0.17, 0.22, glow, -0.262, -0.02, -0.04, { rot: [0, 0.35, 0], shade: 1.4 });
    // Glowing red REC indicator LED & battery pack
    s.box(0.05, 0.05, 0.04, red, 0.14, 0.10, 0.28, { shade: 1.55 });
    s.box(0.24, 0.18, 0.10, metal, 0, -0.06, -0.33, { gloss: 0.4 });
}, { transform: (g) => g.rotateY(0.55).rotateX(0.18), handScale: 0.85 });
export function registerHollowItemModels(ctx) {
    if (!ctx.render?.itemModel)
        return;
    ctx.render.itemModel(ITEM.flashlight, flashlightModel);
    ctx.render.itemModel(ITEM.camcorder, camcorderModel);
    ctx.render.itemModel(ITEM.recorder, recorderModel);
    ctx.render.itemModel(ITEM.shard, shardModel);
    ctx.render.itemModel(ITEM.tape, tapeModel);
}
