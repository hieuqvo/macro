/**
 * The Layers panel, as in Photoshop: the active layer's blend mode,
 * opacity, fill, and locks at the top; the layers top to bottom (click
 * chooses, ⌘/Ctrl-click adds, Shift-click a range; drag to reorder or into
 * groups; double-click renames; right-click for the layer's menu); and the
 * new layer, group, mask, fill or adjustment, and delete buttons at the
 * bottom.
 */

import { t } from '@app/lib/i18n';
import { IS_MAC } from '@core/constant/isMac';
import {
  BLEND_MODES,
  type BlendMode,
  type LayerPatch,
  type LayerRow as Row,
} from '@core/psd-engine/types';
import { fireAndForget } from '@core/util/fireAndForget';
import ArrowsOutCardinal from '@icon/system/regular/arrows-out-cardinal.svg';
import Checkerboard from '@icon/system/regular/checkerboard.svg';
import CircleHalf from '@icon/system/regular/circle-half.svg';
import FolderSimplePlus from '@icon/system/regular/folder-simple-plus.svg';
import LockSimple from '@icon/system/regular/lock-simple.svg';
import PaintBrush from '@icon/system/regular/paint-brush.svg';
import Plus from '@icon/system/regular/plus.svg';
import SquareHalf from '@icon/system/regular/square-half.svg';
import Trash from '@icon/system/regular/trash.svg';
import { createSignal, For, onMount, Show } from 'solid-js';
import {
  createDragKeys,
  IconToggle,
  ScrubField,
  SelectField,
} from '../components/fields';
import { LayerRow } from '../components/layer-row';
import { MenuButton, type MenuEntry, MenuList } from '../components/menu-bar';
import { ADJUSTMENT_LABELS, ADJUSTMENT_TYPES } from '../core/adjustments';
import {
  type DropZone,
  dropPlacement,
  dropZone,
  rangeBetween,
  visibleRows,
} from '../core/layer-tree';
import { createLayerThumbnails } from '../primitives/create-layer-thumbnails';
import type { PsdCommands } from '../primitives/create-psd-commands';
import type { PsdEditor } from '../primitives/create-psd-editor';

const BLEND_LABELS: Record<BlendMode, string> = {
  get passThrough() {
    return t('design.passThrough');
  },
  get normal() {
    return t('design.normal');
  },
  get dissolve() {
    return t('design.dissolve');
  },
  get darken() {
    return t('design.darken');
  },
  get multiply() {
    return t('design.multiply');
  },
  get colorBurn() {
    return t('design.colorBurn');
  },
  get linearBurn() {
    return t('design.linearBurn');
  },
  get darkerColor() {
    return t('design.darkerColor');
  },
  get lighten() {
    return t('design.lighten');
  },
  get screen() {
    return t('design.screen');
  },
  get colorDodge() {
    return t('design.colorDodge');
  },
  get linearDodge() {
    return t('design.linearDodgeAdd');
  },
  get lighterColor() {
    return t('design.lighterColor');
  },
  get overlay() {
    return t('design.overlay');
  },
  get softLight() {
    return t('design.softLight');
  },
  get hardLight() {
    return t('design.hardLight');
  },
  get vividLight() {
    return t('design.vividLight');
  },
  get linearLight() {
    return t('design.linearLight');
  },
  get pinLight() {
    return t('design.pinLight');
  },
  get hardMix() {
    return t('design.hardMix');
  },
  get difference() {
    return t('design.difference');
  },
  get exclusion() {
    return t('design.exclusion');
  },
  get subtract() {
    return t('design.subtract');
  },
  get divide() {
    return t('design.divide');
  },
  get hue() {
    return t('design.hue');
  },
  get saturation() {
    return t('design.saturation');
  },
  get color() {
    return t('design.color');
  },
  get luminosity() {
    return t('design.luminosity');
  },
};

/** Where a dragged row is over the list. */
interface DropState {
  over: number;
  zone: DropZone;
}

const DRAG_TYPE = 'application/x-macro-psd-layers';

export function LayersPanel(props: {
  editor: PsdEditor;
  commands: PsdCommands;
}) {
  const { editor, commands } = props;
  const thumbnails = createLayerThumbnails({
    engine: editor.engine,
    version: editor.thumbVersion,
  });
  const maskThumbnails = createLayerThumbnails({
    engine: {
      thumbnail: (id, size) => editor.engine.maskThumbnail(id, size),
    },
    version: editor.thumbVersion,
  });
  const keys = createDragKeys('layer');
  const [drop, setDrop] = createSignal<DropState>();
  const [menu, setMenu] = createSignal<{ x: number; y: number }>();
  let dragged: number[] = [];

  const rows = () => {
    const concealed = editor.concealed();
    const all = visibleRows(editor.layers());
    return concealed.length === 0
      ? all
      : all.map((r) =>
          concealed.includes(r.id) ? { ...r, visible: true, shown: true } : r
        );
  };
  const active = () => editor.activeRow();
  const editable = () => editor.enabled();

  const setLayer = (patch: LayerPatch, key?: string) => {
    const ids = editor.selected();
    if (ids.length > 0)
      fireAndForget(editor.apply([patchOp(ids, patch)], key), 'psd-editor');
  };

  const choose = (row: Row, e: MouseEvent) => {
    const mod = IS_MAC ? e.metaKey : e.ctrlKey;
    const current = editor.selected();
    if (mod) {
      const next = current.includes(row.id)
        ? current.filter((id) => id !== row.id)
        : [row.id, ...current];
      editor.chooseLayers(next.length > 0 ? next : [row.id]);
    } else if (e.shiftKey && current[0] !== undefined)
      editor.chooseLayers([
        current[0],
        ...rangeBetween(rows(), current[0], row.id).filter(
          (id) => id !== current[0]
        ),
      ]);
    else editor.chooseLayers([row.id]);
  };

  const onDragOver = (e: DragEvent, row: Row) => {
    if (!e.dataTransfer?.types.includes(DRAG_TYPE)) return;
    e.preventDefault();
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const zone = dropZone(row, (e.clientY - r.top) / r.height);
    const placement = dropPlacement(editor.layers(), dragged, row, zone);
    e.dataTransfer.dropEffect = placement ? 'move' : 'none';
    setDrop(placement ? { over: row.id, zone } : undefined);
  };

  const onDrop = (e: DragEvent, row: Row) => {
    const state = drop();
    setDrop(undefined);
    if (!state || state.over !== row.id) return;
    e.preventDefault();
    const placement = dropPlacement(editor.layers(), dragged, row, state.zone);
    if (placement)
      fireAndForget(
        editor.apply([{ op: 'move', ids: dragged, ...placement }]),
        'psd-editor'
      );
  };

  const layerMenu = (): MenuEntry[] => {
    const row = active();
    const r = commands.run;
    const can = commands.available;
    return [
      {
        label: t('design.duplicateLayer'),
        onSelect: r.duplicate,
        testId: 'psd-layer-menu-duplicate',
      },
      {
        label: t('design.deleteLayer'),
        onSelect: r.deleteLayers,
        testId: 'psd-layer-menu-delete',
      },
      'divider',
      {
        label: t('design.groupLayers'),
        shortcut: IS_MAC ? '⌘G' : 'Ctrl+G',
        onSelect: r.group,
      },
      {
        label: t('design.ungroupLayers'),
        disabled: !can.group(),
        onSelect: r.ungroup,
      },
      'divider',
      {
        label: row?.clipping
          ? t('design.releaseClippingMask')
          : t('design.createClippingMask'),
        disabled: !row || row.background,
        onSelect: r.clippingMask,
        testId: 'psd-layer-menu-clipping',
      },
      {
        label: t('design.layerMask2'),
        disabled: !row || row.background,
        items: row?.hasMask
          ? [
              {
                label: row.maskDisabled
                  ? t('design.enable')
                  : t('design.disable'),
                onSelect: r.toggleMask,
              },
              { label: t('design.apply'), onSelect: () => r.deleteMask(true) },
              {
                label: t('design.deleteLabel'),
                onSelect: () => r.deleteMask(false),
                testId: 'psd-layer-menu-delete-mask',
              },
            ]
          : [
              {
                label: t('design.revealAll'),
                onSelect: () => r.addMask('revealAll'),
                testId: 'psd-layer-menu-mask-reveal',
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
              {
                label: t('design.fromTransparency'),
                onSelect: () => r.addMask('transparency'),
              },
            ],
      },
      { label: t('design.selectPixels'), onSelect: r.loadTransparency },
      'divider',
      {
        label: t('design.rasterizeLayer'),
        disabled: !row || row.kind === 'pixel' || row.kind === 'group',
        onSelect: r.rasterize,
        testId: 'psd-layer-menu-rasterize',
      },
      {
        label: t('design.mergeDown'),
        shortcut: IS_MAC ? '⌘E' : 'Ctrl+E',
        disabled: !can.mergeDown(),
        onSelect: r.mergeDown,
        testId: 'psd-layer-menu-merge-down',
      },
      { label: t('design.exportAsPng'), onSelect: r.exportLayer },
    ];
  };

  const newMenu = (): MenuEntry[] => [
    {
      label: t('design.solidColor2'),
      onSelect: () =>
        fireAndForget(commands.run.newFill('solid'), 'psd-editor'),
      testId: 'psd-new-fill-solid',
    },
    {
      label: t('design.gradient2'),
      onSelect: () =>
        fireAndForget(commands.run.newFill('gradient'), 'psd-editor'),
    },
    'divider',
    ...ADJUSTMENT_TYPES.map((type) => ({
      label: ADJUSTMENT_LABELS[type],
      testId: `psd-new-adjustment-${type}`,
      onSelect: () =>
        fireAndForget(commands.run.newAdjustment(type), 'psd-editor'),
    })),
  ];

  return (
    <div class="flex min-h-0 flex-1 flex-col" data-testid="psd-layers-panel">
      <div class="flex flex-col gap-1.5 border-edge-muted border-b px-3 py-2">
        <div class="flex items-center justify-between">
          <h3 class="font-semibold text-ink text-xs">{t('design.layers')}</h3>
          <MenuButton
            label={t('design.layerMenu')}
            testId="psd-layer-menu"
            items={layerMenu()}
            disabled={!editable() || !active()}
          >
            <span class="font-bold text-sm leading-none">⋯</span>
          </MenuButton>
        </div>
        <Show when={active()}>
          {(row) => {
            const locks = () => row().locks;
            const allLocked = () =>
              locks().transparency && locks().pixels && locks().position;
            return (
              <>
                <div class="flex items-center gap-2">
                  <div class="min-w-0 flex-1">
                    <SelectField
                      value={row().blend}
                      options={BLEND_MODES.filter(
                        (m) => m !== 'passThrough' || row().kind === 'group'
                      ).map((m) => ({ value: m, label: BLEND_LABELS[m] }))}
                      disabled={!editable()}
                      testId="psd-blend-mode"
                      onChange={(blend) => setLayer({ blend })}
                    />
                  </div>
                  <ScrubField
                    label={t('design.opacity')}
                    value={Math.round((row().opacity / 255) * 100)}
                    min={0}
                    max={100}
                    unit="%"
                    disabled={!editable()}
                    testId="psd-layer-opacity"
                    onChange={(v, done) => {
                      setLayer(
                        { opacity: Math.round((v / 100) * 255) },
                        keys.key('opacity')
                      );
                      if (done) keys.end();
                    }}
                  />
                </div>
                <div class="flex items-center gap-0.5">
                  <span class="mr-1 text-ink-muted text-xs">
                    {t('design.lock')}
                  </span>
                  <IconToggle
                    label={t('design.lockTransparentPixels')}
                    on={locks().transparency}
                    disabled={!editable()}
                    testId="psd-lock-transparency"
                    onChange={(transparency) =>
                      setLayer({ locks: { ...locks(), transparency } })
                    }
                  >
                    <Checkerboard class="size-3.5" />
                  </IconToggle>
                  <IconToggle
                    label={t('design.lockImagePixels')}
                    on={locks().pixels}
                    disabled={!editable()}
                    testId="psd-lock-pixels"
                    onChange={(pixels) =>
                      setLayer({ locks: { ...locks(), pixels } })
                    }
                  >
                    <PaintBrush class="size-3.5" />
                  </IconToggle>
                  <IconToggle
                    label={t('design.lockPosition')}
                    on={locks().position}
                    disabled={!editable()}
                    testId="psd-lock-position"
                    onChange={(position) =>
                      setLayer({ locks: { ...locks(), position } })
                    }
                  >
                    <ArrowsOutCardinal class="size-3.5" />
                  </IconToggle>
                  <IconToggle
                    label={t('design.lockAll')}
                    on={allLocked()}
                    disabled={!editable()}
                    testId="psd-lock-all"
                    onChange={(all) =>
                      setLayer({
                        locks: {
                          ...locks(),
                          transparency: all,
                          pixels: all,
                          position: all,
                        },
                      })
                    }
                  >
                    <LockSimple class="size-3.5" />
                  </IconToggle>
                  <span class="flex-1" />
                  <ScrubField
                    label={t('design.fillOpacity')}
                    value={Math.round((row().fillOpacity / 255) * 100)}
                    min={0}
                    max={100}
                    unit="%"
                    disabled={!editable()}
                    testId="psd-layer-fill"
                    onChange={(v, done) => {
                      setLayer(
                        { fillOpacity: Math.round((v / 100) * 255) },
                        keys.key('fill')
                      );
                      if (done) keys.end();
                    }}
                  />
                </div>
              </>
            );
          }}
        </Show>
      </div>
      <div
        role="tree"
        aria-label={t('design.layers')}
        class="min-h-0 flex-1 overflow-y-auto"
        data-testid="psd-layer-list"
        onDragLeave={(e) => {
          if (
            !(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)
          )
            setDrop(undefined);
        }}
      >
        <For each={rows()}>
          {(row) => (
            <div
              onDragOver={(e) => onDragOver(e, row)}
              onDrop={(e) => onDrop(e, row)}
            >
              <LayerRow
                row={row}
                selected={editor.selected().includes(row.id)}
                maskTarget={
                  editor.target() === 'mask' && editor.active() === row.id
                }
                thumbnail={
                  row.kind === 'group' ||
                  row.kind === 'adjustment' ||
                  row.kind === 'text'
                    ? null
                    : thumbnails.url(row.id)
                }
                maskThumbnail={
                  row.hasMask ? maskThumbnails.url(row.id) : undefined
                }
                editable={editable()}
                dropZone={drop()?.over === row.id ? drop()?.zone : undefined}
                onChoose={(e) => choose(row, e)}
                onChooseMask={() => editor.chooseLayers([row.id], 'mask')}
                onToggleVisible={() =>
                  fireAndForget(
                    editor.apply([
                      patchOp([row.id], { visible: !row.visible }),
                    ]),
                    'psd-editor'
                  )
                }
                onToggleOpen={() =>
                  fireAndForget(
                    editor.apply([patchOp([row.id], { open: !row.open })]),
                    'psd-editor'
                  )
                }
                onToggleEffects={() =>
                  fireAndForget(toggleEffects(row.id), 'psd-editor')
                }
                onRename={(name) =>
                  fireAndForget(
                    editor.apply([patchOp([row.id], { name })]),
                    'psd-editor'
                  )
                }
                onContextMenu={(e) => {
                  if (!editor.selected().includes(row.id))
                    editor.chooseLayers([row.id]);
                  setMenu({ x: e.clientX, y: e.clientY });
                }}
                onDragStart={(e) => {
                  dragged = editor.selected().includes(row.id)
                    ? editor.selected()
                    : [row.id];
                  e.dataTransfer?.setData(DRAG_TYPE, dragged.join(','));
                  if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
                }}
              />
            </div>
          )}
        </For>
      </div>
      <Show when={editable()}>
        <div class="flex items-center justify-end gap-0.5 border-edge-muted border-t px-2 py-1">
          <MenuButton
            label={t('design.newFillAdjustmentLayer')}
            testId="psd-new-adjustment"
            items={newMenu()}
            up
          >
            <CircleHalf class="size-4" />
          </MenuButton>
          <button
            type="button"
            aria-label={t('design.addALayerMask')}
            title={t('design.addALayerMask')}
            data-testid="psd-add-mask"
            disabled={!active() || active()?.background || active()?.hasMask}
            class="flex size-7 items-center justify-center rounded-md text-ink-muted hover:bg-hover hover:text-ink disabled:opacity-40"
            onClick={() =>
              commands.run.addMask(
                editor.hasSelection() ? 'revealSelection' : 'revealAll'
              )
            }
          >
            <SquareHalf class="size-4" />
          </button>
          <button
            type="button"
            aria-label={t('design.newGroup')}
            title={t('design.newGroup')}
            data-testid="psd-new-group"
            class="flex size-7 items-center justify-center rounded-md text-ink-muted hover:bg-hover hover:text-ink"
            onClick={commands.run.newGroup}
          >
            <FolderSimplePlus class="size-4" />
          </button>
          <button
            type="button"
            aria-label={t('design.newLayer')}
            title={t('design.newLayerShortcut', {
              shortcut: IS_MAC ? '⇧⌘N' : 'Ctrl+⇧N',
            })}
            data-testid="psd-new-layer"
            class="flex size-7 items-center justify-center rounded-md text-ink-muted hover:bg-hover hover:text-ink"
            onClick={commands.run.newLayer}
          >
            <Plus class="size-4" />
          </button>
          <button
            type="button"
            aria-label={t('design.deleteLayer2')}
            title={t('design.deleteLayer2')}
            data-testid="psd-delete-layer"
            disabled={!active()}
            class="flex size-7 items-center justify-center rounded-md text-ink-muted hover:bg-hover hover:text-ink disabled:opacity-40"
            onClick={commands.run.deleteLayers}
          >
            <Trash class="size-4" />
          </button>
        </div>
      </Show>
      <Show when={menu()}>
        {(at) => (
          <ContextMenu
            at={at()}
            items={layerMenu()}
            onClose={() => setMenu(undefined)}
          />
        )}
      </Show>
    </div>
  );

  async function toggleEffects(id: number) {
    const info = await editor.enqueue(() => editor.engine.layerInfo(id));
    if (!info?.effects) return;
    await editor.apply([
      {
        op: 'setEffects',
        id,
        effects: { ...info.effects, enabled: !info.effects.enabled },
      },
    ]);
  }
}

function patchOp(ids: number[], patch: LayerPatch) {
  return { op: 'setLayer' as const, ids, ...patch };
}

/** Space kept between a menu and the window's edge, in pixels. */
const MENU_MARGIN = 8;

/**
 * The layer menu at the pointer (right-click on a row), kept inside the
 * window; its submenus open leftward when there is no room on the right.
 */
function ContextMenu(props: {
  at: { x: number; y: number };
  items: MenuEntry[];
  onClose: () => void;
}) {
  const [place, setPlace] = createSignal({ ...props.at, flip: false });
  let menu!: HTMLDivElement;
  onMount(() => {
    const r = menu.getBoundingClientRect();
    const x = Math.max(
      MENU_MARGIN,
      Math.min(props.at.x, window.innerWidth - r.width - MENU_MARGIN)
    );
    const y = Math.max(
      MENU_MARGIN,
      Math.min(props.at.y, window.innerHeight - r.height - MENU_MARGIN)
    );
    setPlace({ x, y, flip: x + r.width * 2 > window.innerWidth });
  });
  return (
    <div
      class="fixed inset-0 z-50"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) props.onClose();
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        props.onClose();
      }}
    >
      <div
        ref={menu}
        class="absolute"
        style={{ left: `${place().x}px`, top: `${place().y}px` }}
        data-testid="psd-layer-context-menu"
      >
        <MenuList
          items={props.items}
          onDone={props.onClose}
          submenusLeft={place().flip}
        />
      </div>
    </div>
  );
}
