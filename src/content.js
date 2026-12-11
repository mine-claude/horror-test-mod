// Generated from content.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Content registration for Hollow Echo v2 (runs on both server and browser in the exact same order):
//   - Code-painted textures for every 3D block model & fallback item icon;
//   - 5 sculpted 3D blocks (Snuffed Torch stick, Tall 3D Slatted Monolith, 3D Cage Ward, Cold Ritual Ash, 3D Fractured Pillar);
//   - 4 survival/investigation items (all rendered in sculpted 3D via item-models.ts on the client!);
//   - 9 synthesized horror WAV sound effects, 3 atmospheric particles, 1 damage type, 4 recipes.
import { BlockType, DamageType, ItemType, ParticleType } from '../mineclaude-sdk.js';
import { AMBIENT_SOUND_NAMES, BLOCK, ITEM, SOUND_NAMES, TUNING } from './constants.ts';
import { BONE_PILE_GEOMETRY, BONE_PILE_MODEL, CAIRN_GEOMETRY, CAIRN_MODEL, FLICKERING_LAMP_GEOMETRY, FLICKERING_LAMP_MODEL, FRACTURED_PILLAR_GEOMETRY, FRACTURED_PILLAR_MODEL, MONOLITH_GEOMETRY, MONOLITH_MODEL, RITUAL_ASH_GEOMETRY, RITUAL_ASH_MODEL, SCARECROW_GEOMETRY, SCARECROW_MODEL, SNUFFED_TORCH_GEOMETRY, SNUFFED_TORCH_MODEL, TALL_CORN_GEOMETRY, TALL_CORN_MODEL, TALL_WHEAT_GEOMETRY, TALL_WHEAT_MODEL, TOTEM_GEOMETRY, TOTEM_MODEL, WARD_GEOMETRY, WARD_MODEL, } from './block-models.ts';
class ColdSmokeParticle extends ParticleType {
    colors = ['#b8c6d4', '#8e9eae', '#647280', '#d8e4ee'];
    size = 0.08;
    life = 1.9;
    gravity = -0.025;
    speed = 0.22;
    spread = 0.14;
    rise = 0.35;
    drag = 1.6;
    shrink = true;
    burst = 6;
}
class EchoDustParticle extends ParticleType {
    colors = ['#8ce8ff', '#5cc2dc', '#c6f6ff', '#2b3944'];
    size = 0.06;
    life = 1.5;
    gravity = -0.01;
    speed = 0.45;
    spread = 0.35;
    rise = 0.12;
    drag = 1.8;
    shrink = true;
    burst = 10;
}
class WardMoteParticle extends ParticleType {
    colors = ['#ffd27a', '#f5a642', '#fff0c4'];
    size = 0.06;
    life = 1.6;
    gravity = -0.02;
    speed = 0.25;
    spread = 0.35;
    rise = 0.2;
    drag = 2.0;
    shrink = true;
    burst = 6;
}
class EchoClawDamage extends DamageType {
    name = 'Garra do Eco';
    armored = true;
    shield = true;
    pvp = false;
    deathMessage = '{player} foi silenciado pelo Ouvinte Oco';
}
class SnuffedTorchBlock extends BlockType {
    name = 'Tocha Apagada';
    solid = false;
    transparent = true;
    hardness = 0.1;
    light = 0;
    soundAbsorption = 0.05;
    drop = 'mineclaude:torch';
    tiles = { all: 'hollow_echo:charred_wood' };
    geometry = SNUFFED_TORCH_GEOMETRY;
    model = SNUFFED_TORCH_MODEL;
}
class ResonanceMonolithBlock extends BlockType {
    name = 'Marco de Escuta';
    solid = true;
    transparent = true;
    hardness = 3.5;
    light = 6;
    soundAbsorption = 0.15;
    tags = ['c:mineable/pickaxe'];
    drop = ITEM.shard;
    chanceDrop = { item: ITEM.tape, chance: 0.8 };
    tiles = { all: 'hollow_echo:ash_stone' };
    geometry = MONOLITH_GEOMETRY;
    model = MONOLITH_MODEL;
}
class AcousticWardBlock extends BlockType {
    name = 'Lanterna de Resguardo';
    solid = true;
    transparent = true;
    hardness = 1.8;
    light = 14;
    soundAbsorption = 0.35;
    tags = ['c:mineable/pickaxe'];
    drop = BLOCK.ward;
    tiles = { all: 'hollow_echo:ward_iron' };
    geometry = WARD_GEOMETRY;
    model = WARD_MODEL;
}
class RitualAshBlock extends BlockType {
    name = 'Cinza Fria';
    solid = false;
    transparent = true;
    hardness = 0.2;
    light = 0;
    soundAbsorption = 0.25;
    drop = null;
    tiles = { all: 'hollow_echo:cold_ash' };
    geometry = RITUAL_ASH_GEOMETRY;
    model = RITUAL_ASH_MODEL;
}
class FracturedPillarBlock extends BlockType {
    name = 'Pilar Rachado';
    solid = true;
    transparent = true;
    hardness = 2.6;
    light = 0;
    soundAbsorption = 0.2;
    tags = ['c:mineable/pickaxe'];
    drop = 'mineclaude:cobblestone';
    tiles = { all: 'hollow_echo:ash_stone' };
    geometry = FRACTURED_PILLAR_GEOMETRY;
    model = FRACTURED_PILLAR_MODEL;
}
class EchoCairnBlock extends BlockType {
    name = 'Pilha de Pedras';
    solid = true;
    transparent = true;
    hardness = 1.2;
    light = 3;
    soundAbsorption = 0.2;
    tags = ['c:mineable/pickaxe'];
    drop = 'mineclaude:cobblestone';
    chanceDrop = { item: ITEM.shard, chance: 0.35 };
    tiles = { all: 'hollow_echo:ash_stone' };
    geometry = CAIRN_GEOMETRY;
    model = CAIRN_MODEL;
}
class BonePileBlock extends BlockType {
    name = 'Pilha de Ossos';
    solid = false;
    transparent = true;
    hardness = 0.5;
    light = 0;
    soundAbsorption = 0.15;
    drop = BLOCK.bonePile;
    tiles = { all: 'hollow_echo:old_bone' };
    geometry = BONE_PILE_GEOMETRY;
    model = BONE_PILE_MODEL;
}
class CursedScarecrowBlock extends BlockType {
    name = 'Espantalho Amaldicoado';
    solid = true;
    transparent = true;
    hardness = 1.0;
    light = 2;
    soundAbsorption = 0.15;
    drop = BLOCK.scarecrow;
    tiles = { all: 'hollow_echo:burlap_cloth' };
    geometry = SCARECROW_GEOMETRY;
    model = SCARECROW_MODEL;
}
class CursedTotemBlock extends BlockType {
    name = 'Totem de Ossos';
    solid = true;
    transparent = true;
    hardness = 1.4;
    light = 3;
    soundAbsorption = 0.15;
    drop = BLOCK.totem;
    chanceDrop = { item: ITEM.shard, chance: 0.25 };
    tiles = { all: 'hollow_echo:old_bone' };
    geometry = TOTEM_GEOMETRY;
    model = TOTEM_MODEL;
}
class TallCornBlock extends BlockType {
    name = 'Milharal Alto';
    solid = false;
    transparent = true;
    hardness = 0.2;
    light = 0;
    soundAbsorption = 0.35;
    drop = BLOCK.tallCorn;
    tiles = { all: 'hollow_echo:corn_leaf' };
    geometry = TALL_CORN_GEOMETRY;
    model = TALL_CORN_MODEL;
}
class TallWheatBlock extends BlockType {
    name = 'Trigo Seco Alto';
    solid = false;
    transparent = true;
    hardness = 0.15;
    light = 0;
    soundAbsorption = 0.3;
    drop = BLOCK.tallWheat;
    tiles = { all: 'hollow_echo:dead_wheat' };
    geometry = TALL_WHEAT_GEOMETRY;
    model = TALL_WHEAT_MODEL;
}
class CrackedAsphaltBlock extends BlockType {
    name = 'Asfalto Rachado';
    solid = true;
    transparent = false;
    hardness = 2.2;
    light = 0;
    soundAbsorption = 0.1;
    tags = ['c:mineable/pickaxe'];
    drop = BLOCK.crackedAsphalt;
    tiles = { all: 'hollow_echo:asphalt' };
}
class RoadLineBlock extends BlockType {
    name = 'Asfalto com Faixa';
    solid = true;
    transparent = false;
    hardness = 2.2;
    light = 0;
    soundAbsorption = 0.1;
    tags = ['c:mineable/pickaxe'];
    drop = BLOCK.roadLine;
    tiles = { top: 'hollow_echo:asphalt_line', bottom: 'hollow_echo:asphalt', side: 'hollow_echo:asphalt' };
}
class FlickeringLampBlock extends BlockType {
    name = 'Poste Piscando';
    solid = true;
    transparent = true;
    hardness = 2.0;
    light = 12;
    soundAbsorption = 0.1;
    tags = ['c:mineable/pickaxe'];
    drop = BLOCK.flickeringLamp;
    tiles = { all: 'hollow_echo:ward_iron' };
    geometry = FLICKERING_LAMP_GEOMETRY;
    model = FLICKERING_LAMP_MODEL;
}
class FieldFlashlightItem extends ItemType {
    name = 'Lanterna de Campo';
    icon = ITEM.flashlight;
    stack = 1;
    maxDur = TUNING.flashlightMaxDur;
    canMine = false;
    lore = [
        'Clique direito (ou F) para ligar/desligar o holofote.',
        'Ilumina o breu e repele o Ouvinte; bateria finita.',
    ];
}
class FieldCamcorderItem extends ItemType {
    name = 'Filmadora de Campo';
    icon = ITEM.camcorder;
    stack = 1;
    maxDur = TUNING.camcorderMaxDur;
    canMine = false;
    lore = [
        'Segure para ativar a visao de camera corporal (REC).',
        'Clique direito (ou F): Visao Noturna | Segure Z: Zoom.',
    ];
}
class FieldRecorderItem extends ItemType {
    name = 'Gravador de Campo';
    icon = ITEM.recorder;
    stack = 1;
    canMine = false;
    lore = [
        'Clique direito para medir interferencia acustica.',
        'Segure para rastrear anomalias no escuro.',
    ];
}
class ResonanceShardItem extends ItemType {
    name = 'Estilhaco de Ressonancia';
    icon = ITEM.shard;
    stack = 16;
    rarity = 'rare';
    lore = [
        'Vibra frio na palma da mao quando o mundo silencia.',
        'Usado para forjar a Lanterna de Resguardo.',
    ];
}
class FieldTapeItem extends ItemType {
    name = 'Fita da Expedicao';
    icon = ITEM.tape;
    stack = 16;
    rarity = 'uncommon';
    lore = [
        'Clique direito para ouvir e arquivar a gravacao.',
        'Expedicao Marco Zero.',
    ];
}
function paintNoiseTile(ctx, name, palette, accent) {
    ctx.textures.paint(name, (t) => {
        for (let y = 0; y < 16; y++) {
            for (let x = 0; x < 16; x++) {
                const a = accent?.(x, y);
                t.set(x, y, a ?? t.pick(palette));
            }
        }
    });
}
function paintTextures(ctx) {
    // 3D block surface tiles
    paintNoiseTile(ctx, 'charred_wood', ['#3c2e22', '#2f241a', '#49382a', '#241c14']);
    paintNoiseTile(ctx, 'cold_ash', ['#8a949e', '#76808a', '#9ea8b2', '#646e78'], (x, y) => ((x + y * 3) % 11 === 0 ? '#464e56' : null));
    paintNoiseTile(ctx, 'ash_stone', ['#767d85', '#686f77', '#868e96', '#5a6068'], (x, y) => (y === 0 || y === 15 || (x === 7 && y > 4 && y < 12) ? '#3c424a' : null));
    paintNoiseTile(ctx, 'void_stone', ['#1b2026', '#222830', '#14181e', '#283038']);
    paintNoiseTile(ctx, 'slit_cyan', ['#92f2ff', '#b8faff', '#68dcf2', '#d8fcff']);
    paintNoiseTile(ctx, 'ward_iron', ['#32373e', '#3f454d', '#262b30', '#4a515a']);
    paintNoiseTile(ctx, 'ward_brass', ['#b88d3a', '#cfa348', '#96702a', '#ddb65c']);
    paintNoiseTile(ctx, 'ward_amber', ['#ffd678', '#ffb84a', '#ffe8a8', '#f29f30']);
    paintNoiseTile(ctx, 'old_bone', ['#dcd5c4', '#cfc7b4', '#c2b9a4', '#e6dfd0'], (x, y) => ((x * 5 + y * 7) % 19 === 0 ? '#8c8472' : null));
    paintNoiseTile(ctx, 'burlap_cloth', ['#5b4b38', '#4c3e2d', '#685640', '#3d3123'], (x, y) => ((x % 3 === 0 || y % 4 === 0) ? '#32271b' : null));
    paintNoiseTile(ctx, 'blood_rust', ['#4a1416', '#380e10', '#5e1a1d', '#2b090b']);
    paintNoiseTile(ctx, 'corn_stalk', ['#5e5a34', '#4d4a2a', '#6b653b', '#3f3d23']);
    paintNoiseTile(ctx, 'corn_leaf', ['#4b5128', '#3c4220', '#5c5e2e', '#665b32'], (x, y) => ((x + y) % 7 === 0 ? '#78683a' : null));
    paintNoiseTile(ctx, 'corn_cob', ['#b89c4c', '#a2873e', '#c9ae5d', '#8a7234']);
    paintNoiseTile(ctx, 'dead_wheat', ['#9e8954', '#8b7746', '#b29d64', '#74633a'], (x, y) => (y % 4 === 0 ? '#625330' : null));
    paintNoiseTile(ctx, 'asphalt', ['#23262b', '#1c1f24', '#2a2e34', '#181a1f'], (x, y) => ((x === y && x > 3 && x < 12) || (x === 14 - y && y > 8) ? '#0e1013' : null));
    paintNoiseTile(ctx, 'asphalt_line', ['#23262b', '#1c1f24', '#2a2e34'], (x, y) => (x >= 6 && x <= 9 && y >= 2 && y <= 13 ? ((x + y) % 5 === 0 ? '#8c7634' : '#b89a3e') : null));
    // Fallback 16px icons (replaced in browser by sculpted 3D item models from item-models.ts!)
    paintNoiseTile(ctx, 'flashlight', ['#2c333b', '#3d4650', '#1c2127'], (x, y) => (x > 9 && y < 6 ? '#fff4d4' : null));
    paintNoiseTile(ctx, 'camcorder', ['#262c33', '#1c2127', '#353d47'], (x, y) => (x > 10 && y >= 5 && y <= 10 ? '#68d4a0' : x === 3 && y === 4 ? '#e03b3b' : null));
    paintNoiseTile(ctx, 'field_recorder', ['#2c3239', '#181d22'], (x, y) => (y >= 4 && y <= 8 && x >= 3 && x <= 12 ? '#88f4ff' : null));
    paintNoiseTile(ctx, 'resonance_shard', ['#7c8690', '#9ea8b2'], (x, y) => (x >= 7 && x <= 8 && y >= 2 && y <= 13 ? '#9af6ff' : null));
    paintNoiseTile(ctx, 'field_tape', ['#242930', '#1b2026'], (x, y) => (y >= 3 && y <= 6 ? '#9e2b2b' : null));
}
export function registerContent(ctx) {
    paintTextures(ctx);
    for (const name of SOUND_NAMES) {
        ctx.sounds.file(name, `sounds/${name}.wav`);
    }
    for (const name of AMBIENT_SOUND_NAMES) {
        ctx.sounds.file(name, `sounds/${name}.wav`, { category: 'ambient', loop: true });
    }
    ctx.particles.register('cold_smoke', new ColdSmokeParticle());
    ctx.particles.register('echo_dust', new EchoDustParticle());
    ctx.particles.register('ward_mote', new WardMoteParticle());
    ctx.damage.type('echo_claw', new EchoClawDamage());
    ctx.blocks.register('snuffed_torch', new SnuffedTorchBlock());
    ctx.blocks.register('resonance_monolith', new ResonanceMonolithBlock());
    ctx.blocks.register('acoustic_ward', new AcousticWardBlock());
    ctx.blocks.register('ritual_ash', new RitualAshBlock());
    ctx.blocks.register('fractured_pillar', new FracturedPillarBlock());
    ctx.blocks.register('echo_cairn', new EchoCairnBlock());
    ctx.blocks.register('bone_pile', new BonePileBlock());
    ctx.blocks.register('cursed_scarecrow', new CursedScarecrowBlock());
    ctx.blocks.register('cursed_totem', new CursedTotemBlock());
    ctx.blocks.register('tall_corn', new TallCornBlock());
    ctx.blocks.register('tall_wheat', new TallWheatBlock());
    ctx.blocks.register('cracked_asphalt', new CrackedAsphaltBlock());
    ctx.blocks.register('road_line', new RoadLineBlock());
    ctx.blocks.register('flickering_lamp', new FlickeringLampBlock());
    ctx.items.register('flashlight', new FieldFlashlightItem());
    ctx.items.register('camcorder', new FieldCamcorderItem());
    ctx.items.register('field_recorder', new FieldRecorderItem());
    ctx.items.register('resonance_shard', new ResonanceShardItem());
    ctx.items.register('field_tape', new FieldTapeItem());
    // Survival crafting recipes
    ctx.recipes.add({
        key: 'flashlight',
        out: ITEM.flashlight,
        n: 1,
        in: [['mineclaude:iron_ingot', 3], ['mineclaude:glass', 1], ['mineclaude:coal', 2]],
    });
    ctx.recipes.add({
        key: 'flashlight_recharge',
        out: ITEM.flashlight,
        n: 1,
        in: [[ITEM.flashlight, 1], ['mineclaude:coal', 2]],
    });
    ctx.recipes.add({
        key: 'camcorder',
        out: ITEM.camcorder,
        n: 1,
        in: [['mineclaude:iron_ingot', 3], ['mineclaude:glass', 2], ['mineclaude:gold_ingot', 1], ['mineclaude:coal', 1]],
    });
    ctx.recipes.add({
        key: 'camcorder_recharge',
        out: ITEM.camcorder,
        n: 1,
        in: [[ITEM.camcorder, 1], ['mineclaude:coal', 2]],
    });
    ctx.recipes.add({
        key: 'field_recorder',
        out: ITEM.recorder,
        n: 1,
        in: [['mineclaude:iron_ingot', 2], ['mineclaude:gold_ingot', 1], ['mineclaude:glass', 1]],
    });
    ctx.recipes.add({
        key: 'acoustic_ward',
        out: BLOCK.ward,
        n: 1,
        in: [[ITEM.shard, 2], ['mineclaude:iron_ingot', 4], ['mineclaude:torch', 1]],
    });
}
