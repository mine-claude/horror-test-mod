// Generated from modifiers.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// World modifiers for Hollow Echo (docs/REFERENCIAS.md §1.4: every major system is cleanly toggleable).
// Turning hollow_echo:horror off disables all horror ticks, spawns, anomalies, and hides horror content from creative/recipes.
import { WorldModifierType } from '../mineclaude-sdk.js';
import { BLOCK, ITEM, MODIFIER } from './constants.ts';
const CATEGORY = 'terror';
class HorrorMaster extends WorldModifierType {
    name = 'O Eco Oco (Terror)';
    description = 'Ativa o terror psicologico: eventos aleatorios, avisos estranhos, estruturas anomalas, lanterna 3D e o Ouvinte Oco. Desligado = zero CPU.';
    category = CATEGORY;
    order = 0;
    type = 'boolean';
    default = true;
    legacy = true;
}
class StalkerModifier extends WorldModifierType {
    name = 'O Ouvinte Oco';
    description = 'Permite que o Ouvinte Oco surja na neblina, desapareca ao ser encarado e cace no escuro.';
    category = CATEGORY;
    order = 1;
    parent = MODIFIER.horror;
    type = 'boolean';
    default = true;
}
class AnomaliesModifier extends WorldModifierType {
    name = 'Eventos, estruturas e avisos';
    description = 'Eventos aleatorios variados, avisos estranhos, sitios de escuta 3D, acampamentos abandonados e portas no nada.';
    category = CATEGORY;
    order = 2;
    parent = MODIFIER.horror;
    type = 'boolean';
    default = true;
}
class BodycamModifier extends WorldModifierType {
    name = 'Camera de tensao e lanterna';
    description = 'Ativa o modificador de camera por tensao, neblina de contraste, lanterna 3D iluminada e lente bodycam opcional (B/V).';
    category = CATEGORY;
    order = 3;
    parent = MODIFIER.horror;
    type = 'boolean';
    default = true;
}
const GATED_BLOCKS = [
    BLOCK.snuffedTorch, BLOCK.monolith, BLOCK.ward, BLOCK.ritualAsh, BLOCK.fracturedPillar, BLOCK.cairn,
    BLOCK.bonePile, BLOCK.scarecrow, BLOCK.totem,
    BLOCK.tallCorn, BLOCK.tallWheat, BLOCK.crackedAsphalt, BLOCK.roadLine, BLOCK.flickeringLamp,
];
const GATED_ITEMS = [...GATED_BLOCKS, ITEM.flashlight, ITEM.camcorder, ITEM.recorder, ITEM.shard, ITEM.tape];
const GATED_RECIPES = [
    'hollow_echo:flashlight',
    'hollow_echo:flashlight_recharge',
    'hollow_echo:camcorder',
    'hollow_echo:camcorder_recharge',
    'hollow_echo:field_recorder',
    'hollow_echo:acoustic_ward',
];
export function registerModifiers(ctx) {
    ctx.modifiers.register('horror', new HorrorMaster());
    ctx.modifiers.register('stalker', new StalkerModifier());
    ctx.modifiers.register('anomalies', new AnomaliesModifier());
    ctx.modifiers.register('bodycam', new BodycamModifier());
    ctx.modifiers.gate(MODIFIER.horror, {
        blocks: GATED_BLOCKS,
        items: GATED_ITEMS,
        recipes: GATED_RECIPES,
    });
}
