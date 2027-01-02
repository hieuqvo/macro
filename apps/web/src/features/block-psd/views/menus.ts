/**
 * The menu bar's menus (File, Edit, Image, Layer, Select, Filter, View),
 * built from what the editor can do now.
 */

import { t } from '@app/lib/i18n';
import { fireAndForget } from '@core/util/fireAndForget';
import type { MenuDefinition, MenuEntry } from '../components/menu-bar';
import { ADJUSTMENT_LABELS, ADJUSTMENT_TYPES } from '../core/adjustments';
import { FILTER_KINDS, FILTER_TITLES } from '../core/filters';
import type { PsdCommands } from '../primitives/create-psd-commands';
import type { PsdEditor } from '../primitives/create-psd-editor';
import type { PsdView } from '../primitives/create-psd-view';

export function buildMenus(args: {
  editor: PsdEditor;
  view: PsdView;
  commands: PsdCommands;
  mac: boolean;
}): MenuDefinition[] {
  const { editor, view, commands } = args;
  const r = commands.run;
  const can = commands.available;
  const edit = editor.enabled();
  const k = (mac: string, other: string) => (args.mac ? mac : other);
  const mod = (key: string) => k(`⌘${key}`, `Ctrl+${key}`);
  const shiftMod = (key: string) => k(`⇧⌘${key}`, `Ctrl+⇧${key}`);

  const file: MenuEntry[] = [
    {
      label: t('design.downloadPsd'),
      onSelect: r.downloadPsd,
      testId: 'psd-menu-download',
    },
    'divider',
    {
      label: t('design.exportAsPng2'),
      onSelect: r.exportPng,
      testId: 'psd-menu-export-png',
    },
    {
      label: t('design.exportAsJpeg'),
      onSelect: r.exportJpeg,
      testId: 'psd-menu-export-jpeg',
    },
    {
      label: t('design.exportLayerAsPng'),
      disabled: !can.layer(),
      onSelect: r.exportLayer,
      testId: 'psd-menu-export-layer',
    },
  ];

  const editMenu: MenuEntry[] = [
    {
      label: t('design.undo'),
      shortcut: mod('Z'),
      disabled: !edit || !editor.canUndo(),
      onSelect: r.undo,
      testId: 'psd-menu-undo',
    },
    {
      label: t('design.redo'),
      shortcut: shiftMod('Z'),
      disabled: !edit || !editor.canRedo(),
      onSelect: r.redo,
      testId: 'psd-menu-redo',
    },
    'divider',
    {
      label: t('design.cut'),
      shortcut: mod('X'),
      disabled: !edit || !can.selection(),
      onSelect: r.cut,
    },
    {
      label: t('design.copy'),
      shortcut: mod('C'),
      disabled: !can.layer(),
      onSelect: r.copy,
      testId: 'psd-menu-copy',
    },
    {
      label: t('design.copyMerged'),
      shortcut: shiftMod('C'),
      onSelect: r.copyMerged,
    },
    {
      label: t('design.paste'),
      shortcut: mod('V'),
      disabled: !edit,
      onSelect: r.paste,
      testId: 'psd-menu-paste',
    },
    'divider',
    {
      label: t('design.fillWithForeground'),
      shortcut: k('⌥⌫', 'Alt+⌫'),
      disabled: !edit || !can.pixels(),
      onSelect: r.fillForeground,
      testId: 'psd-menu-fill',
    },
    {
      label: t('design.fillWithBackground'),
      shortcut: mod('⌫'),
      disabled: !edit || !can.pixels(),
      onSelect: r.fillBackground,
    },
    {
      label: t('design.clear'),
      shortcut: '⌫',
      disabled: !edit || !can.selection(),
      onSelect: r.delete,
    },
    'divider',
    {
      label: t('design.freeTransform'),
      shortcut: mod('T'),
      disabled: !edit || !can.layer(),
      onSelect: r.freeTransform,
      testId: 'psd-menu-free-transform',
    },
    {
      label: t('design.transform'),
      disabled: !edit || !can.layer(),
      items: [
        {
          label: t('design.rotate180Degrees'),
          onSelect: () => r.rotateLayer(2),
        },
        {
          label: t('design.rotate90DegreesClockwise'),
          onSelect: () => r.rotateLayer(1),
        },
        {
          label: t('design.rotate90DegreesCounterClockwise'),
          onSelect: () => r.rotateLayer(3),
        },
        'divider',
        {
          label: t('design.flipHorizontal2'),
          onSelect: () => r.flipLayer(true),
          testId: 'psd-menu-flip-layer-h',
        },
        {
          label: t('design.flipVertical2'),
          onSelect: () => r.flipLayer(false),
        },
      ],
    },
  ];

  const image: MenuEntry[] = [
    {
      label: t('design.mode'),
      items: [
        {
          label: 'RGB Color',
          checked: editor.summary().mode === 'rgb',
          disabled:
            editor.summary().mode === 'rgb' && editor.summary().depth === 8,
          onSelect: r.convertToRgb,
          testId: 'psd-menu-convert-rgb',
        },
      ],
    },
    {
      label: t('design.adjustments'),
      disabled: !edit || !can.pixels(),
      items: [
        ...ADJUSTMENT_TYPES.map((type) => ({
          label: `${ADJUSTMENT_LABELS[type]}…`,
          testId: `psd-menu-adjust-${type}`,
          onSelect: () => r.openAdjust(type),
        })),
        'divider' as const,
        { label: t('design.desaturate'), onSelect: r.desaturate },
      ],
    },
    'divider',
    {
      label: t('design.imageSize2'),
      disabled: !edit,
      onSelect: () => r.openDialog({ kind: 'imageSize' }),
      testId: 'psd-menu-image-size',
    },
    {
      label: t('design.canvasSize2'),
      disabled: !edit,
      onSelect: () => r.openDialog({ kind: 'canvasSize' }),
      testId: 'psd-menu-canvas-size',
    },
    {
      label: t('design.resolution2'),
      disabled: !edit,
      onSelect: () => r.openDialog({ kind: 'resolution' }),
    },
    {
      label: t('design.imageRotation'),
      disabled: !edit,
      items: [
        { label: '180°', onSelect: () => r.rotateCanvas(2) },
        {
          label: '90° Clockwise',
          onSelect: () => r.rotateCanvas(1),
          testId: 'psd-menu-rotate-cw',
        },
        { label: '90° Counter Clockwise', onSelect: () => r.rotateCanvas(3) },
        'divider',
        {
          label: t('design.flipCanvasHorizontal'),
          onSelect: () => r.flipCanvas(true),
        },
        {
          label: t('design.flipCanvasVertical'),
          onSelect: () => r.flipCanvas(false),
        },
      ],
    },
    {
      label: t('design.cropToSelection'),
      disabled: !edit || !can.selection(),
      onSelect: r.cropToSelection,
      testId: 'psd-menu-crop-selection',
    },
    'divider',
    {
      label: t('design.flattenImage'),
      disabled: !edit,
      onSelect: r.flatten,
      testId: 'psd-menu-flatten',
    },
  ];

  const layer: MenuEntry[] = [
    {
      label: t('design.newLayer2'),
      shortcut: shiftMod('N'),
      disabled: !edit,
      onSelect: r.newLayer,
      testId: 'psd-menu-new-layer',
    },
    { label: t('design.newGroup2'), disabled: !edit, onSelect: r.newGroup },
    {
      label: t('design.newFillLayer'),
      disabled: !edit,
      items: [
        {
          label: t('design.solidColor'),
          onSelect: () => fireAndForget(r.newFill('solid'), 'psd-editor'),
        },
        {
          label: t('design.gradient'),
          onSelect: () => fireAndForget(r.newFill('gradient'), 'psd-editor'),
        },
      ],
    },
    {
      label: t('design.newAdjustmentLayer'),
      disabled: !edit,
      items: ADJUSTMENT_TYPES.map((type) => ({
        label: ADJUSTMENT_LABELS[type],
        onSelect: () => fireAndForget(r.newAdjustment(type), 'psd-editor'),
      })),
    },
    'divider',
    {
      label: t('design.duplicateLayer'),
      disabled: !edit || !can.layer(),
      onSelect: r.duplicate,
    },
    {
      label: t('design.deleteLayer'),
      disabled: !edit || !can.layer(),
      onSelect: r.deleteLayers,
    },
    {
      label: t('design.layerViaCopy'),
      shortcut: mod('J'),
      disabled: !edit || !can.pixels(),
      onSelect: r.layerViaCopy,
    },
    {
      label: t('design.layerViaCut'),
      shortcut: shiftMod('J'),
      disabled: !edit || !can.pixels(),
      onSelect: r.layerViaCut,
    },
    'divider',
    {
      label: t('design.layerMask2'),
      disabled: !edit || !can.layer(),
      items: can.mask()
        ? [
            { label: t('design.disableEnable'), onSelect: r.toggleMask },
            { label: t('design.apply'), onSelect: () => r.deleteMask(true) },
            {
              label: t('design.deleteLabel'),
              onSelect: () => r.deleteMask(false),
            },
          ]
        : [
            {
              label: t('design.revealAll'),
              onSelect: () => r.addMask('revealAll'),
              testId: 'psd-menu-mask-reveal-all',
            },
            {
              label: t('design.hideAll'),
              onSelect: () => r.addMask('hideAll'),
            },
            {
              label: t('design.revealSelection'),
              disabled: !can.selection(),
              onSelect: () => r.addMask('revealSelection'),
            },
            {
              label: t('design.hideSelection'),
              disabled: !can.selection(),
              onSelect: () => r.addMask('hideSelection'),
            },
          ],
    },
    {
      label: t('design.createReleaseClippingMask'),
      shortcut: k('⌥⌘G', 'Ctrl+Alt+G'),
      disabled: !edit || !can.layer(),
      onSelect: r.clippingMask,
    },
    'divider',
    {
      label: t('design.groupLayers'),
      shortcut: mod('G'),
      disabled: !edit || !can.layer(),
      onSelect: r.group,
      testId: 'psd-menu-group',
    },
    {
      label: t('design.ungroupLayers'),
      shortcut: shiftMod('G'),
      disabled: !edit || !can.group(),
      onSelect: r.ungroup,
    },
    {
      label: t('design.rasterize'),
      disabled: !edit || !can.layer(),
      onSelect: r.rasterize,
    },
    'divider',
    {
      label: t('design.mergeDown'),
      shortcut: mod('E'),
      disabled: !edit || !can.mergeDown(),
      onSelect: r.mergeDown,
      testId: 'psd-menu-merge-down',
    },
    {
      label: t('design.mergeVisible'),
      disabled: !edit,
      onSelect: r.mergeVisible,
    },
    { label: t('design.flattenImage'), disabled: !edit, onSelect: r.flatten },
  ];

  const select: MenuEntry[] = [
    {
      label: t('design.all'),
      shortcut: mod('A'),
      onSelect: r.selectAll,
      testId: 'psd-menu-select-all',
    },
    {
      label: t('design.deselect'),
      shortcut: mod('D'),
      disabled: !can.selection(),
      onSelect: r.deselect,
      testId: 'psd-menu-deselect',
    },
    {
      label: t('design.inverse'),
      shortcut: shiftMod('I'),
      onSelect: r.invertSelection,
    },
    'divider',
    {
      label: t('design.feather2'),
      shortcut: '⇧F6',
      disabled: !can.selection(),
      onSelect: () => r.openDialog({ kind: 'feather' }),
    },
    {
      label: t('design.expand2'),
      disabled: !can.selection(),
      onSelect: () => r.openDialog({ kind: 'expand', contract: false }),
    },
    {
      label: t('design.contract'),
      disabled: !can.selection(),
      onSelect: () => r.openDialog({ kind: 'expand', contract: true }),
    },
    'divider',
    {
      label: t('design.loadLayerTransparency'),
      disabled: !can.layer(),
      onSelect: r.loadTransparency,
    },
  ];

  const filter: MenuEntry[] = [
    ...FILTER_KINDS.map((kind) => ({
      label: `${FILTER_TITLES[kind]}…`,
      disabled: !edit || !can.pixels(),
      testId: `psd-menu-filter-${kind}`,
      onSelect: () => r.openFilter(kind),
    })),
  ];

  const viewMenu: MenuEntry[] = [
    { label: t('design.zoomIn2'), shortcut: mod('+'), onSelect: r.zoomIn },
    { label: t('design.zoomOut2'), shortcut: mod('−'), onSelect: r.zoomOut },
    {
      label: t('design.fitOnScreen'),
      shortcut: mod('0'),
      onSelect: r.zoomFit,
      testId: 'psd-menu-fit',
    },
    {
      label: '100%',
      shortcut: mod('1'),
      onSelect: r.zoom100,
      testId: 'psd-menu-100',
    },
    'divider',
    {
      label: t('design.pixelGrid2'),
      checked: view.pixelGrid(),
      onSelect: r.togglePixelGrid,
    },
  ];

  return [
    { title: t('design.file'), testId: 'psd-menu-file', items: file },
    { title: t('design.edit'), testId: 'psd-menu-edit', items: editMenu },
    { title: t('design.image'), testId: 'psd-menu-image', items: image },
    { title: t('design.layer'), testId: 'psd-menu-layer', items: layer },
    { title: t('design.select'), testId: 'psd-menu-select', items: select },
    { title: t('design.filter'), testId: 'psd-menu-filter', items: filter },
    { title: t('design.view'), testId: 'psd-menu-view', items: viewMenu },
  ];
}
