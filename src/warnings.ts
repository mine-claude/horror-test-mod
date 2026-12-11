// @ts-check
// Creepy, ambiguous, contextual warnings & ultra-brief subliminal HUD flashes.
// Pure module: zero tutorial text, zero spam — warnings react directly to what the player is doing right now.
import { behindOffset, hash01 } from './math.ts';

export interface WarningContext {
  pos: { x: number; y: number; z: number };
  look: { x: number; y: number; z: number };
  inCave: boolean;
  stillSeconds: number;
  flashlightOn: boolean;
  recentEvent?: string | null;
  seed: number;
}

export interface CreepyWarning {
  chat: string | null;
  flash: string | null;
  flashMs: number;
}

export const SUBLIMINAL_FLASHES = Object.freeze([
  'NAO VIRE',
  'SILENCIO',
  'SEM SINAL',
  'ESTA AQUI',
  'OLHE ATRAS',
  'NAO RESPIRE',
] as const);

const GENERAL_WARNINGS = Object.freeze([
  'Alguem entrou.',
  '...voce ouviu isso?',
  'Nao olhe para tras.',
  'Voce tem certeza que esta jogando sozinho?',
  'O vento parou.',
  'Algo atravessou a neblina.',
  'Ele ainda esta ali.',
]);

const CAVE_WARNINGS = Object.freeze([
  'O eco nao voltou.',
  'As paredes estao ouvindo sua picareta.',
  'Tem passos num tunel acima de voce.',
  'O ar esfriou de repente.',
]);

const STILL_WARNINGS = Object.freeze([
  'Por que voce parou de andar?',
  'Nao fique parado no escuro.',
  'Ele viu voce parar.',
]);

/** Generates a single unsettling contextual warning (chat whisper and/or brief subliminal flash). */
export function buildCreepyWarning(ctx: WarningContext): CreepyWarning {
  const r1 = hash01(ctx.seed * 31 + 7);
  const r2 = hash01(ctx.seed * 73 + 19);
  const flash = SUBLIMINAL_FLASHES[Math.floor(r2 * SUBLIMINAL_FLASHES.length)];

  if (ctx.recentEvent === 'porta') {
    return { chat: 'Voce deixou a porta aberta.', flash: null, flashMs: 0 };
  }
  if (ctx.recentEvent === 'tocha') {
    return { chat: 'A luz atras de voce acabou de apagar.', flash: 'APAGOU', flashMs: 650 };
  }
  if (ctx.recentEvent === 'falha') {
    return { chat: null, flash: 'SEM SINAL', flashMs: 750 };
  }
  if (ctx.recentEvent === 'breu') {
    return { chat: 'A neblina fechou. Nao saia da luz.', flash: 'SILENCIO', flashMs: 950 };
  }

  // Player standing completely still in darkness -> uncanny awareness!
  if (ctx.stillSeconds >= 5 && r1 < 0.55) {
    const line = STILL_WARNINGS[Math.floor(r2 * STILL_WARNINGS.length)];
    return { chat: line, flash: r1 < 0.25 ? 'ESTA AQUI' : null, flashMs: 550 };
  }

  // Real coordinate dread pointing ~20 blocks BEHIND where the player is looking!
  if (r1 < 0.24) {
    const behind = behindOffset(ctx.pos, ctx.look, 18 + Math.floor(r2 * 8), 0);
    return {
      chat: `Tem algo parado em X: ${Math.round(behind.x)}  Z: ${Math.round(behind.z)}.`,
      flash: 'OLHE ATRAS',
      flashMs: 600,
    };
  }

  if (ctx.inCave && r1 < 0.52) {
    const line = CAVE_WARNINGS[Math.floor(r2 * CAVE_WARNINGS.length)];
    return { chat: line, flash: r1 < 0.34 ? 'SILENCIO' : null, flashMs: 550 };
  }

  const line = GENERAL_WARNINGS[Math.floor(r2 * GENERAL_WARNINGS.length)];
  return {
    chat: line,
    flash: r1 > 0.72 ? flash : null,
    flashMs: 500 + Math.floor(r2 * 400),
  };
}
