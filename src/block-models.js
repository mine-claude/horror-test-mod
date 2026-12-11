// Generated from block-models.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Declared 3D block models (BlockType.model + geometry) for Hollow Echo.
// Every mod block is a sculpted 3D shape — zero plain cubes!
//   - snuffed_torch: slim charred wooden torch stick with cold ash head (non-solid, tiny hitbox);
//   - resonance_monolith: tall (~1.75 block, y=0..28) carved ash-stone obelisk with stepped plinth, 4 fluted
//     corner ribs, recessed dark hollow cavity, crown frame, and emissive vertical resonance core (plus a
//     living floating anomaly rendered on top via BlockEntityRenderer in anomaly-render.ts);
//   - acoustic_ward: sculpted forged-iron & brass cage lantern with pedestal, 4 corner bars, sloped roof cap,
//     hanging ring, and warm emissive amber core.
const px = (n) => n / 16;
export const SNUFFED_TORCH_GEOMETRY = {
    model: [[px(6), 0, px(6), px(10), px(12), px(10)]],
    collision: [],
    selection: [[px(5), 0, px(5), px(11), px(12), px(11)]],
    occlusion: [],
};
export const SNUFFED_TORCH_MODEL = {
    textures: {
        wood: 'hollow_echo:charred_wood',
        ash: 'hollow_echo:cold_ash',
    },
    elements: [
        // Slim charred wooden shaft
        { from: [7, 0, 7], to: [9, 9.5, 9], faces: { all: { texture: '#wood' } } },
        // Slightly flared blackened coal & cold grey ash head
        { from: [6.6, 9, 6.6], to: [9.4, 11.2, 9.4], faces: { all: { texture: '#ash' } } },
        { from: [7.2, 11.2, 7.2], to: [8.8, 12.1, 8.8], faces: { all: { texture: '#ash' } } },
    ],
};
export const MONOLITH_GEOMETRY = {
    model: [[px(2), 0, px(2), px(14), 1, px(14)]],
    collision: [[px(2), 0, px(2), px(14), 1, px(14)]],
    selection: [[px(2), 0, px(2), px(14), 1, px(14)]],
    occlusion: [],
};
export const MONOLITH_MODEL = {
    textures: {
        stone: 'hollow_echo:ash_stone',
        dark: 'hollow_echo:void_stone',
        slit: 'hollow_echo:slit_cyan',
    },
    elements: [
        // Wide weathered stepped stone plinth
        { from: [1, 0, 1], to: [15, 2.5, 15], faces: { all: { texture: '#stone' } } },
        { from: [2.5, 2.5, 2.5], to: [13.5, 4.5, 13.5], faces: { all: { texture: '#dark' } } },
        // Four tall fluted ash-stone corner pillars framing the hollow acoustic shaft (rises to y=26 -> 1.625 blocks!)
        { from: [3, 4.5, 3], to: [5.5, 25.5, 5.5], faces: { all: { texture: '#stone' } } },
        { from: [10.5, 4.5, 3], to: [13, 25.5, 5.5], faces: { all: { texture: '#stone' } } },
        { from: [3, 4.5, 10.5], to: [5.5, 25.5, 13], faces: { all: { texture: '#stone' } } },
        { from: [10.5, 4.5, 10.5], to: [13, 25.5, 13], faces: { all: { texture: '#stone' } } },
        // Carved vertical central slats on each face (echoing the Hollow Listener's mask!)
        { from: [7.2, 5.5, 3.2], to: [8.8, 24.5, 4.6], faces: { all: { texture: '#stone' } } },
        { from: [7.2, 5.5, 11.4], to: [8.8, 24.5, 12.8], faces: { all: { texture: '#stone' } } },
        { from: [3.2, 5.5, 7.2], to: [4.6, 24.5, 8.8], faces: { all: { texture: '#stone' } } },
        { from: [11.4, 5.5, 7.2], to: [12.8, 24.5, 8.8], faces: { all: { texture: '#stone' } } },
        // Dark recessed inner acoustic core
        { from: [5.6, 4.5, 5.6], to: [10.4, 24, 10.4], faces: { all: { texture: '#dark' } } },
        // Emissive vertical resonance slits glowing cold cyan inside the cage
        { from: [6.4, 7, 5.2], to: [7.0, 22, 10.8], faces: { all: { texture: '#slit', emissive: true } } },
        { from: [9.0, 7, 5.2], to: [9.6, 22, 10.8], faces: { all: { texture: '#slit', emissive: true } } },
        { from: [5.2, 7, 6.4], to: [10.8, 22, 7.0], faces: { all: { texture: '#slit', emissive: true } } },
        { from: [5.2, 7, 9.0], to: [10.8, 22, 9.6], faces: { all: { texture: '#slit', emissive: true } } },
        // Fractured crown prongs at the top
        { from: [2.5, 25.5, 2.5], to: [6, 28, 6], faces: { all: { texture: '#stone' } } },
        { from: [10, 25.5, 2.5], to: [13.5, 28, 6], faces: { all: { texture: '#stone' } } },
        { from: [2.5, 25.5, 10], to: [6, 28, 13.5], faces: { all: { texture: '#stone' } } },
        { from: [10, 25.5, 10], to: [13.5, 28, 13.5], faces: { all: { texture: '#stone' } } },
    ],
};
export const WARD_GEOMETRY = {
    model: [[px(3), 0, px(3), px(13), px(15), px(13)]],
    collision: [[px(3), 0, px(3), px(13), px(15), px(13)]],
    selection: [[px(3), 0, px(3), px(13), px(16), px(13)]],
    occlusion: [],
};
export const WARD_MODEL = {
    textures: {
        iron: 'hollow_echo:ward_iron',
        brass: 'hollow_echo:ward_brass',
        amber: 'hollow_echo:ward_amber',
    },
    elements: [
        // Heavy forged-iron base & brass trim ring
        { from: [3, 0, 3], to: [13, 2, 13], faces: { all: { texture: '#iron' } } },
        { from: [4, 2, 4], to: [12, 3.2, 12], faces: { all: { texture: '#brass' } } },
        // 4 corner cage bars
        { from: [4, 3.2, 4], to: [5.4, 11.2, 5.4], faces: { all: { texture: '#iron' } } },
        { from: [10.6, 3.2, 4], to: [12, 11.2, 5.4], faces: { all: { texture: '#iron' } } },
        { from: [4, 3.2, 10.6], to: [5.4, 11.2, 12], faces: { all: { texture: '#iron' } } },
        { from: [10.6, 3.2, 10.6], to: [12, 11.2, 12], faces: { all: { texture: '#iron' } } },
        // Warm emissive amber lantern glass core
        { from: [5.6, 3.6, 5.6], to: [10.4, 10.8, 10.4], faces: { all: { texture: '#amber', emissive: true } } },
        // Top brass collar, sloped iron cap, and top ring
        { from: [4, 11.2, 4], to: [12, 12.4, 12], faces: { all: { texture: '#brass' } } },
        { from: [3, 12.4, 3], to: [13, 13.8, 13], faces: { all: { texture: '#iron' } } },
        { from: [5.5, 13.8, 5.5], to: [10.5, 14.9, 10.5], faces: { all: { texture: '#iron' } } },
        { from: [7, 14.9, 7], to: [9, 16, 9], faces: { all: { texture: '#brass' } } },
    ],
};
// Thin eerie layer of cold pale ritual ash covering the floor of anomaly sites
export const RITUAL_ASH_GEOMETRY = {
    model: [[0, 0, 0, 1, px(1.5), 1]],
    collision: [],
    selection: [[0, 0, 0, 1, px(2), 1]],
    occlusion: [],
};
export const RITUAL_ASH_MODEL = {
    textures: {
        ash: 'hollow_echo:cold_ash',
        dark: 'hollow_echo:void_stone',
    },
    elements: [
        { from: [0, 0, 0], to: [16, 1.0, 16], faces: { all: { texture: '#ash' } } },
        { from: [2, 1.0, 2], to: [14, 1.6, 14], faces: { all: { texture: '#ash' } } },
        { from: [5, 1.4, 5], to: [11, 1.8, 11], faces: { all: { texture: '#dark' } } },
    ],
};
// Sculpted 3D fluted & cracked ash-stone column for Listening Sites and eerie ruins
export const FRACTURED_PILLAR_GEOMETRY = {
    model: [[px(2.5), 0, px(2.5), px(13.5), 1, px(13.5)]],
    collision: [[px(2.5), 0, px(2.5), px(13.5), 1, px(13.5)]],
    selection: [[px(2.5), 0, px(2.5), px(13.5), 1, px(13.5)]],
    occlusion: [],
};
export const FRACTURED_PILLAR_MODEL = {
    textures: {
        stone: 'hollow_echo:ash_stone',
        dark: 'hollow_echo:void_stone',
    },
    elements: [
        // Stepped plinth base & top cap
        { from: [2, 0, 2], to: [14, 2.5, 14], faces: { all: { texture: '#stone' } } },
        { from: [2, 13.5, 2], to: [14, 16, 14], faces: { all: { texture: '#stone' } } },
        // Recessed dark core (shows through the fluted cracks!)
        { from: [4.2, 2.5, 4.2], to: [11.8, 13.5, 11.8], faces: { all: { texture: '#dark' } } },
        // Four protruding weathered stone flutes
        { from: [3.2, 2.5, 3.2], to: [6.4, 13.5, 6.4], faces: { all: { texture: '#stone' } } },
        { from: [9.6, 2.5, 3.2], to: [12.8, 13.5, 6.4], faces: { all: { texture: '#stone' } } },
        { from: [3.2, 2.5, 9.6], to: [6.4, 13.5, 12.8], faces: { all: { texture: '#stone' } } },
        { from: [9.6, 2.5, 9.6], to: [12.8, 13.5, 12.8], faces: { all: { texture: '#stone' } } },
    ],
};
// Blair-Witch-style precariously stacked 3D weathered stone cairn with a cold glowing fissure stone
export const CAIRN_GEOMETRY = {
    model: [[px(3), 0, px(3), px(13), px(15), px(13)]],
    collision: [[px(4), 0, px(4), px(12), px(14), px(12)]],
    selection: [[px(3), 0, px(3), px(13), px(15), px(13)]],
    occlusion: [],
};
export const CAIRN_MODEL = {
    textures: {
        stone: 'hollow_echo:ash_stone',
        dark: 'hollow_echo:void_stone',
        slit: 'hollow_echo:slit_cyan',
    },
    elements: [
        // Wide flat foundation slab
        { from: [2.5, 0, 3], to: [13.5, 3, 13], rotation: { axis: 'y', angle: 8, origin: [8, 1.5, 8] }, faces: { all: { texture: '#stone' } } },
        // Second tilted flat river stone
        { from: [3.6, 3, 4], to: [12.4, 5.8, 12], rotation: { axis: 'y', angle: -18, origin: [8, 4.4, 8] }, faces: { all: { texture: '#dark' } } },
        // Third off-center balancing slab
        { from: [4.6, 5.8, 4.8], to: [11.6, 8.4, 11.2], rotation: { axis: 'y', angle: 24, origin: [8, 7.1, 8] }, faces: { all: { texture: '#stone' } } },
        // Tiny glowing cyan resonance shard wedged precariously between the top stones!
        { from: [6.8, 8.2, 6.8], to: [9.2, 9.6, 9.2], faces: { all: { texture: '#slit', emissive: true } } },
        // Fourth small slanted stone
        { from: [5.4, 9.4, 5.6], to: [10.6, 11.8, 10.4], rotation: { axis: 'y', angle: -12, origin: [8, 10.6, 8] }, faces: { all: { texture: '#stone' } } },
        // Top sharp balanced pebble
        { from: [6.6, 11.8, 6.8], to: [9.4, 14.4, 9.2], rotation: { axis: 'z', angle: 10, origin: [8, 13, 8] }, faces: { all: { texture: '#dark' } } },
    ],
};
// Sculpted 3D Cursed Bone Pile: crossed bleached femurs, arched ribs & weathered tilted skull
export const BONE_PILE_GEOMETRY = {
    model: [[px(1), 0, px(1), px(15), px(8), px(15)]],
    collision: [],
    selection: [[px(1), 0, px(1), px(15), px(8), px(15)]],
    occlusion: [],
};
export const BONE_PILE_MODEL = {
    textures: {
        bone: 'hollow_echo:old_bone',
        dark: 'hollow_echo:void_stone',
        ash: 'hollow_echo:cold_ash',
    },
    elements: [
        // Ashy bone dust bed
        { from: [1, 0, 1], to: [15, 0.8, 15], faces: { all: { texture: '#ash' } } },
        // Crossed bleached femurs
        { from: [2, 0.8, 6.5], to: [14, 2.4, 8.3], rotation: { axis: 'y', angle: 26, origin: [8, 1.6, 8] }, faces: { all: { texture: '#bone' } } },
        { from: [2.5, 1.4, 7.2], to: [13.5, 3.0, 9.0], rotation: { axis: 'y', angle: -34, origin: [8, 2.2, 8] }, faces: { all: { texture: '#bone' } } },
        // Protruding arched ribs
        { from: [3.2, 1.5, 3.2], to: [4.6, 5.2, 4.6], rotation: { axis: 'z', angle: -24, origin: [4, 2, 4] }, faces: { all: { texture: '#bone' } } },
        { from: [5.4, 1.5, 2.8], to: [6.8, 5.6, 4.2], rotation: { axis: 'z', angle: -18, origin: [6, 2, 3.5] }, faces: { all: { texture: '#bone' } } },
        { from: [11.2, 1.4, 10.6], to: [12.6, 4.8, 12.0], rotation: { axis: 'z', angle: 28, origin: [12, 2, 11.3] }, faces: { all: { texture: '#bone' } } },
        // Tilted weathered skull resting atop the bone heap with dark hollow eye sockets
        { from: [6.2, 2.4, 6.4], to: [11.2, 7.4, 11.2], rotation: { axis: 'y', angle: 18, origin: [8.7, 4.9, 8.8] }, faces: { all: { texture: '#bone' } } },
        { from: [7.1, 4.2, 10.8], to: [8.4, 5.7, 11.5], rotation: { axis: 'y', angle: 18, origin: [8.7, 4.9, 8.8] }, faces: { all: { texture: '#dark' } } },
        { from: [9.2, 4.2, 10.8], to: [10.5, 5.7, 11.5], rotation: { axis: 'y', angle: 18, origin: [8.7, 4.9, 8.8] }, faces: { all: { texture: '#dark' } } },
    ],
};
// Sculpted 3D Cursed Scarecrow base post (animated burlap rags, arms & player-tracking head live in ScarecrowRenderer!)
export const SCARECROW_GEOMETRY = {
    model: [[px(4), 0, px(4), px(12), 1, px(12)]],
    collision: [[px(6), 0, px(6), px(10), 1, px(10)]],
    selection: [[px(3), 0, px(3), px(13), 1, px(13)]],
    occlusion: [],
};
export const SCARECROW_MODEL = {
    textures: {
        wood: 'hollow_echo:charred_wood',
        burlap: 'hollow_echo:burlap_cloth',
    },
    elements: [
        // Tall rotting central stake rising above the 1.875-block cornfield!
        { from: [6.8, 0, 6.8], to: [9.2, 31, 9.2], faces: { all: { texture: '#wood' } } },
        // Wide crooked crossbar for outstretched arms (high above corn leaves)
        { from: [-6, 22.5, 7.1], to: [22, 24.7, 8.9], rotation: { axis: 'z', angle: 5, origin: [8, 23.6, 8] }, faces: { all: { texture: '#wood' } } },
        // Tattered dark burlap coat wrapped around torso
        { from: [4.8, 12.5, 5.2], to: [11.2, 25.0, 10.8], faces: { all: { texture: '#burlap' } } },
    ],
};
// Sculpted 3D Cursed Bone Totem (dangling bone chimes & skull animated live in TotemRenderer!)
export const TOTEM_GEOMETRY = {
    model: [[px(5), 0, px(5), px(11), 1, px(11)]],
    collision: [[px(6), 0, px(6), px(10), 1, px(10)]],
    selection: [[px(4), 0, px(4), px(12), 1, px(12)]],
    occlusion: [],
};
export const TOTEM_MODEL = {
    textures: {
        wood: 'hollow_echo:charred_wood',
        bone: 'hollow_echo:old_bone',
        blood: 'hollow_echo:blood_rust',
    },
    elements: [
        // Charred twisted ritual stake & angled twig crossbar
        { from: [6.8, 0, 6.8], to: [9.2, 24, 9.2], faces: { all: { texture: '#wood' } } },
        { from: [1, 18, 7.3], to: [15, 19.6, 8.7], rotation: { axis: 'z', angle: -9, origin: [8, 18.8, 8] }, faces: { all: { texture: '#wood' } } },
        // Ritual blood-stained lashings & lashed bone cross-shards
        { from: [6.2, 17.5, 6.2], to: [9.8, 20.2, 9.8], faces: { all: { texture: '#blood' } } },
        { from: [6.5, 24, 6.5], to: [9.5, 27.5, 9.5], faces: { all: { texture: '#bone' } } },
    ],
};
// Sculpted 3D Tall Cursed Corn (y=0..30 = 1.875 blocks tall — rises above eye height! Walk-through non-solid!)
export const TALL_CORN_GEOMETRY = {
    model: [[px(1), 0, px(1), px(15), 1, px(15)]],
    collision: [],
    selection: [[px(1), 0, px(1), px(15), 1, px(15)]],
    occlusion: [],
};
export const TALL_CORN_MODEL = {
    textures: {
        stalk: 'hollow_echo:corn_stalk',
        leaf: 'hollow_echo:corn_leaf',
        cob: 'hollow_echo:corn_cob',
    },
    elements: [
        // Three clustered tall dry corn stalks at varied heights (up to y=30!)
        { from: [3.2, 0, 3.6], to: [5.0, 29, 5.4], faces: { all: { texture: '#stalk' } } },
        { from: [10.4, 0, 4.2], to: [12.2, 27, 6.0], faces: { all: { texture: '#stalk' } } },
        { from: [6.6, 0, 10.6], to: [8.6, 30.5, 12.6], faces: { all: { texture: '#stalk' } } },
        // Sweeping angled dry overhanging corn leaves blocking sightlines!
        { from: [0, 8, 4], to: [12, 10.2, 5.2], rotation: { axis: 'z', angle: 24, origin: [4.2, 9, 4.5] }, faces: { all: { texture: '#leaf' } } },
        { from: [4, 15, 4.5], to: [16, 17.4, 5.8], rotation: { axis: 'z', angle: -22, origin: [11.2, 16, 5] }, faces: { all: { texture: '#leaf' } } },
        { from: [6.5, 12, 2], to: [8.0, 14.2, 15.5], rotation: { axis: 'x', angle: 20, origin: [7.5, 13, 11.5] }, faces: { all: { texture: '#leaf' } } },
        { from: [0.5, 20, 10.8], to: [15.5, 22.4, 12.2], rotation: { axis: 'z', angle: -16, origin: [7.5, 21, 11.5] }, faces: { all: { texture: '#leaf' } } },
        { from: [2.5, 23, 3.2], to: [14.5, 25.0, 4.6], rotation: { axis: 'z', angle: 18, origin: [4.2, 24, 4.0] }, faces: { all: { texture: '#leaf' } } },
        // Withered pale yellow-ochre corn cobs tucked along the stalks
        { from: [4.8, 13.5, 4.6], to: [7.0, 18.8, 6.8], rotation: { axis: 'z', angle: -18, origin: [5.5, 15, 5.5] }, faces: { all: { texture: '#cob' } } },
        { from: [8.4, 15.5, 10.2], to: [10.6, 20.6, 12.4], rotation: { axis: 'z', angle: 16, origin: [9.2, 17, 11.2] }, faces: { all: { texture: '#cob' } } },
        // Dried golden-ash top tassels
        { from: [3.6, 28.5, 4.0], to: [4.8, 31.5, 5.2], faces: { all: { texture: '#cob' } } },
        { from: [7.0, 30.0, 11.0], to: [8.2, 32.0, 12.2], faces: { all: { texture: '#cob' } } },
    ],
};
// Sculpted 3D Tall Dead Wheat (y=0..22 = ~1.4 blocks tall — dense withered golden-ash field, walk-through!)
export const TALL_WHEAT_GEOMETRY = {
    model: [[px(1), 0, px(1), px(15), 1, px(15)]],
    collision: [],
    selection: [[px(1), 0, px(1), px(15), 1, px(15)]],
    occlusion: [],
};
export const TALL_WHEAT_MODEL = {
    textures: {
        wheat: 'hollow_echo:dead_wheat',
        stalk: 'hollow_echo:corn_stalk',
    },
    elements: [
        // Clustered slanted tall wheat sheaves
        { from: [2.2, 0, 2.6], to: [3.6, 18, 4.0], rotation: { axis: 'z', angle: 8, origin: [3, 0, 3.3] }, faces: { all: { texture: '#stalk' } } },
        { from: [11.6, 0, 3.0], to: [13.0, 20, 4.4], rotation: { axis: 'z', angle: -10, origin: [12.3, 0, 3.7] }, faces: { all: { texture: '#stalk' } } },
        { from: [6.8, 0, 7.2], to: [8.2, 21, 8.6], rotation: { axis: 'x', angle: 7, origin: [7.5, 0, 7.9] }, faces: { all: { texture: '#stalk' } } },
        { from: [3.2, 0, 11.4], to: [4.6, 19, 12.8], rotation: { axis: 'x', angle: -9, origin: [3.9, 0, 12.1] }, faces: { all: { texture: '#stalk' } } },
        { from: [11.0, 0, 11.2], to: [12.4, 18.5, 12.6], rotation: { axis: 'z', angle: 11, origin: [11.7, 0, 11.9] }, faces: { all: { texture: '#stalk' } } },
        // Heavy nodding dry grain heads on top
        { from: [1.4, 16, 2.0], to: [4.4, 21.5, 5.0], rotation: { axis: 'z', angle: 16, origin: [3, 18, 3.5] }, faces: { all: { texture: '#wheat' } } },
        { from: [10.6, 17, 2.4], to: [13.8, 22.5, 5.4], rotation: { axis: 'z', angle: -16, origin: [12.2, 19, 3.9] }, faces: { all: { texture: '#wheat' } } },
        { from: [6.0, 18, 6.4], to: [9.2, 23.2, 9.6], rotation: { axis: 'x', angle: 14, origin: [7.6, 20, 8.0] }, faces: { all: { texture: '#wheat' } } },
        { from: [2.4, 16.5, 10.6], to: [5.4, 21.8, 13.6], rotation: { axis: 'x', angle: -16, origin: [3.9, 18.5, 12.1] }, faces: { all: { texture: '#wheat' } } },
        { from: [10.2, 16.0, 10.4], to: [13.2, 21.2, 13.4], rotation: { axis: 'z', angle: 18, origin: [11.7, 18.2, 11.9] }, faces: { all: { texture: '#wheat' } } },
    ],
};
// Sculpted 3D Rusted Roadside Streetlamp Base (concrete plinth + lower steel shaft; FlickeringLampRenderer extends
// the pole seamlessly to 5.45 BLOCKS TALL with utility crossarm, gooseneck hood, dangling power wire & 5-block glow cone!)
export const FLICKERING_LAMP_GEOMETRY = {
    model: [[px(4), 0, px(4), px(12), 1, px(12)]],
    collision: [[px(5), 0, px(5), px(11), 1, px(11)]],
    selection: [[px(4), 0, px(4), px(12), 1, px(12)]],
    occlusion: [],
};
export const FLICKERING_LAMP_MODEL = {
    textures: {
        iron: 'hollow_echo:ward_iron',
        rust: 'hollow_echo:blood_rust',
        stone: 'hollow_echo:ash_stone',
    },
    elements: [
        // Heavy bolted weathered concrete road-side plinth
        { from: [3.2, 0, 3.2], to: [12.8, 4.5, 12.8], faces: { all: { texture: '#stone' } } },
        { from: [4.6, 4.5, 4.6], to: [11.4, 7.5, 11.4], faces: { all: { texture: '#iron' } } },
        // Lower vertical rusted steel mast (1-block base that seamlessly joins the 5.45-block tall upper pole!)
        { from: [6.4, 7.5, 6.4], to: [9.6, 16.0, 9.6], faces: { all: { texture: '#iron' } } },
        { from: [6.0, 12.0, 6.0], to: [10.0, 14.2, 10.0], faces: { all: { texture: '#rust' } } },
    ],
};
