// @ts-check
// The seven lost field recordings of Expedition Zero Point ("Expedicao Marco Zero").
// Each mystery in the world unlocks a specific tape bit, piecing together the truth about the Hollow Listener,
// why torches die cold, what the Listening Monoliths are, and how to build an Acoustic Ward.

export interface FieldLog {
  readonly index: number;   // 0..6
  readonly bit: number;     // 1 << index
  readonly code: string;
  readonly trigger: 'snuffed_torch' | 'phantom_echo' | 'first_sight' | 'monolith' | 'flashlight_repel' | 'ward_built' | 'deep_cave';
  readonly title: string;
  readonly body: string;
}

export const FIELD_LOGS: readonly FieldLog[] = Object.freeze([
  {
    index: 0,
    bit: 1 << 0,
    code: 'MZ-01',
    trigger: 'snuffed_torch',
    title: 'Cinza Gelada',
    body: 'A tocha da cerca apagou sem vento. Quando encostei no carvao, a ponta estava fria como pedra de caverna.',
  },
  {
    index: 1,
    bit: 1 << 1,
    code: 'MZ-02',
    trigger: 'phantom_echo',
    title: 'Tres Batidas na Parede',
    body: 'Ouvimos passos atras da cabana e tres batidas lentas na parede norte. Do outro lado so havia neblina.',
  },
  {
    index: 2,
    bit: 1 << 2,
    code: 'MZ-03',
    trigger: 'first_sight',
    title: 'A Cabeca Inclinada',
    body: 'Ele nao tem olhos — so fendas verticais que brilham frio. Fica parado no limite da neblina e so se mexe quando voce vira as costas.',
  },
  {
    index: 3,
    bit: 1 << 3,
    code: 'MZ-04',
    trigger: 'monolith',
    title: 'Marcos de Escuta',
    body: 'Encontramos pilares de pedra riscada onde o gravador enlouquece. Eles amplificam o eco da regiao inteira.',
  },
  {
    index: 4,
    bit: 1 << 4,
    code: 'MZ-05',
    trigger: 'flashlight_repel',
    title: 'O Feixe Queima o Silencio',
    body: 'Tochas comuns ele apaga, mas o feixe focado da Lanterna de Campo faz ele recuar cobrindo o rosto. Economize bateria.',
  },
  {
    index: 5,
    bit: 1 << 5,
    code: 'MZ-06',
    trigger: 'deep_cave',
    title: 'Fundo Sem Fim',
    body: 'Abaixo do nivel 46 o ar pesa e o eco demora a voltar. Ele aprende o ritmo da picareta antes mesmo de voce ve-lo.',
  },
  {
    index: 6,
    bit: 1 << 6,
    code: 'MZ-07',
    trigger: 'ward_built',
    title: 'O Resguardo',
    body: 'Juntando um Estilhaco de Ressonancia com ferro e fogo criamos a Lanterna de Resguardo. O zumbido morno manteve o acampamento inteiro seguro ate o amanhecer.',
  },
]);

export const ALL_LOGS_MASK = (1 << FIELD_LOGS.length) - 1;

export function countLogs(mask: number): number {
  let n = 0;
  for (let i = 0; i < FIELD_LOGS.length; i++) if (mask & (1 << i)) n++;
  return n;
}

export function hasLog(mask: number, index: number): boolean {
  if (index < 0 || index >= FIELD_LOGS.length) return false;
  return (mask & (1 << index)) !== 0;
}

export function logByTrigger(trigger: FieldLog['trigger']): FieldLog | null {
  return FIELD_LOGS.find((l) => l.trigger === trigger) ?? null;
}

/** Returns the first undiscovered log for a generic tape pickup, or null if all 7 are unlocked. */
export function nextUndiscoveredLog(mask: number): FieldLog | null {
  return FIELD_LOGS.find((l) => !(mask & l.bit)) ?? null;
}

/** Pure unlock helper: returns { mask, unlocked } where unlocked is null if already owned. */
export function unlockLog(mask: number, index: number): { mask: number; unlocked: FieldLog | null } {
  const log = FIELD_LOGS[index];
  if (!log || (mask & log.bit)) return { mask, unlocked: null };
  return { mask: mask | log.bit, unlocked: log };
}
