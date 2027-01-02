/**
 * The canvas context menu, as Figma builds it: on layers (the canvas or a
 * layers panel row) the clipboard, arrangement, grouping, component,
 * visibility, and transform actions for the selection; on empty canvas,
 * pasting, the UI, and zoom. Items show their shortcut keys.
 */

import { t } from '@app/lib/i18n';
import type { ViewerAction } from './shortcuts';

/** Menu-only actions, besides the shortcut actions. */
export type MenuAction =
  | ViewerAction
  | 'paste-here'
  | 'paste-replace'
  | 'combine-as-variants';

export interface MenuItem {
  action: MenuAction;
  label: string;
  /** Shortcut as macOS writes it (`⇧⌘H`); see `shortcutLabel`. */
  shortcut?: string;
  disabled?: boolean;
  /** A view toggle that is on. */
  checked?: boolean;
}

export type MenuEntry = MenuItem | 'separator';

/** What the menu needs to know about the selection. */
export interface SelectionFacts {
  count: number;
  /** The file is editable. */
  canEdit: boolean;
  /** Some selected layer is outside an instance (can move, group, …). */
  structural: boolean;
  /** Layers copied in this file can be pasted. */
  canPaste: boolean;
  /** Some selected layer is visible (so the action hides). */
  anyVisible: boolean;
  /** Some selected layer is unlocked (so the action locks). */
  anyUnlocked: boolean;
  /** Layer types of the selection (`FRAME`, `INSTANCE`, …). */
  types: string[];
  /** The selection is one frame that has auto layout. */
  hasAutoLayout: boolean;
}

/** View state the empty-canvas menu shows. */
export interface ViewFacts {
  canEdit: boolean;
  canPaste: boolean;
  uiHidden: boolean;
  rulers: boolean;
  pixelGrid: boolean;
  outline: boolean;
}

const MODIFIERS: Record<string, string> = {
  '⌃': 'Ctrl',
  '⌥': 'Alt',
  '⇧': 'Shift',
  '⌘': 'Ctrl',
};

/**
 * A shortcut for the platform: macOS symbols as written, elsewhere
 * `Ctrl+Alt+Shift+K` (⌘ is Ctrl there).
 */
export function shortcutLabel(mac: string, isMac: boolean): string {
  if (isMac) return mac;
  const mods = [...mac].filter((c) => c in MODIFIERS).map((c) => MODIFIERS[c]);
  const key = [...mac].filter((c) => !(c in MODIFIERS)).join('');
  const order = ['Ctrl', 'Alt', 'Shift'];
  const sorted = [...new Set(mods)].sort(
    (a, b) => order.indexOf(a) - order.indexOf(b)
  );
  return [...sorted, key === '⌫' ? 'Delete' : key].join('+');
}

const UNGROUPABLE = ['GROUP', 'FRAME', 'BOOLEAN_OPERATION', 'SECTION'];

/** Drops separators at the ends and doubled ones. */
function tidy(entries: (MenuEntry | false | undefined)[]): MenuEntry[] {
  const out: MenuEntry[] = [];
  for (const e of entries) {
    if (!e) continue;
    if (e === 'separator' && (out.length === 0 || out.at(-1) === 'separator'))
      continue;
    out.push(e);
  }
  if (out.at(-1) === 'separator') out.pop();
  return out;
}

/** Clipboard actions: copy, paste here or to replace, copy as PNG. */
function clipboardItems(f: SelectionFacts, move: boolean): MenuItem[] {
  const copy: MenuItem = {
    action: 'copy',
    label: t('design.copy'),
    shortcut: '⌘C',
    disabled: !move,
  };
  const png: MenuItem = {
    action: 'copy-png',
    label: t('design.copyAsPng'),
    shortcut: '⇧⌘C',
  };
  if (!f.canEdit) return [copy, png];
  return [
    copy,
    {
      action: 'paste-here',
      label: t('design.pasteHere'),
      disabled: !f.canPaste,
    },
    {
      action: 'paste-replace',
      label: t('design.pasteToReplace'),
      disabled: !f.canPaste || !f.structural,
    },
    png,
  ];
}

/** Grouping, auto layout, and component actions. */
function structureItems(f: SelectionFacts): MenuEntry[] {
  const ungroupable = f.types.some((t) => UNGROUPABLE.includes(t));
  const component = f.count === 1 && f.types[0] === 'SYMBOL';
  return tidy([
    { action: 'group', label: t('design.groupSelection'), shortcut: '⌘G' },
    ungroupable && {
      action: 'ungroup',
      label: t('design.ungroup'),
      shortcut: '⇧⌘G',
    },
    {
      action: 'frame-selection',
      label: t('design.frameSelection'),
      shortcut: '⌥⌘G',
    },
    'separator',
    f.hasAutoLayout
      ? {
          action: 'remove-auto-layout',
          label: t('design.removeAutoLayout'),
          shortcut: '⌥⇧A',
        }
      : {
          action: 'add-auto-layout',
          label: t('design.addAutoLayout'),
          shortcut: '⇧A',
        },
    !component && {
      action: 'create-component',
      label: t('design.createComponent'),
      shortcut: '⌥⌘K',
    },
    f.types.length > 0 &&
      f.types.every((t) => t === 'SYMBOL') && {
        action: 'combine-as-variants',
        label: t('design.combineAsVariants'),
      },
    f.types.includes('INSTANCE') && {
      action: 'detach-instance',
      label: t('design.detachInstance'),
      shortcut: '⌥⌘B',
    },
  ]);
}

/** Items that move layers, disabled for layers inside instances. */
const movable = (entries: MenuEntry[], move: boolean): MenuEntry[] =>
  entries.map((e) =>
    e === 'separator' || move ? e : { ...e, disabled: true }
  );

/** The menu for a right-click on selected layers. */
export function layerMenu(f: SelectionFacts): MenuEntry[] {
  const move = f.canEdit && f.structural;
  if (!f.canEdit)
    return [
      ...clipboardItems(f, move),
      'separator',
      {
        action: 'zoom-selection',
        label: t('design.zoomToSelection'),
        shortcut: '⇧2',
      },
    ];
  return tidy([
    ...clipboardItems(f, move),
    'separator',
    ...movable(
      [
        {
          action: 'bring-to-front',
          label: t('design.bringToFront'),
          shortcut: '⌥⌘]',
        },
        {
          action: 'bring-forward',
          label: t('design.bringForward'),
          shortcut: '⌘]',
        },
        {
          action: 'send-backward',
          label: t('design.sendBackward'),
          shortcut: '⌘[',
        },
        {
          action: 'send-to-back',
          label: t('design.sendToBack'),
          shortcut: '⌥⌘[',
        },
        'separator',
        ...structureItems(f),
      ],
      move
    ),
    'separator',
    {
      action: 'toggle-visible',
      label: f.anyVisible ? t('design.hide') : t('design.show'),
      shortcut: '⇧⌘H',
    },
    {
      action: 'toggle-locked',
      label: f.anyUnlocked ? t('design.lock') : t('design.unlock'),
      shortcut: '⇧⌘L',
    },
    'separator',
    ...movable(
      [
        {
          action: 'flip-horizontal',
          label: t('design.flipHorizontal'),
          shortcut: '⇧H',
        },
        {
          action: 'flip-vertical',
          label: t('design.flipVertical'),
          shortcut: '⇧V',
        },
      ],
      move
    ),
    'separator',
    f.count === 1 && {
      action: 'rename',
      label: t('design.rename'),
      shortcut: '⌘R',
      disabled: !f.structural,
    },
    {
      action: 'delete',
      label: t('design.deleteLabel'),
      shortcut: '⌫',
      disabled: !move,
    },
  ]);
}

/** The menu for a right-click on empty canvas. */
export function canvasMenu(f: ViewFacts): MenuEntry[] {
  return tidy([
    f.canEdit && {
      action: 'paste-here',
      label: t('design.pasteHere'),
      disabled: !f.canPaste,
    },
    'separator',
    {
      action: 'toggle-ui',
      label: f.uiHidden ? t('design.showUi') : t('design.hideUi'),
      shortcut: '⌘\\',
    },
    {
      action: 'toggle-rulers',
      label: t('design.rulers'),
      shortcut: '⇧R',
      checked: f.rulers,
    },
    {
      action: 'toggle-pixel-grid',
      label: t('design.pixelGrid'),
      shortcut: "⇧'",
      checked: f.pixelGrid,
    },
    {
      action: 'toggle-outline',
      label: t('design.outlineView'),
      shortcut: '⌘Y',
      checked: f.outline,
    },
    'separator',
    { action: 'zoom-in', label: t('design.zoomIn'), shortcut: '⌘+' },
    { action: 'zoom-out', label: t('design.zoomOut'), shortcut: '⌘-' },
    { action: 'zoom-fit', label: t('design.zoomToFit'), shortcut: '⇧1' },
    { action: 'zoom-100', label: t('design.zoomTo100Percent'), shortcut: '⇧0' },
    'separator',
    f.canEdit && {
      action: 'select-all',
      label: t('design.selectAll'),
      shortcut: '⌘A',
    },
  ]);
}
