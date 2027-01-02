import { t } from '@app/lib/i18n';
import { beginInteraction } from '@app/observability/flow';
import { registerHotkey, useHotkeyDOMScope } from '@core/hotkey/hotkeys';
import type { HotkeyRegistrationOptions } from '@core/hotkey/types';
import { fireAndForget } from '@core/util/fireAndForget';
import Undo from '@icon/system/regular/arrow-u-up-left.svg';
import Redo from '@icon/system/regular/arrow-u-up-right.svg';
import CaretDown from '@icon/system/regular/caret-down.svg';
import CaretLeft from '@icon/system/regular/caret-left.svg';
import CaretRight from '@icon/system/regular/caret-right.svg';
import ImageIcon from '@icon/system/regular/image.svg';
import NoteIcon from '@icon/system/regular/note.svg';
import Play from '@icon/system/regular/play.svg';
import Plus from '@icon/system/regular/plus.svg';
import Presentation from '@icon/system/regular/presentation.svg';
import Shapes from '@icon/system/regular/shapes.svg';
import SidebarSimple from '@icon/system/regular/sidebar-simple.svg';
import TableIcon from '@icon/system/regular/table.svg';
import TextT from '@icon/system/regular/text-t.svg';
import type { GraphicsEditor } from '@macro-inc/graphics';
import { Button, ButtonGroup, Dropdown } from '@ui';
import {
  createMemo,
  createSignal,
  For,
  type JSX,
  onCleanup,
  onMount,
  Show,
} from 'solid-js';
import {
  type CanvasMode,
  CanvasModeTabs,
} from '../components/canvas-mode-tabs';
import { ElementProperties } from '../components/element-properties';
import { InspectorColorField } from '../components/inspector-color-field';
import { InspectorField } from '../components/inspector-field';
import { InspectorSection } from '../components/inspector-section';
import { InspectorSelect } from '../components/inspector-select';
import { useArtifactLibrary } from '../context/artifact-library';
import { staticImageReference } from '../core/artifact-document';
import {
  type PickedElement,
  slideBackground,
  sourceEditMessage,
} from '../core/artifact-source-edit';
import {
  colorToHex,
  sourceColors,
  stylesheetFontFamilies,
} from '../core/element-style';
import {
  isSlideSource,
  SLIDE_TRANSITIONS,
  type SlideSize,
  type SlideTransition,
  slideDeckStyle,
  slideNotes,
  slideTransition,
  withSlideNotes,
  withSlideTransition,
} from '../core/slide-document';
import {
  SLIDE_LAYOUT_LABELS,
  SLIDE_LAYOUTS,
  type SlideLayout,
} from '../core/slide-layouts';
import {
  createArtifactEditing,
  type ElementTarget,
} from '../primitives/create-artifact-editing';
import { createSlidesState } from '../primitives/create-slides-state';
import { ArtifactPresentation } from './artifact-presentation';
import { ArtifactStage } from './artifact-stage';
import { ClaudeImportButton } from './claude-import-button';
import { SlideFilmstrip } from './slide-filmstrip';

const TRANSITION_LABELS: Record<SlideTransition, string> = {
  get none() {
    return t('canvas.none');
  },
  get fade() {
    return t('canvas.fade');
  },
  get push() {
    return t('canvas.push');
  },
  get magic() {
    return t('canvas.smooth');
  },
};

const SHAPES = [
  {
    kind: 'rect',
    get label() {
      return t('canvas.rectangle');
    },
  },
  {
    kind: 'rounded',
    get label() {
      return t('canvas.roundedRectangle');
    },
  },
  {
    kind: 'ellipse',
    get label() {
      return t('canvas.ellipse');
    },
  },
  {
    kind: 'diamond',
    get label() {
      return t('canvas.diamond');
    },
  },
  {
    kind: 'arrow-right',
    get label() {
      return t('canvas.arrow');
    },
  },
  {
    kind: 'line',
    get label() {
      return t('canvas.line');
    },
  },
] as const;

/** Where inserted elements start: a little in from the slide's top left. */
const at = (width: number, height: number) =>
  `position: absolute; left: ${Math.round(width * 0.1)}px; top: ${Math.round(height * 0.35)}px`;

/** A labelled group of top bar actions. */
function BarGroup(props: { label: string; children: JSX.Element }) {
  return (
    <div
      class="flex items-center gap-0.5"
      role="group"
      aria-label={props.label}
    >
      {props.children}
    </div>
  );
}

/**
 * A canvas's slides as a deck: one slide at a time on a stage, the deck along
 * the bottom, and the properties of what is picked on the right. Every change
 * is a change to the canvas, so the canvas view shows it too.
 */
export function SlidesView(props: {
  editor: GraphicsEditor;
  editable: boolean;
  /** A new deck: an empty canvas gets its first slide as the view opens. */
  startDeck?: boolean;
  onMode: (mode: CanvasMode) => void;
  importing?: boolean;
  onImport?: (files: File[]) => void;
  onRefused?: (message: string) => void;
}) {
  const editor = props.editor;
  const slides = createSlidesState(editor);
  const artifacts = useArtifactLibrary();
  const [panelOpen, setPanelOpen] = createSignal(true);
  const [notesOpen, setNotesOpen] = createSignal(false);
  const [presenting, setPresenting] = createSignal<string>();
  const [history, setHistory] = createSignal(editor.getSession());
  onCleanup(editor.subscribeSession(setHistory));
  let imageInput!: HTMLInputElement;
  let root!: HTMLDivElement;
  // The deck takes the keyboard as it opens, so the arrows turn its slides.
  onMount(() => root.focus({ preventScroll: true }));

  const editing = createArtifactEditing({
    item: slides.current,
    change: slides.change,
    undo: editor.undo,
    redo: editor.redo,
    onRefused: (error) => props.onRefused?.(sourceEditMessage(error)),
    onKey: (key) => {
      if (key.key === 'Escape') editing.pick(undefined);
      else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(key.key))
        slides.go(-1);
      else if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(key.key))
        slides.go(1);
    },
  });

  // A canvas can hold more than one deck, each under its own style.
  const deckStyle = createMemo(() =>
    slideDeckStyle(slides.current()?.geometry.html ?? '')
  );
  const deckCss = () => {
    const styles = artifacts.library().styles;
    return Object.hasOwn(styles, deckStyle()) ? styles[deckStyle()]! : '';
  };
  const fonts = createMemo(() => stylesheetFontFamilies(deckCss()));
  const colors = createMemo(() =>
    sourceColors(`${deckCss()}\n${slides.current()?.geometry.html ?? ''}`)
  );

  const present = (from = slides.current()?.id) => {
    if (from) setPresenting(from);
  };
  const addSlide = (layout?: SlideLayout, size?: SlideSize) => {
    editing.pick(undefined);
    slides.add(layout, size);
  };
  // A deck made from the create menu opens on a title slide, not an empty
  // state. Only an empty canvas gets one, so reopening never adds another.
  if (
    props.startDeck &&
    props.editable &&
    Object.keys(editor.document.items).every(
      (id) => id === editor.document.rootId
    )
  )
    addSlide('title', '16:9');
  const select = (id: string) => {
    editing.pick(undefined);
    slides.select(id);
  };

  const [attachScope, scopeId] = useHotkeyDOMScope('canvas-slides');
  const hotkey = (
    keys: HotkeyRegistrationOptions['hotkey'],
    description: string,
    action: () => boolean | void
  ) =>
    registerHotkey({
      scopeId,
      hotkey: keys,
      description,
      keyDownHandler: () => action() !== false,
    });
  hotkey(['arrowleft', 'arrowup', 'pageup'], t('canvas.previousSlide'), () =>
    slides.go(-1)
  );
  hotkey(['arrowright', 'arrowdown', 'pagedown'], t('canvas.nextSlide'), () =>
    slides.go(1)
  );
  hotkey('cmd+z', t('canvas.undo'), () => props.editable && editor.undo());
  hotkey(
    ['shift+cmd+z', 'cmd+y'],
    t('canvas.redo'),
    () => props.editable && editor.redo()
  );
  hotkey('cmd+enter', t('canvas.present'), () => present());
  hotkey('escape', t('canvas.clearSelection'), () => {
    if (!editing.picked()) return false;
    editing.pick(undefined);
  });

  const insert = (markup: (width: number, height: number) => string) => {
    const { width, height } = slides.size();
    editing.insert(markup(width, height));
  };
  // The image a replacement goes to, held from the moment it was asked for.
  let replacing: ElementTarget | undefined;
  /** Upload a picture, then add it to the slide or put it in the held image. */
  const insertImage = async (file: File, replace?: ElementTarget) => {
    const upload = artifacts.images?.upload;
    if (!upload) return;
    const interaction = beginInteraction('canvas.slides.insert_image', {
      attributes: { 'image.replace': !!replace },
    });
    try {
      const id = await upload(file);
      interaction.span.setAttr('image.uploaded', !!id);
      if (!id) {
        props.onRefused?.(t('canvas.imageCouldNotUploaded'));
        return;
      }
      if (replace) {
        const placed = editing.setAttributeAt(
          replace,
          'src',
          staticImageReference(id)
        );
        interaction.span.setAttr('image.placed', placed);
        if (placed === 'moved')
          props.onRefused?.(t('canvas.imageWasNotReplacedChanged'));
        return;
      }
      insert(
        (width, height) =>
          `<img src="${staticImageReference(id)}" alt="" style="${at(width, height)}; width: ${Math.round(width * 0.4)}px; height: auto">`
      );
    } finally {
      interaction.end();
    }
  };

  const currentNotes = () => {
    const html = slides.current()?.geometry.html;
    return html ? slideNotes(html) : '';
  };

  return (
    <div
      ref={(element) => {
        root = element;
        attachScope(element);
      }}
      tabIndex={-1}
      class="relative flex size-full min-h-0 flex-col bg-panel outline-none"
      data-canvas-slides-view
    >
      <header class="flex h-12 shrink-0 items-center gap-2 border-b border-edge-muted px-3">
        <Show when={props.editable}>
          <ButtonGroup
            variant="secondary"
            size="sm"
            aria-label={t('canvas.addSlide')}
          >
            <ButtonGroup.Button
              variant="secondary"
              class="gap-1.5"
              onClick={() => addSlide()}
            >
              <Plus class="size-4" />
              {t('canvas.addSlide')}
            </ButtonGroup.Button>
            <ButtonGroup.Divider />
            <Dropdown placement="bottom-start">
              <Dropdown.Trigger
                as={ButtonGroup.Button}
                variant="secondary"
                size="icon-sm"
                aria-label={t('canvas.slideLayouts')}
                tooltip={t('canvas.layouts')}
              >
                <CaretDown class="size-3.5" />
              </Dropdown.Trigger>
              <Dropdown.Content class="min-w-44">
                <Dropdown.Group>
                  <For each={SLIDE_LAYOUTS}>
                    {(layout) => (
                      <Dropdown.Item onSelect={() => addSlide(layout)}>
                        {SLIDE_LAYOUT_LABELS[layout]}
                      </Dropdown.Item>
                    )}
                  </For>
                </Dropdown.Group>
              </Dropdown.Content>
            </Dropdown>
          </ButtonGroup>
          <Show when={slides.current()}>
            <BarGroup label={t('canvas.insert')}>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={t('canvas.addText')}
                tooltip={t('canvas.text')}
                onClick={() =>
                  insert(
                    (width, height) =>
                      `<p style="${at(width, height)}; width: ${Math.round(width * 0.5)}px; margin: 0">Text</p>`
                  )
                }
              >
                <TextT class="size-4" />
              </Button>
              <Show when={artifacts.images}>
                <input
                  ref={imageInput}
                  type="file"
                  accept="image/*"
                  hidden
                  aria-hidden="true"
                  data-testid="slides-image-input"
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0];
                    const replace = replacing;
                    replacing = undefined;
                    event.currentTarget.value = '';
                    if (file)
                      fireAndForget(
                        insertImage(file, replace && editing.start(replace)),
                        'canvas-slides'
                      );
                  }}
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t('canvas.addImage')}
                  tooltip={t('canvas.image')}
                  onClick={() => {
                    replacing = undefined;
                    imageInput.click();
                  }}
                >
                  <ImageIcon class="size-4" />
                </Button>
              </Show>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={t('canvas.addTable')}
                tooltip={t('canvas.table')}
                onClick={() =>
                  insert(
                    (width, height) =>
                      `<table style="${at(width, height)}; width: ${Math.round(width * 0.6)}px; border-collapse: collapse; font-size: 28px">${'<tr>'.concat('<td style="border: 2px solid #d4d4d4; padding: 12px 16px">&nbsp;</td>'.repeat(3), '</tr>').repeat(3)}</table>`
                  )
                }
              >
                <TableIcon class="size-4" />
              </Button>
              <Dropdown placement="bottom-start">
                <Dropdown.Trigger
                  variant="ghost"
                  size="sm"
                  aria-label={t('canvas.addShape')}
                  tooltip={t('canvas.shape')}
                  class="gap-1"
                >
                  <Shapes class="size-4" />
                  <CaretDown class="size-3" />
                </Dropdown.Trigger>
                <Dropdown.Content class="min-w-48">
                  <Dropdown.Group>
                    <For each={SHAPES}>
                      {(shape) => (
                        <Dropdown.Item
                          onSelect={() =>
                            insert(
                              (width, height) =>
                                `<x-shape kind="${shape.kind}" style="${at(width, height)}; width: ${shape.kind === 'line' ? 480 : 360}px; height: ${shape.kind === 'line' ? 4 : 220}px; color: #c7c7cc"></x-shape>`
                            )
                          }
                        >
                          {shape.label}
                        </Dropdown.Item>
                      )}
                    </For>
                  </Dropdown.Group>
                </Dropdown.Content>
              </Dropdown>
            </BarGroup>
          </Show>
          <Show when={props.onImport}>
            {(onImport) => (
              <ClaudeImportButton
                busy={!!props.importing}
                onFiles={(files) => onImport()(files)}
              />
            )}
          </Show>
        </Show>
        <div class="flex-1" />
        <Show when={props.editable}>
          <BarGroup label={t('canvas.history')}>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t('canvas.undo')}
              tooltip={t('canvas.undo')}
              disabled={!history().canUndo}
              onClick={() => editor.undo()}
            >
              <Undo class="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t('canvas.redo')}
              tooltip={t('canvas.redo')}
              disabled={!history().canRedo}
              onClick={() => editor.redo()}
            >
              <Redo class="size-4" />
            </Button>
          </BarGroup>
        </Show>
        <CanvasModeTabs mode="slides" onMode={props.onMode} />
        <Button
          variant="secondary"
          size="sm"
          class="gap-1.5"
          disabled={!slides.current()}
          onClick={() => present()}
        >
          <Play class="size-4" />
          {t('canvas.present')}
        </Button>
        <Show when={props.editable}>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t('canvas.properties')}
            tooltip={t('canvas.properties')}
            aria-pressed={panelOpen()}
            onClick={() => setPanelOpen(!panelOpen())}
          >
            <SidebarSimple class="size-4 -scale-x-100" />
          </Button>
        </Show>
      </header>

      <div class="flex min-h-0 flex-1">
        <Show
          when={slides.current()}
          fallback={
            <SlidesEmptyState
              editable={props.editable}
              importing={!!props.importing}
              onAdd={(size) => addSlide(undefined, size)}
              onImport={props.onImport}
              onShowCanvas={() => props.onMode('canvas')}
            />
          }
        >
          <div class="flex min-w-0 flex-1 flex-col bg-page">
            {/* Not keyed: an edit replaces the item, and must not reload its frame. */}
            <Show when={slides.current()}>
              {(item) => (
                <ArtifactStage
                  item={item()}
                  editing={props.editable ? editing : undefined}
                  onKey={(key) => {
                    if (key === 'ArrowLeft' || key === 'PageUp') slides.go(-1);
                    else if (
                      key === 'ArrowRight' ||
                      key === 'PageDown' ||
                      key === ' '
                    )
                      slides.go(1);
                  }}
                />
              )}
            </Show>
            <div class="flex shrink-0 items-center gap-2 px-3 pb-2">
              <Button
                variant="ghost"
                size="sm"
                class="gap-1.5"
                aria-expanded={notesOpen()}
                onClick={() => setNotesOpen(!notesOpen())}
              >
                <NoteIcon class="size-4" />
                {t('canvas.speakerNotes')}
              </Button>
              <div class="flex-1" />
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={t('canvas.previousSlide')}
                tooltip={t('canvas.previousSlide')}
                disabled={slides.index() === 0}
                onClick={() => select(slides.slides()[slides.index() - 1]!.id)}
              >
                <CaretLeft class="size-3.5" />
              </Button>
              <span
                class="text-xs tabular-nums text-ink-muted"
                data-testid="slides-pager"
              >
                {slides.index() + 1} / {slides.slides().length}
              </span>
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={t('canvas.nextSlide')}
                tooltip={t('canvas.nextSlide')}
                disabled={slides.index() >= slides.slides().length - 1}
                onClick={() => select(slides.slides()[slides.index() + 1]!.id)}
              >
                <CaretRight class="size-3.5" />
              </Button>
            </div>
            <Show when={notesOpen()}>
              <Show when={slides.current()?.id} keyed>
                {(id) => (
                  <textarea
                    class="mx-3 mb-3 h-28 shrink-0 resize-y rounded-lg border border-edge-muted bg-panel px-3 py-2 text-sm text-ink outline-none focus:border-edge-focus"
                    aria-label={t('canvas.speakerNotes')}
                    placeholder={t('canvas.notesPresenterTheyDonT')}
                    readOnly={!props.editable}
                    value={currentNotes()}
                    onChange={(event) => {
                      const html = slides
                        .slides()
                        .find((slide) => slide.id === id)?.geometry.html;
                      if (html)
                        slides.change(id, {
                          html: withSlideNotes(html, event.currentTarget.value),
                        });
                    }}
                  />
                )}
              </Show>
            </Show>
          </div>
          <Show when={props.editable && panelOpen()}>
            <aside
              class="w-64 shrink-0 overflow-y-auto overscroll-contain border-l border-edge-muted bg-surface [scrollbar-gutter:stable]"
              aria-label={t('canvas.properties')}
            >
              <Show
                when={editing.picked()}
                fallback={
                  <Show when={slides.current()}>
                    {(item) => (
                      <SlideProperties
                        html={item().geometry.html}
                        width={item().geometry.designWidth}
                        height={item().geometry.designHeight}
                        colors={colors()}
                        onTransition={(transition) =>
                          slides.change(item().id, {
                            html: withSlideTransition(
                              item().geometry.html,
                              transition
                            ),
                          })
                        }
                        onBackground={(color) =>
                          editing.setStyleAt([], 'background', color)
                        }
                      />
                    )}
                  </Show>
                }
              >
                {(picked) => {
                  // The panel can update once more before it goes, as when
                  // the slide changes: it keeps the element it last showed.
                  const shown = createMemo<PickedElement>(
                    (last) => editing.picked() ?? last,
                    picked()
                  );
                  return (
                    <ElementProperties
                      picked={shown()}
                      source={editing.source()}
                      fonts={fonts()}
                      colors={colors()}
                      onStyle={editing.setStyle}
                      onAttribute={editing.setAttribute}
                      onRetag={editing.retag}
                      onDuplicate={editing.duplicate}
                      onRemove={editing.remove}
                      onReplaceImage={
                        artifacts.images
                          ? () => {
                              // An image its source does not hold, such as
                              // one a script drew, has nothing to replace.
                              const target = editing.target();
                              if (!target) {
                                props.onRefused?.(
                                  sourceEditMessage({ kind: 'not-found' })
                                );
                                return;
                              }
                              replacing = target;
                              imageInput.click();
                            }
                          : undefined
                      }
                    />
                  );
                }}
              </Show>
            </aside>
          </Show>
        </Show>
      </div>

      <Show when={slides.slides().length > 0}>
        <footer class="h-28 shrink-0 border-t border-edge-muted bg-surface">
          <SlideFilmstrip
            slides={slides.slides()}
            currentId={slides.current()?.id}
            editable={props.editable}
            onSelect={select}
            onMove={slides.moveTo}
            onDuplicate={(id) => {
              editing.pick(undefined);
              slides.duplicate(id);
            }}
            onRemove={(id) => {
              editing.pick(undefined);
              slides.remove(id);
            }}
            onAdd={() => addSlide()}
          />
        </footer>
      </Show>

      <Show when={presenting()} keyed>
        {(startId) => (
          <ArtifactPresentation
            editor={editor}
            startId={startId}
            only={(item) => isSlideSource(item.geometry.html)}
            onExit={() => setPresenting(undefined)}
          />
        )}
      </Show>
    </div>
  );
}

/** What the panel shows with nothing on the slide picked. */
function SlideProperties(props: {
  html: string;
  width: number;
  height: number;
  colors: readonly string[];
  onTransition: (transition: SlideTransition) => void;
  onBackground: (color: string) => void;
}) {
  return (
    <>
      <div class="flex h-10 items-center border-b border-edge-muted px-3">
        <span class="text-xs font-medium">{t('canvas.slide')}</span>
        <span class="ml-auto text-[10px] tabular-nums text-ink-muted">
          {props.width} × {props.height}
        </span>
      </div>
      <InspectorSection title={t('canvas.slide')}>
        <InspectorField label={t('canvas.transition')}>
          <InspectorSelect<SlideTransition>
            label={t('canvas.transition')}
            value={slideTransition(props.html)}
            options={SLIDE_TRANSITIONS.map((value) => ({
              value,
              label: TRANSITION_LABELS[value],
            }))}
            onChange={props.onTransition}
          />
        </InspectorField>
        <InspectorField label={t('canvas.background')}>
          <InspectorColorField
            canvasColors={props.colors}
            label={t('canvas.background')}
            value={colorToHex(slideBackground(props.html))}
            onChange={props.onBackground}
          />
        </InspectorField>
        <p class="text-[10px] text-ink-muted">
          {t('canvas.clickAnythingSlideChangeDouble')}
        </p>
      </InspectorSection>
    </>
  );
}

/** A canvas with no slides yet: start a deck, or bring one in. */
function SlidesEmptyState(props: {
  editable: boolean;
  importing: boolean;
  onAdd: (size: SlideSize) => void;
  onImport?: (files: File[]) => void;
  onShowCanvas: () => void;
}) {
  return (
    <div class="grid flex-1 place-items-center bg-page p-8">
      <div class="flex max-w-sm flex-col items-center gap-4 text-center">
        <Presentation class="size-10 text-ink-extra-muted" />
        <div class="space-y-1">
          <p class="text-sm font-medium text-ink">{t('canvas.noSlidesYet')}</p>
          <p class="text-xs text-ink-muted">
            {props.editable
              ? t('canvas.startDeckHereBringSlide')
              : t('canvas.canvasHasNoSlidesShow')}
          </p>
        </div>
        <Show when={props.editable}>
          <div class="flex flex-wrap justify-center gap-2">
            <Button
              size="sm"
              variant="primary"
              onClick={() => props.onAdd('16:9')}
            >
              {t('canvas.new169Slide')}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => props.onAdd('4:3')}
            >
              {t('canvas.new43Slide')}
            </Button>
            <Show when={props.onImport}>
              {(onImport) => (
                <ClaudeImportButton
                  busy={props.importing}
                  variant="secondary"
                  label={t('canvas.importFromClaude')}
                  onFiles={(files) => onImport()(files)}
                />
              )}
            </Show>
          </div>
        </Show>
        <Button size="sm" variant="ghost" onClick={props.onShowCanvas}>
          {t('canvas.backToTheCanvas')}
        </Button>
      </div>
    </div>
  );
}
