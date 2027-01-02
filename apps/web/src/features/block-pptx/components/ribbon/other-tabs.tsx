import { deckLabel } from '../../core/deck-text';
/**
 * The Design, Slide Show, View, and Shape Format tabs.
 */

import { t } from '@app/lib/i18n';
import {
  NumberField,
  PopoverItem,
  PopoverLabel,
  PopoverRow,
  PopoverSeparator,
  RibbonButton,
  RibbonGroup,
  RibbonPopover,
  RibbonRow,
  RibbonStack,
  RibbonTextButton,
  SizeFields,
} from '@core/component/OfficeRibbon/controls';
import type { TransitionKind } from '@core/pptx-engine/types';
import { fireAndForget } from '@core/util/fireAndForget';
import ArrowDown from '@icon/system/regular/arrow-down.svg';
import ArrowUp from '@icon/system/regular/arrow-up.svg';
import ArrowsOut from '@icon/system/regular/arrows-out.svg';
import EyeSlash from '@icon/system/regular/eye-slash.svg';
import GearSix from '@icon/system/regular/gear-six.svg';
import GridFour from '@icon/system/regular/grid-four.svg';
import Layout from '@icon/system/regular/layout.svg';
import MagnifyingGlassMinus from '@icon/system/regular/magnifying-glass-minus.svg';
import MagnifyingGlassPlus from '@icon/system/regular/magnifying-glass-plus.svg';
import Notepad from '@icon/system/regular/notepad.svg';
import PaintBrushBroad from '@icon/system/regular/paint-brush-broad.svg';
import PaintBucket from '@icon/system/regular/paint-bucket.svg';
import Palette from '@icon/system/regular/palette.svg';
import PenNib from '@icon/system/regular/pen-nib.svg';
import Play from '@icon/system/regular/play.svg';
import Presentation from '@icon/system/regular/presentation.svg';
import ProjectorScreen from '@icon/system/regular/projector-screen.svg';
import Rectangle from '@icon/system/regular/rectangle.svg';
import Ruler from '@icon/system/regular/ruler.svg';
import ShapesIcon from '@icon/system/regular/shapes.svg';
import SquaresFour from '@icon/system/regular/squares-four.svg';
import Stack from '@icon/system/regular/stack.svg';
import { For, Show } from 'solid-js';
import { boxOf } from '../../core/geometry';
import { swatchCss } from '../../core/palette';
import { GRID_SPACINGS } from '../../core/rulers';
import { unionBounds } from '../../core/selection';
import { COLOR_SETS, type ColorSet, FONT_PAIRS } from '../../core/themes';
import { GuidesIcon } from '../guides';
import { ColorPicker } from './color-picker';
import { SlideSizeGroup } from './deck-setup-controls';
import { ShapeEffectsMenu, TextEffectsMenu } from './effects-menu';
import { ArrangeMenu, FillMenu, OutlineMenu } from './home-tab';
import { useRibbon } from './ribbon';
import { ShapeGallery } from './shape-gallery';
import { EditShapeMenu, MergeShapesMenu } from './shape-geometry-menus';

export function DesignTab() {
  const env = useRibbon();
  const ro = () => env.readonly();
  return (
    <>
      <RibbonGroup label={t('deck.variants')} icon={<Palette />}>
        <RibbonPopover
          large
          label={t('deck.themeColors')}
          text={t('deck.colors')}
          icon={
            <span class="flex gap-px">
              <For each={accentsOf(env)}>
                {(css) => (
                  <span
                    class="h-3 w-1 rounded-sm"
                    style={{ background: css }}
                  />
                )}
              </For>
            </span>
          }
          disabled={ro()}
          testId="pptx-theme-colors"
        >
          {(close) => (
            <div class="flex max-h-[60vh] min-w-64 flex-col overflow-y-auto">
              <For each={COLOR_SETS}>
                {(colorSet) => (
                  <PopoverRow
                    active={isCurrentSet(env, colorSet)}
                    testId={`pptx-theme-colors-${colorSet.name}`}
                    onClick={() => {
                      close();
                      fireAndForget(
                        env.commands.setThemeColors(
                          colorSet.colors,
                          colorSet.name
                        ),
                        'pptx-editor'
                      );
                    }}
                  >
                    <span class="flex gap-px">
                      <For
                        each={[
                          'dk2',
                          'lt2',
                          'accent1',
                          'accent2',
                          'accent3',
                          'accent4',
                          'accent5',
                          'accent6',
                        ]}
                      >
                        {(slot) => (
                          <span
                            class="size-3 border border-edge-muted"
                            style={{ background: `#${colorSet.colors[slot]}` }}
                          />
                        )}
                      </For>
                    </span>
                    {colorSet.name}
                  </PopoverRow>
                )}
              </For>
            </div>
          )}
        </RibbonPopover>
        <RibbonPopover
          large
          label={t('deck.themeFonts')}
          text={t('deck.fonts')}
          icon={<span class="font-serif text-sm leading-none">Aa</span>}
          disabled={ro()}
          testId="pptx-theme-fonts"
        >
          {(close) => (
            <div class="flex max-h-[60vh] min-w-64 flex-col overflow-y-auto">
              <For each={FONT_PAIRS}>
                {(pair) => (
                  <PopoverRow
                    active={
                      env.deck()?.themeFonts?.major === pair.major &&
                      env.deck()?.themeFonts?.minor === pair.minor
                    }
                    testId={`pptx-theme-fonts-${pair.name}`}
                    onClick={() => {
                      close();
                      fireAndForget(
                        env.commands.setThemeFonts(
                          pair.major,
                          pair.minor,
                          pair.name
                        ),
                        'pptx-editor'
                      );
                    }}
                  >
                    <span class="flex flex-col">
                      <span class="text-ink-muted text-xs">{pair.name}</span>
                      <span
                        class="text-base"
                        style={{ 'font-family': `"${pair.major}", serif` }}
                      >
                        {pair.major}
                      </span>
                      <span
                        class="text-xs"
                        style={{ 'font-family': `"${pair.minor}", sans-serif` }}
                      >
                        {pair.minor}
                      </span>
                    </span>
                  </PopoverRow>
                )}
              </For>
            </div>
          )}
        </RibbonPopover>
        <RibbonPopover
          large
          label={t('deck.backgroundColor')}
          text={t('deck.background')}
          icon={<PaintBucket />}
          disabled={ro()}
          testId="pptx-background"
        >
          {(close) => (
            <div class="flex flex-col gap-1">
              <ColorPicker
                themeGrid={env.themeGrid()}
                standard={env.standardColors}
                noneLabel={t('deck.resetToLayoutBackground')}
                onPick={(v) => {
                  close();
                  fireAndForget(
                    env.commands.setBackground(
                      v ? { kind: 'solid', color: v } : null
                    ),
                    'pptx-editor'
                  );
                }}
              />
            </div>
          )}
        </RibbonPopover>
      </RibbonGroup>
      <SlideSizeGroup>
        <RibbonTextButton
          large
          aria-label={t('deck.formatBackground2')}
          disabled={ro()}
          onClick={() => env.openFormatPane('background')}
        >
          <PaintBrushBroad />
          {t('deck.formatBackground3')}
        </RibbonTextButton>
      </SlideSizeGroup>
    </>
  );
}

/** Whether the deck's accents are exactly `colorSet`'s. */
function isCurrentSet(
  env: ReturnType<typeof useRibbon>,
  colorSet: ColorSet
): boolean {
  const accents = accentsOf(env);
  return (
    accents.length === 6 &&
    accents.every(
      (css, i) =>
        css.replace('#', '').toUpperCase() === colorSet.colors[`accent${i + 1}`]
    )
  );
}

/** The deck's accent colors, for small previews. */
function accentsOf(env: ReturnType<typeof useRibbon>): string[] {
  return (env.deck()?.themeColors ?? [])
    .filter(([slot]) => slot.startsWith('accent'))
    .map(([, css]) => css);
}

export function SlideShowTab() {
  const env = useRibbon();
  return (
    <>
      <RibbonGroup label={t('deck.startSlideShow')} icon={<Play />}>
        <RibbonTextButton
          large
          aria-label={t('deck.fromBeginning')}
          tooltip={t('deck.fromBeginningF5')}
          data-testid="pptx-present-start"
          onClick={() => env.present(false)}
        >
          <Play class="size-4" />
          {t('deck.fromBeginning')}
        </RibbonTextButton>
        <RibbonTextButton
          large
          aria-label={t('deck.fromCurrentSlide')}
          tooltip={t('deck.fromCurrentSlideShiftF5')}
          onClick={() => env.present(true)}
        >
          <ProjectorScreen class="size-4" />
          {t('deck.fromCurrentSlide')}
        </RibbonTextButton>
        <RibbonTextButton
          large
          aria-label={t('deck.presenterView')}
          tooltip={t('deck.presenterViewNotesNextSlide')}
          data-testid="pptx-present-presenter"
          onClick={() => env.present(true, true)}
        >
          <Presentation class="size-4" />
          {t('deck.presenterView')}
        </RibbonTextButton>
      </RibbonGroup>
      <RibbonGroup label={t('deck.setUp')} icon={<EyeSlash />}>
        <RibbonTextButton
          large
          aria-label={t('deck.hideSlide')}
          disabled={env.readonly()}
          onClick={() => {
            const s = env.slide();
            if (s) fireAndForget(env.commands.toggleHidden(s), 'pptx-editor');
          }}
        >
          <EyeSlash class="size-4" />
          {env.slide()?.hidden ? t('deck.unhideSlide') : t('deck.hideSlide')}
        </RibbonTextButton>
      </RibbonGroup>
    </>
  );
}

export function ViewTab() {
  const env = useRibbon();
  const view = () => env.view.options();
  // What the slide is drawn at, Fit included: the box shows it and the
  // zoom buttons step from it, as the status bar does.
  const percent = () => Math.round(env.zoomLevel() * 100) || undefined;
  return (
    <>
      <RibbonGroup label={t('deck.presentationViews')} icon={<Rectangle />}>
        <RibbonTextButton
          large
          aria-label={t('deck.normal')}
          aria-pressed={!env.sorter()}
          onClick={() => env.setSorter(false)}
        >
          <Rectangle class="size-4" />
          {t('deck.normal')}
        </RibbonTextButton>
        <RibbonTextButton
          large
          aria-label={t('deck.slideSorter')}
          aria-pressed={env.sorter()}
          data-testid="pptx-tab-view-sorter"
          onClick={() => env.setSorter(true)}
        >
          <SquaresFour class="size-4" />
          {t('deck.slideSorter')}
        </RibbonTextButton>
      </RibbonGroup>
      <Show when={env.openSlideMaster}>
        {(open) => (
          <RibbonGroup label={t('deck.masterViews')} icon={<Layout />}>
            <RibbonTextButton
              large
              aria-label={t('deck.slideMaster')}
              tooltip={t('deck.slideMasterEditSlideMasters')}
              data-testid="pptx-view-slide-master"
              onClick={() => open()()}
            >
              <Layout class="size-4" />
              {t('deck.slideMaster')}
            </RibbonTextButton>
          </RibbonGroup>
        )}
      </Show>
      <RibbonGroup label={t('deck.zoom')} icon={<MagnifyingGlassPlus />}>
        <RibbonStack>
          <RibbonRow>
            <RibbonButton
              aria-label={t('deck.zoomOut')}
              tooltip={t('deck.zoomOutCmd')}
              onClick={() =>
                env.setZoom(Math.max(0.1, (env.zoomLevel() || 1) / 1.25))
              }
            >
              <MagnifyingGlassMinus />
            </RibbonButton>
            <NumberField
              label={t('deck.zoom')}
              testId="pptx-ribbon-zoom"
              unit="%"
              value={percent()}
              min={10}
              max={400}
              step={10}
              precision={0}
              commitUnchanged
              onCommit={(v) => env.setZoom(v / 100)}
            />
            <RibbonButton
              aria-label={t('deck.zoomIn')}
              tooltip={t('deck.zoomInCmd')}
              onClick={() =>
                env.setZoom(Math.min(4, (env.zoomLevel() || 1) * 1.25))
              }
            >
              <MagnifyingGlassPlus />
            </RibbonButton>
          </RibbonRow>
        </RibbonStack>
        <RibbonTextButton
          large
          aria-label={t('deck.fitToWindow')}
          onClick={() => env.setZoom('fit')}
        >
          <ArrowsOut class="size-4" />
          {t('deck.fit')}
        </RibbonTextButton>
      </RibbonGroup>
      <RibbonGroup label={t('deck.show')} icon={<Ruler />}>
        <RibbonStack>
          <RibbonTextButton
            aria-label={t('deck.ruler')}
            aria-pressed={view().ruler}
            data-testid="pptx-view-ruler"
            onClick={() => env.view.set({ ruler: !view().ruler })}
          >
            <Ruler class="size-4" />
            {t('deck.ruler')}
          </RibbonTextButton>
          <RibbonTextButton
            aria-label={t('deck.gridlines')}
            aria-pressed={view().gridlines}
            data-testid="pptx-view-gridlines"
            onClick={() => env.view.set({ gridlines: !view().gridlines })}
          >
            <GridFour class="size-4" />
            {t('deck.gridlines')}
          </RibbonTextButton>
          <RibbonTextButton
            aria-label={t('deck.guides')}
            tooltip={t('deck.guidesF9')}
            aria-pressed={view().drawingGuides}
            data-testid="pptx-view-guides"
            onClick={() =>
              env.view.set({ drawingGuides: !view().drawingGuides })
            }
          >
            <GuidesIcon class="size-4" />
            {t('deck.guides')}
          </RibbonTextButton>
        </RibbonStack>
        <RibbonStack>
          <RibbonPopover
            label={t('deck.gridSettings')}
            text={t('deck.gridSettings2')}
            icon={<GearSix class="size-4" />}
            testId="pptx-view-grid-settings"
          >
            {() => (
              <div class="flex min-w-60 flex-col text-ink text-xs">
                <PopoverLabel>{t('deck.snapTo')}</PopoverLabel>
                <PopoverItem
                  label={t('deck.snapObjectsToGrid')}
                  checkbox
                  active={view().snapToGrid}
                  testId="pptx-view-snap-grid"
                  onClick={() =>
                    env.view.set({ snapToGrid: !view().snapToGrid })
                  }
                />
                <PopoverSeparator />
                <PopoverLabel>{t('deck.gridSettings')}</PopoverLabel>
                <label class="flex items-center justify-between gap-2 px-2 py-1">
                  {t('deck.spacing')}
                  <select
                    class="h-7 rounded-md border border-edge-muted bg-input px-1 text-ink text-xs"
                    data-testid="pptx-view-grid-spacing"
                    value={String(view().gridSpacing)}
                    onChange={(e) =>
                      env.view.set({
                        gridSpacing: Number(e.currentTarget.value),
                      })
                    }
                  >
                    <For each={GRID_SPACINGS}>
                      {(s) => (
                        <option value={String(s.value)}>
                          {deckLabel(s.label)}
                        </option>
                      )}
                    </For>
                  </select>
                </label>
                <PopoverItem
                  label={t('deck.displayGridOnScreen')}
                  checkbox
                  active={view().gridlines}
                  onClick={() => env.view.set({ gridlines: !view().gridlines })}
                />
                <PopoverSeparator />
                <PopoverLabel>{t('deck.guideSettings')}</PopoverLabel>
                <PopoverItem
                  label={t('deck.displayDrawingGuidesScreen')}
                  checkbox
                  active={view().drawingGuides}
                  testId="pptx-view-drawing-guides"
                  onClick={() =>
                    env.view.set({ drawingGuides: !view().drawingGuides })
                  }
                />
                <PopoverItem
                  label={t('deck.displaySmartGuidesWhenShapes')}
                  checkbox
                  active={view().guides}
                  testId="pptx-view-smart-guides"
                  onClick={() => env.view.set({ guides: !view().guides })}
                />
              </div>
            )}
          </RibbonPopover>
          <RibbonTextButton
            aria-label={t('deck.notes')}
            aria-pressed={env.notesVisible()}
            onClick={env.toggleNotes}
          >
            <Notepad class="size-4" />
            {t('deck.notes')}
          </RibbonTextButton>
        </RibbonStack>
      </RibbonGroup>
    </>
  );
}

/** Size of the selection: one shape's, or the bounds of several. */
function selectionSize(env: ReturnType<typeof useRibbon>) {
  const shapes = env.selection();
  if (shapes.length === 1) return { w: shapes[0].w, h: shapes[0].h };
  const b = unionBounds(shapes.map(boxOf));
  return b ? { w: b.w, h: b.h } : undefined;
}

export function ShapeFormatTab() {
  const env = useRibbon();
  const c = env.commands;
  const ro = () => env.readonly();
  const one = () =>
    env.selection().length === 1 ? env.selection()[0] : undefined;
  const fillCss = () =>
    swatchCss(one()?.fill?.replace('#', ''), env.deck()?.themeColors ?? []);
  return (
    <>
      <RibbonGroup label={t('deck.insertShapes')} icon={<ShapesIcon />}>
        <RibbonPopover
          large
          label={t('deck.insertShape')}
          text={t('deck.shapes')}
          icon={<ShapesIcon />}
          disabled={ro()}
        >
          {(close) => (
            <ShapeGallery
              load={env.presetPaths}
              onPick={(preset) => {
                close();
                fireAndForget(c.insertShape(preset), 'pptx-editor');
              }}
            />
          )}
        </RibbonPopover>
        <RibbonStack>
          <EditShapeMenu />
          <MergeShapesMenu />
        </RibbonStack>
      </RibbonGroup>
      <RibbonGroup
        label={t('deck.shapeStyles')}
        icon={<PaintBucket />}
        launcher={() => env.openFormatPane('shape')}
      >
        <ShapeStyles />
        <RibbonStack>
          <RibbonPopover
            label={t('deck.shapeFill')}
            text={t('deck.shapeFill2')}
            icon={
              <span class="flex flex-col items-center">
                <PaintBucket class="size-3.5" />
                <span
                  class="-mt-0.5 h-[3px] w-3.5 rounded-sm"
                  style={{ background: fillCss() ?? 'transparent' }}
                />
              </span>
            }
            disabled={ro()}
          >
            {(close) => <FillMenu close={close} />}
          </RibbonPopover>
          <RibbonPopover
            label={t('deck.shapeOutline')}
            text={t('deck.shapeOutline2')}
            icon={<PenNib />}
            disabled={ro()}
          >
            {(close) => <OutlineMenu close={close} />}
          </RibbonPopover>
          <ShapeEffectsMenu
            label={t('deck.shapeEffects')}
            text={t('deck.shapeEffects2')}
            testId="pptx-shape-effects"
          />
        </RibbonStack>
      </RibbonGroup>
      <RibbonGroup
        label={t('deck.wordartStyles')}
        launcher={() => env.openFormatPane('text')}
      >
        <TextEffectsMenu />
      </RibbonGroup>
      <RibbonGroup label={t('deck.arrange')} icon={<Stack />}>
        <RibbonStack>
          <RibbonTextButton
            aria-label={t('deck.bringForward')}
            tooltip={t('deck.bringForwardCmd')}
            disabled={ro()}
            onClick={() => c.arrange('forward')}
          >
            <ArrowUp />
            {t('deck.bringForward2')}
          </RibbonTextButton>
          <RibbonTextButton
            aria-label={t('deck.sendBackward')}
            tooltip={t('deck.sendBackwardCmd')}
            disabled={ro()}
            onClick={() => c.arrange('backward')}
          >
            <ArrowDown />
            {t('deck.sendBackward2')}
          </RibbonTextButton>
          <RibbonPopover
            label={t('deck.arrange')}
            // Align and Rotate open beside the menu.
            class="overflow-visible"
            text={t('deck.arrange')}
            icon={<Stack />}
            disabled={ro()}
          >
            {(close) => <ArrangeMenu close={close} />}
          </RibbonPopover>
        </RibbonStack>
      </RibbonGroup>
      <RibbonGroup
        label={t('deck.size')}
        launcher={() => env.openFormatPane('size')}
      >
        <SizeFields
          height={selectionSize(env)?.h}
          width={selectionSize(env)?.w}
          disabled={ro()}
          heightLabel={t('deck.shapeHeight')}
          widthLabel={t('deck.shapeWidth')}
          heightTestId="pptx-shape-height"
          widthTestId="pptx-shape-width"
          onHeight={(h) => c.resize({ h })}
          onWidth={(w) => c.resize({ w })}
        />
      </RibbonGroup>
    </>
  );
}

/**
 * Theme quick styles, as in PowerPoint's Shape Styles gallery: a filled
 * row per accent and an outlined row.
 */
function ShapeStyles() {
  const env = useRibbon();
  const c = env.commands;
  const accents = () =>
    (env.deck()?.themeColors ?? []).filter(([slot]) =>
      /^(dk1|accent\d)$/.test(slot)
    );
  const value = (slot: string) => (slot === 'dk1' ? 'tx1' : slot);
  return (
    <RibbonPopover
      large
      label={t('deck.shapeStyles2')}
      text={t('deck.styles')}
      icon={<span class="size-3 rounded-sm bg-accent" />}
      disabled={env.readonly()}
    >
      {(close) => (
        <div class="flex flex-col gap-1.5">
          <div class="px-1 text-ink-muted text-xs">{t('deck.themeStyles')}</div>
          <For each={['solid', 'outline', 'light'] as const}>
            {(kind) => (
              <div class="flex gap-1 px-1">
                <For each={accents()}>
                  {([slot, css]) => (
                    <button
                      type="button"
                      title={`${kind} ${slot}`}
                      class="flex h-6 w-9 items-center justify-center rounded-sm border-2 font-semibold text-[9px]"
                      style={{
                        background:
                          kind === 'solid'
                            ? css
                            : kind === 'light'
                              ? `color-mix(in srgb, ${css} 20%, white)`
                              : 'white',
                        'border-color': css,
                        color: kind === 'solid' ? 'white' : css,
                      }}
                      onClick={() => {
                        close();
                        const v = value(slot);
                        fireAndForget(c.styleShapes(kind, v), 'pptx-editor');
                      }}
                    >
                      Abc
                    </button>
                  )}
                </For>
              </div>
            )}
          </For>
        </div>
      )}
    </RibbonPopover>
  );
}

const TRANSITIONS: { kind: TransitionKind; label: string }[] = [
  {
    kind: 'none',
    get label() {
      return t('deck.none');
    },
  },
  {
    kind: 'morph',
    get label() {
      return t('deck.morph');
    },
  },
  {
    kind: 'fade',
    get label() {
      return t('deck.fade');
    },
  },
  {
    kind: 'push',
    get label() {
      return t('deck.push');
    },
  },
  {
    kind: 'wipe',
    get label() {
      return t('deck.wipe');
    },
  },
  {
    kind: 'split',
    get label() {
      return t('deck.split');
    },
  },
  {
    kind: 'reveal',
    get label() {
      return t('deck.reveal');
    },
  },
  {
    kind: 'cut',
    get label() {
      return t('deck.cut');
    },
  },
  {
    kind: 'randomBar',
    get label() {
      return t('deck.randomBars');
    },
  },
  {
    kind: 'shape',
    get label() {
      return t('deck.shape');
    },
  },
  {
    kind: 'uncover',
    get label() {
      return t('deck.uncover');
    },
  },
  {
    kind: 'cover',
    get label() {
      return t('deck.cover');
    },
  },
  {
    kind: 'zoom',
    get label() {
      return t('deck.zoom');
    },
  },
  {
    kind: 'flash',
    get label() {
      return t('deck.flash');
    },
  },
  {
    kind: 'dissolve',
    get label() {
      return t('deck.dissolve');
    },
  },
];

/** Effect options per transition, as PowerPoint names them. */
const EFFECT_OPTIONS: Partial<Record<TransitionKind, [string, string][]>> = {
  fade: [
    ['smooth', 'Smoothly'],
    ['black', 'Through black'],
  ],
  push: [
    ['u', 'From bottom'],
    ['l', 'From right'],
    ['d', 'From top'],
    ['r', 'From left'],
  ],
  wipe: [
    ['l', 'From right'],
    ['u', 'From bottom'],
    ['r', 'From left'],
    ['d', 'From top'],
  ],
  cover: [
    ['l', 'From right'],
    ['u', 'From bottom'],
    ['r', 'From left'],
    ['d', 'From top'],
    ['lu', 'From bottom-right'],
    ['ru', 'From bottom-left'],
    ['ld', 'From top-right'],
    ['rd', 'From top-left'],
  ],
  uncover: [
    ['l', 'To left'],
    ['u', 'To top'],
    ['r', 'To right'],
    ['d', 'To bottom'],
  ],
  split: [
    ['vertOut', 'Vertical out'],
    ['vertIn', 'Vertical in'],
    ['horzOut', 'Horizontal out'],
    ['horzIn', 'Horizontal in'],
  ],
  reveal: [
    ['l', 'From right'],
    ['r', 'From left'],
  ],
  randomBar: [
    ['vert', 'Vertical'],
    ['horz', 'Horizontal'],
  ],
  shape: [
    ['circle', 'Circle'],
    ['diamond', 'Diamond'],
    ['plus', 'Plus'],
  ],
  zoom: [
    ['in', 'In'],
    ['out', 'Out'],
  ],
  morph: [
    ['byObject', 'Objects'],
    ['byWord', 'Words'],
    ['byChar', 'Characters'],
  ],
};

/** A thumbnail of how a transition moves. */
function TransitionIcon(props: { kind: TransitionKind }) {
  const k = () => props.kind;
  return (
    <svg viewBox="0 0 24 16" class="h-4 w-6">
      <rect
        x="0.5"
        y="0.5"
        width="23"
        height="15"
        rx="1.5"
        class="fill-none stroke-current/40"
      />
      <Show when={k() === 'fade' || k() === 'dissolve' || k() === 'flash'}>
        <rect
          x="3"
          y="3"
          width="18"
          height="10"
          rx="1"
          class="fill-current/30"
        />
      </Show>
      <Show
        when={
          k() === 'push' ||
          k() === 'cover' ||
          k() === 'uncover' ||
          k() === 'reveal'
        }
      >
        <rect
          x="9"
          y="3"
          width="12"
          height="10"
          rx="1"
          class="fill-current/40"
        />
        <path
          d="M4 8h4M6 6l2 2-2 2"
          class="fill-none stroke-current"
          stroke-width="1.2"
        />
      </Show>
      <Show when={k() === 'wipe' || k() === 'randomBar'}>
        <rect x="3" y="3" width="9" height="10" class="fill-current/40" />
        <path d="M12 3v10" class="stroke-current" stroke-width="1.2" />
      </Show>
      <Show when={k() === 'split'}>
        <path
          d="M12 3v10M8 8H4M16 8h4"
          class="fill-none stroke-current"
          stroke-width="1.2"
        />
      </Show>
      <Show when={k() === 'shape' || k() === 'zoom'}>
        <circle
          cx="12"
          cy="8"
          r="4"
          class="fill-current/40 stroke-current"
          stroke-width="1"
        />
      </Show>
      <Show when={k() === 'morph'}>
        <path
          d="M5 11 Q12 1 19 11"
          class="fill-none stroke-current"
          stroke-width="1.2"
        />
      </Show>
      <Show when={k() === 'cut'}>
        <path d="M12 2v12" class="stroke-current" stroke-width="1.5" />
      </Show>
    </svg>
  );
}

export function TransitionsTab() {
  const env = useRibbon();
  const c = env.commands;
  const ro = () => env.readonly();
  const current = () => env.slide()?.transition;
  const kind = () => (current()?.kind ?? 'none') as TransitionKind;
  const options = () => EFFECT_OPTIONS[kind()];
  return (
    <>
      <RibbonGroup label={t('deck.transitionToThisSlide')}>
        <div class="flex items-center gap-0.5" data-testid="pptx-transitions">
          <For each={TRANSITIONS}>
            {(t) => (
              <button
                type="button"
                aria-pressed={kind() === t.kind}
                data-testid={`pptx-transition-${t.kind}`}
                disabled={ro()}
                class="flex h-14 w-14 flex-col items-center justify-start gap-1 rounded-md pt-2 text-[10px] leading-tight hover:bg-ink/5 disabled:opacity-50"
                classList={{ 'bg-accent-bg text-accent': kind() === t.kind }}
                onClick={() =>
                  fireAndForget(
                    c.setTransition({ kind: t.kind }),
                    'pptx-editor'
                  )
                }
              >
                {/* Icons line up whether a name takes one line or two. */}
                <TransitionIcon kind={t.kind} />
                {deckLabel(t.label)}
              </button>
            )}
          </For>
        </div>
        <Show when={options()}>
          {(list) => (
            <RibbonPopover
              large
              label={t('deck.effectOptions')}
              text={t('deck.effectOptions')}
              icon={<span class="sr-only">{t('deck.effectOptions')}</span>}
              disabled={ro()}
            >
              {(close) => (
                <div class="flex min-w-44 flex-col">
                  <For each={list()}>
                    {([direction, label]) => (
                      <PopoverItem
                        label={deckLabel(label)}
                        active={current()?.direction === direction}
                        onClick={() => {
                          close();
                          fireAndForget(
                            c.setTransition({ kind: kind(), direction }),
                            'pptx-editor'
                          );
                        }}
                      />
                    )}
                  </For>
                </div>
              )}
            </RibbonPopover>
          )}
        </Show>
      </RibbonGroup>
      <RibbonGroup label={t('deck.timing')}>
        <RibbonStack>
          <div class="flex items-center gap-1 text-ink-muted text-xs">
            <span class="w-14 px-1" aria-hidden="true">
              {t('deck.duration')}
            </span>
            <NumberField
              label={t('deck.durationSeconds')}
              unit="s"
              value={(current()?.durationMs ?? 0) / 1000 || undefined}
              min={0.01}
              max={59.99}
              step={0.25}
              precision={2}
              disabled={ro() || kind() === 'none'}
              testId="pptx-transition-duration"
              onCommit={(s) =>
                fireAndForget(
                  c.setTransition({
                    kind: kind(),
                    durationMs: Math.round(s * 1000),
                  }),
                  'pptx-editor'
                )
              }
            />
          </div>
          <RibbonTextButton
            aria-label={t('deck.applyToAll')}
            disabled={ro()}
            data-testid="pptx-transition-all"
            onClick={() =>
              fireAndForget(
                c.setTransition({ kind: kind(), applyToAll: true }),
                'pptx-editor'
              )
            }
          >
            <Stack />
            {t('deck.applyToAll2')}
          </RibbonTextButton>
        </RibbonStack>
        <RibbonStack>
          <span class="px-1 text-ink-muted text-xs">
            {t('deck.advanceSlide')}
          </span>
          <label class="flex min-h-6 items-center gap-1 px-1 text-xs">
            <input
              type="checkbox"
              class="accent-accent"
              disabled={ro()}
              checked={current()?.advanceOnClick ?? true}
              onChange={(e) =>
                fireAndForget(
                  c.setTransition({
                    kind: kind(),
                    advanceOnClick: e.currentTarget.checked,
                  }),
                  'pptx-editor'
                )
              }
            />
            {t('deck.onMouseClick')}
          </label>
          <div class="flex items-center gap-1">
            <label class="flex min-h-6 items-center gap-1 px-1 text-xs">
              <input
                type="checkbox"
                class="accent-accent"
                disabled={ro()}
                checked={current()?.advanceAfterMs !== undefined}
                onChange={(e) =>
                  fireAndForget(
                    c.setTransition({
                      kind: kind(),
                      advanceAfterMs: e.currentTarget.checked ? 5000 : 0,
                    }),
                    'pptx-editor'
                  )
                }
              />
              {t('deckText.after')}
            </label>
            <NumberField
              label={t('deck.advanceAfterSeconds')}
              unit="s"
              value={
                current()?.advanceAfterMs !== undefined
                  ? current()!.advanceAfterMs! / 1000
                  : undefined
              }
              min={0}
              max={3600}
              precision={2}
              disabled={ro() || current()?.advanceAfterMs === undefined}
              onCommit={(s) =>
                fireAndForget(
                  c.setTransition({
                    kind: kind(),
                    advanceAfterMs: Math.round(s * 1000),
                  }),
                  'pptx-editor'
                )
              }
            />
          </div>
        </RibbonStack>
      </RibbonGroup>
    </>
  );
}
