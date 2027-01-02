import { t } from '@app/lib/i18n';

/**
 * Photoshop's keyboard shortcuts, as editor commands. ⌘ is Ctrl off
 * macOS. Keys the editor does not use (⌘K, ⌘S, …) stay the app's.
 */

/** Editor commands that shortcuts and menus run. */
export type Command =
  | 'undo'
  | 'redo'
  | 'zoomFit'
  | 'zoom100'
  | 'zoomIn'
  | 'zoomOut'
  | 'selectAll'
  | 'deselect'
  | 'invertSelection'
  | 'featherSelection'
  | 'copy'
  | 'copyMerged'
  | 'cut'
  | 'layerViaCopy'
  | 'layerViaCut'
  | 'freeTransform'
  | 'mergeDown'
  | 'group'
  | 'ungroup'
  | 'newLayer'
  | 'clippingMask'
  | 'delete'
  | 'fillForeground'
  | 'fillBackground'
  | 'swapColors'
  | 'defaultColors'
  | 'brushSmaller'
  | 'brushLarger'
  | 'brushSofter'
  | 'brushHarder'
  | 'commit'
  | 'cancel'
  | 'shortcuts';

export type KeyAction =
  | { t: 'command'; command: Command }
  /** A tool letter (Shift cycles through its group). */
  | { t: 'tool'; key: string; cycle: boolean }
  | { t: 'nudge'; dx: number; dy: number }
  /** A digit: opacity in tenths (0 is 100%). */
  | { t: 'opacity'; value: number };

export interface KeyLike {
  key: string;
  code: string;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

const command = (c: Command): KeyAction => ({ t: 'command', command: c });

const TOOL_LETTERS = new Set('VMLWCIBEGTUHZ'.split(''));

/** ⌘ with a letter. */
const MOD_KEYS: Partial<Record<string, Command>> = {
  A: 'selectAll',
  D: 'deselect',
  C: 'copy',
  X: 'cut',
  J: 'layerViaCopy',
  T: 'freeTransform',
  E: 'mergeDown',
  G: 'group',
};

/** ⇧⌘ with a letter. */
const SHIFT_MOD_KEYS: Partial<Record<string, Command>> = {
  I: 'invertSelection',
  C: 'copyMerged',
  J: 'layerViaCut',
  G: 'ungroup',
  N: 'newLayer',
};

/** The action a key press asks for, if the editor uses it. */
export function keyAction(e: KeyLike, mac: boolean): KeyAction | undefined {
  const mod = mac ? e.metaKey : e.ctrlKey;
  // The other system modifier (Ctrl on a Mac) is not the editor's.
  if (mac ? e.ctrlKey : e.metaKey) return undefined;
  const letter = e.code.startsWith('Key') ? e.code.slice(3) : undefined;
  if (mod) {
    if (e.code === 'KeyZ') return command(e.shiftKey ? 'redo' : 'undo');
    if (!mac && e.code === 'KeyY' && !e.shiftKey) return command('redo');
    if (e.code === 'Digit0' && !e.shiftKey) return command('zoomFit');
    if (e.code === 'Digit1' && !e.shiftKey) return command('zoom100');
    if (e.code === 'Equal' || e.code === 'NumpadAdd' || e.key === '+')
      return command('zoomIn');
    if (e.code === 'Minus' || e.code === 'NumpadSubtract')
      return command('zoomOut');
    if (e.altKey) {
      if (e.code === 'KeyG' && !e.shiftKey) return command('clippingMask');
      return undefined;
    }
    if (e.code === 'Backspace' || e.code === 'Delete')
      return command('fillBackground');
    if (e.code === 'Slash') return command('shortcuts');
    const found = letter && (e.shiftKey ? SHIFT_MOD_KEYS : MOD_KEYS)[letter];
    return found ? command(found) : undefined;
  }
  if (e.code === 'F6' && e.shiftKey) return command('featherSelection');
  if (e.code === 'Backspace' || e.code === 'Delete')
    return command(e.altKey ? 'fillForeground' : 'delete');
  if (e.key === 'Enter') return command('commit');
  if (e.key === 'Escape') return command('cancel');
  const arrows: Record<string, [number, number]> = {
    ArrowLeft: [-1, 0],
    ArrowRight: [1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  };
  const arrow = arrows[e.key];
  if (arrow) {
    const step = e.shiftKey ? 10 : 1;
    return { t: 'nudge', dx: arrow[0] * step, dy: arrow[1] * step };
  }
  if (e.altKey) return undefined;
  if (e.code === 'BracketLeft')
    return command(e.shiftKey ? 'brushSofter' : 'brushSmaller');
  if (e.code === 'BracketRight')
    return command(e.shiftKey ? 'brushHarder' : 'brushLarger');
  if (!e.shiftKey && /^Digit[0-9]$/.test(e.code))
    return { t: 'opacity', value: Number(e.code.slice(5)) };
  if (letter === 'X' && !e.shiftKey) return command('swapColors');
  if (letter === 'D' && !e.shiftKey) return command('defaultColors');
  if (letter && TOOL_LETTERS.has(letter))
    return { t: 'tool', key: letter, cycle: e.shiftKey };
  return undefined;
}

/** Commands that change the document (not offered to viewers). */
export const EDIT_COMMANDS: ReadonlySet<Command> = new Set<Command>([
  'undo',
  'redo',
  'cut',
  'layerViaCopy',
  'layerViaCut',
  'freeTransform',
  'mergeDown',
  'group',
  'ungroup',
  'newLayer',
  'clippingMask',
  'delete',
  'fillForeground',
  'fillBackground',
]);

/** Brush sizes `[` and `]` step through, as Photoshop's do. */
export function stepBrushSize(size: number, direction: 1 | -1): number {
  const step =
    size < 10 ? 1 : size < 100 ? 10 : size < 200 ? 25 : size < 300 ? 50 : 100;
  const next = direction > 0 ? size + step : size - (size <= 10 ? 1 : step);
  return Math.min(5000, Math.max(1, Math.round(next)));
}

/** The groups and keys the shortcuts dialog lists. */
export const SHORTCUT_GROUPS: {
  title: string;
  items: { action: string; keys: string[] }[];
}[] = [
  {
    get title() {
      return t('design.tools');
    },
    items: [
      {
        get action() {
          return t('design.move');
        },
        keys: ['V'],
      },
      {
        get action() {
          return t('design.marqueeShiftCycles');
        },
        keys: ['M'],
      },
      {
        get action() {
          return t('design.lassoShiftCycles');
        },
        keys: ['L'],
      },
      {
        get action() {
          return t('design.magicWand');
        },
        keys: ['W'],
      },
      {
        get action() {
          return t('design.crop');
        },
        keys: ['C'],
      },
      {
        get action() {
          return t('design.eyedropper');
        },
        keys: ['I'],
      },
      {
        get action() {
          return t('design.brushPencil');
        },
        keys: ['B'],
      },
      {
        get action() {
          return t('design.eraser');
        },
        keys: ['E'],
      },
      {
        get action() {
          return t('design.gradientPaintBucket');
        },
        keys: ['G'],
      },
      {
        get action() {
          return t('design.typeTool');
        },
        keys: ['T'],
      },
      {
        get action() {
          return t('design.shapes');
        },
        keys: ['U'],
      },
      {
        get action() {
          return t('design.handOrHoldSpace');
        },
        keys: ['H'],
      },
      {
        get action() {
          return t('design.zoom');
        },
        keys: ['Z'],
      },
    ],
  },
  {
    get title() {
      return t('design.edit');
    },
    items: [
      {
        get action() {
          return t('design.undo');
        },
        keys: ['mod', 'Z'],
      },
      {
        get action() {
          return t('design.redo');
        },
        keys: ['⇧', 'mod', 'Z'],
      },
      {
        get action() {
          return t('design.freeTransform');
        },
        keys: ['mod', 'T'],
      },
      {
        get action() {
          return t('design.copyCopyMerged');
        },
        keys: ['mod', '(⇧)', 'C'],
      },
      {
        get action() {
          return t('design.cut');
        },
        keys: ['mod', 'X'],
      },
      {
        get action() {
          return t('design.layerViaCopyCut');
        },
        keys: ['mod', '(⇧)', 'J'],
      },
      {
        get action() {
          return t('design.fillWithForeground2');
        },
        keys: ['⌥', '⌫'],
      },
      {
        get action() {
          return t('design.fillWithBackground2');
        },
        keys: ['mod', '⌫'],
      },
      {
        get action() {
          return t('design.clearDeleteLayer');
        },
        keys: ['⌫'],
      },
      {
        get action() {
          return t('design.swapResetColors');
        },
        keys: ['X', 'D'],
      },
      {
        get action() {
          return t('design.brushSize');
        },
        keys: ['[', ']'],
      },
      {
        get action() {
          return t('design.brushHardness');
        },
        keys: ['⇧', '[', ']'],
      },
      {
        get action() {
          return t('design.opacity');
        },
        keys: ['1…0'],
      },
    ],
  },
  {
    get title() {
      return t('design.selectLayersAndView');
    },
    items: [
      {
        get action() {
          return t('design.selectAllDeselect');
        },
        keys: ['mod', 'A', 'D'],
      },
      {
        get action() {
          return t('design.inverse');
        },
        keys: ['⇧', 'mod', 'I'],
      },
      {
        get action() {
          return t('design.feather');
        },
        keys: ['⇧', 'F6'],
      },
      {
        get action() {
          return t('design.newLayer');
        },
        keys: ['⇧', 'mod', 'N'],
      },
      {
        get action() {
          return t('design.groupUngroup');
        },
        keys: ['mod', '(⇧)', 'G'],
      },
      {
        get action() {
          return t('design.mergeDown2');
        },
        keys: ['mod', 'E'],
      },
      {
        get action() {
          return t('design.clippingMask');
        },
        keys: ['⌥', 'mod', 'G'],
      },
      {
        get action() {
          return t('design.fitOnScreen2');
        },
        keys: ['mod', '0'],
      },
      { action: '100%', keys: ['mod', '1'] },
      {
        get action() {
          return t('design.zoomInOut');
        },
        keys: ['mod', '+', '−'],
      },
    ],
  },
];
