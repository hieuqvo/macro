/**
 * The Prototype tab: the page's flows, the selected frame's flow starting
 * point, and the selected layer's interactions. Editors add, change, and
 * remove click interactions (Navigate to, Open overlay, Back) with a
 * transition and duration, as Figma's prototype panel does; interactions
 * the tab does not edit (hover, variants…) are listed as they are.
 * Presentational: data and actions come in as props.
 */

import { t } from '@app/lib/i18n';
import type {
  PrototypeAction,
  PrototypeInfo,
  PrototypeInteraction,
} from '@core/fig-engine/prototype-types';
import ArrowRight from '@icon/system/regular/arrow-right.svg';
import Minus from '@icon/system/regular/minus.svg';
import Play from '@icon/system/regular/play.svg';
import Plus from '@icon/system/regular/plus.svg';
import Trash from '@icon/system/regular/trash.svg';
import X from '@icon/system/regular/x.svg';
import { Popover } from '@kobalte/core/popover';
import {
  createEffect,
  createMemo,
  createSignal,
  For,
  Index,
  on,
  Show,
} from 'solid-js';
import {
  type ActionKind,
  actionKind,
  type ClickInteraction,
  flowsOf,
  TRANSITIONS,
} from '../core/prototype';
import { InspectorSelect } from './inspector-select';

const TRIGGERS: Record<string, string> = {
  get ON_CLICK() {
    return t('design.onClick');
  },
  get ON_HOVER() {
    return t('design.whileHovering');
  },
  get ON_PRESS() {
    return t('design.whilePressing');
  },
  get DRAG() {
    return t('design.onDrag');
  },
  get AFTER_TIMEOUT() {
    return t('design.afterDelay');
  },
  get MOUSE_ENTER() {
    return t('design.mouseEnter');
  },
  get MOUSE_LEAVE() {
    return t('design.mouseLeave');
  },
  get MOUSE_DOWN() {
    return t('design.mouseDown');
  },
  get MOUSE_UP() {
    return t('design.mouseUp');
  },
  get ON_KEY_DOWN() {
    return t('design.keyGamepad');
  },
};

const label = (value: string) =>
  value
    .toLowerCase()
    .replace(/_/g, ' ')
    .replace(/^./, (c) => c.toUpperCase());

const control =
  'min-w-0 rounded-md border border-edge-muted bg-input px-1.5 py-1 text-ink text-xs';

export function PrototypePanel(props: {
  info: PrototypeInfo | undefined;
  /** The single selected layer, if any. */
  selected: { id: string; name: string } | undefined;
  /** Edits; absent when the file is read-only. */
  onInteractions?: (
    id: string,
    index: number,
    edited: ClickInteraction | null
  ) => void;
  onFlowStart?: (frameId: string, name: string | null) => void;
  onPresent: (frameId?: string) => void;
}) {
  const [openInteraction, setOpenInteraction] = createSignal<number>();
  // Refreshed node metadata is still the same selection; keep its editor open.
  const selectedId = createMemo(() => props.selected?.id);
  createEffect(on(selectedId, () => setOpenInteraction(undefined)));
  const frames = () => props.info?.frames ?? [];
  const frameName = (id: string | null | undefined) =>
    frames().find((f) => f.id === id)?.name ?? t('design.unknown');
  const flows = () => (props.info ? flowsOf(props.info) : []);
  const interactions = createMemo((): PrototypeInteraction[] => {
    const id = props.selected?.id;
    if (!id) return [];
    return props.info?.hotspots.find((h) => h.id === id)?.interactions ?? [];
  });
  const selectedFrame = () => frames().find((f) => f.id === props.selected?.id);
  const flowAt = (id: string) => props.info?.flows.find((f) => f.frame === id);
  const editable = () =>
    !!props.onInteractions &&
    !!props.selected &&
    !props.selected.id.startsWith('I');
  const otherFrame = () =>
    frames().find(
      (f) =>
        f.id !== props.selected?.id &&
        f.id !==
          props.info?.hotspots.find((h) => h.id === props.selected?.id)?.frame
    ) ?? frames()[0];

  const summary = (a: PrototypeAction | undefined) => {
    if (!a) return t('design.none');
    if (a.connection === 'BACK') return t('design.back');
    if (a.connection === 'CLOSE') return t('design.closeOverlay');
    if (a.connection === 'URL')
      return t('design.openLink', { link: a.url ?? 'link' });
    if (a.connection !== 'INTERNAL_NODE') return t('design.none');
    const to = frameName(a.destination);
    return (
      {
        NAVIGATE: t('design.navigateToFrame', { frame: to }),
        OVERLAY: t('design.openOverlayFrame', { frame: to }),
        SWAP: t('design.swapOverlayFrame', { frame: to }),
        SCROLL_TO: t('design.scrollToFrame', { frame: to }),
        SWAP_STATE: t('design.changeToVariant'),
      }[a.navigation] ?? label(a.navigation)
    );
  };

  const edit = (
    index: number,
    i: PrototypeInteraction,
    change: Partial<ClickInteraction>
  ) => {
    const a = i.actions[0];
    const kind = actionKind(a) ?? 'navigate';
    const current: ClickInteraction = {
      id: i.id ?? undefined,
      kind,
      destination: a?.destination ?? otherFrame()?.id,
      transition: a?.transition ?? 'INSTANT_TRANSITION',
      duration: a?.duration ?? 0.3,
    };
    const id = props.selected?.id;
    if (id) props.onInteractions?.(id, index, { ...current, ...change });
  };

  return (
    <div
      class="flex flex-col text-ink text-xs"
      data-testid="fig-prototype-panel"
    >
      <Show when={selectedFrame()}>
        {(frame) => (
          <section class="flex flex-col gap-2 border-edge-frame border-b px-3 py-3">
            <div class="flex items-center">
              <span class="font-semibold">{t('design.flowStartingPoint')}</span>
              <Show when={props.onFlowStart && !flowAt(frame().id)}>
                <button
                  type="button"
                  class="ml-auto rounded-md p-1 text-ink-muted hover:bg-hover hover:text-ink"
                  aria-label={t('design.addFlowStartingPoint')}
                  data-testid="fig-flow-add"
                  onClick={() =>
                    props.onFlowStart?.(
                      frame().id,
                      `Flow ${(props.info?.flows.length ?? 0) + 1}`
                    )
                  }
                >
                  <Plus class="size-3.5" />
                </button>
              </Show>
            </div>
            <Show when={flowAt(frame().id)}>
              {(flow) => (
                <div class="flex items-center gap-1">
                  <Show
                    when={props.onFlowStart}
                    fallback={<span class="flex-1">{flow().name}</span>}
                  >
                    <input
                      class={`w-full ${control}`}
                      value={flow().name}
                      aria-label={t('design.flowName')}
                      data-testid="fig-flow-name"
                      onKeyDown={(e) => {
                        e.stopPropagation();
                        if (e.key === 'Enter') e.currentTarget.blur();
                      }}
                      onChange={(e) => {
                        const name = e.currentTarget.value.trim();
                        if (name) props.onFlowStart?.(frame().id, name);
                      }}
                    />
                    <button
                      type="button"
                      class="rounded-md p-1 text-ink-muted hover:bg-hover hover:text-ink"
                      aria-label={t('design.removeFlowStartingPoint')}
                      data-testid="fig-flow-remove"
                      onClick={() => props.onFlowStart?.(frame().id, null)}
                    >
                      <Trash class="size-3.5" />
                    </button>
                  </Show>
                </div>
              )}
            </Show>
          </section>
        )}
      </Show>
      <Show when={props.selected}>
        <section class="flex flex-col gap-2 border-edge-frame border-b px-3 py-3">
          <div class="flex items-center">
            <span class="font-semibold">{t('design.interactions')}</span>
            <Show when={editable() && frames().length > 0}>
              <button
                type="button"
                class="ml-auto rounded-md p-1 text-ink-muted hover:bg-hover hover:text-ink"
                aria-label={t('design.addInteraction')}
                data-testid="fig-proto-add"
                onClick={() => {
                  const id = props.selected?.id;
                  if (!id) return;
                  setOpenInteraction(interactions().length);
                  props.onInteractions?.(id, interactions().length, {
                    kind: 'navigate',
                    destination: otherFrame()?.id,
                    transition: 'INSTANT_TRANSITION',
                    duration: 0.3,
                  });
                }}
              >
                <Plus class="size-3.5" />
              </button>
            </Show>
          </div>
          <Show
            when={interactions().length > 0}
            fallback={
              <span class="text-ink-muted" data-testid="fig-proto-none">
                {t('design.noInteractions')}
              </span>
            }
          >
            <Index each={interactions()}>
              {(interaction, index) => {
                const i = interaction;
                const a = () => i().actions[0];
                const kind = () => actionKind(a());
                const editsThis = () =>
                  editable() && i().trigger === 'ON_CLICK' && !!kind();
                return (
                  <div
                    class="flex items-center gap-1"
                    data-testid="fig-proto-interaction"
                  >
                    <Popover
                      placement="left-start"
                      gutter={24}
                      open={openInteraction() === index}
                      onOpenChange={(open) =>
                        setOpenInteraction(open ? index : undefined)
                      }
                    >
                      <Popover.Trigger
                        class="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-md bg-inset px-2 text-left hover:bg-hover focus-visible:ring-1 focus-visible:ring-accent"
                        data-testid="fig-proto-open"
                        aria-label={t(
                          editsThis()
                            ? 'design.editInteraction'
                            : 'design.viewInteraction',
                          {
                            interaction: `${TRIGGERS[i().trigger] ?? label(i().trigger)}, ${summary(a())}`,
                          }
                        )}
                      >
                        <span class="shrink-0">
                          {TRIGGERS[i().trigger] ?? label(i().trigger)}
                        </span>
                        <ArrowRight class="size-3 shrink-0 text-ink-muted" />
                        <span class="truncate text-ink-muted">
                          {summary(a())}
                        </span>
                      </Popover.Trigger>
                      <Popover.Portal>
                        <Popover.Content
                          class="menu-surface fig-editor-theme z-modal w-64 p-3 text-xs outline-none"
                          data-testid="fig-proto-settings"
                          onKeyDown={(e) => {
                            if (!e.metaKey && !e.ctrlKey) e.stopPropagation();
                          }}
                          onPointerDown={(e) => e.stopPropagation()}
                        >
                          <div class="mb-3 flex items-center justify-between">
                            <Popover.Title class="font-medium">
                              {t('design.interaction')}
                            </Popover.Title>
                            <Popover.CloseButton
                              class="rounded p-1 hover:bg-hover"
                              aria-label={t('design.closeInteractionSettings')}
                            >
                              <X class="size-3.5" />
                            </Popover.CloseButton>
                          </div>
                          <div class="flex flex-col gap-2">
                            <span class="text-ink-muted">
                              {t('design.trigger')}
                            </span>
                            <div class="rounded-md bg-inset px-2 py-1.5">
                              {TRIGGERS[i().trigger] ?? label(i().trigger)}
                            </div>
                            <span class="mt-1 text-ink-muted">
                              {t('design.action')}
                            </span>
                            <Show
                              when={editsThis()}
                              fallback={
                                <span
                                  class="text-ink-muted"
                                  data-testid="fig-proto-summary"
                                >
                                  {summary(a())}
                                </span>
                              }
                            >
                              <InspectorSelect
                                label={t('design.action')}
                                testId="fig-proto-action"
                                value={kind() ?? 'navigate'}
                                options={[
                                  {
                                    value: 'navigate',
                                    label: t('design.navigateTo'),
                                  },
                                  {
                                    value: 'overlay',
                                    label: t('design.openOverlay'),
                                  },
                                  { value: 'back', label: t('design.back') },
                                ]}
                                onChange={(value) =>
                                  edit(index, i(), {
                                    kind: value as ActionKind,
                                  })
                                }
                              />
                              <Show when={kind() !== 'back'}>
                                <span class="mt-1 text-ink-muted">
                                  {t('design.destination')}
                                </span>
                                <InspectorSelect
                                  label={t('design.destination')}
                                  testId="fig-proto-destination"
                                  value={a()?.destination ?? ''}
                                  options={frames().map((f) => ({
                                    value: f.id,
                                    label: f.name,
                                  }))}
                                  onChange={(destination) =>
                                    edit(index, i(), { destination })
                                  }
                                />
                              </Show>
                              <div class="mt-1 flex gap-1 text-ink-muted">
                                <span class="flex-1">
                                  {t('design.animation')}
                                </span>
                                <Show
                                  when={
                                    a()?.transition !== 'INSTANT_TRANSITION'
                                  }
                                >
                                  <span class="w-20">
                                    {t('design.durationMs')}
                                  </span>
                                </Show>
                              </div>
                              <div class="flex gap-1">
                                <InspectorSelect
                                  label={t('design.animation')}
                                  testId="fig-proto-transition"
                                  value={
                                    a()?.transition ?? 'INSTANT_TRANSITION'
                                  }
                                  options={
                                    TRANSITIONS.some(
                                      (t) =>
                                        t.value ===
                                        (a()?.transition ??
                                          'INSTANT_TRANSITION')
                                    )
                                      ? TRANSITIONS
                                      : [
                                          {
                                            value: a()?.transition ?? '',
                                            label: label(a()?.transition ?? ''),
                                          },
                                          ...TRANSITIONS,
                                        ]
                                  }
                                  onChange={(transition) =>
                                    edit(index, i(), { transition })
                                  }
                                />
                                <Show
                                  when={
                                    a()?.transition !== 'INSTANT_TRANSITION'
                                  }
                                >
                                  <input
                                    type="number"
                                    min="0"
                                    max="10000"
                                    step="50"
                                    class={`${control} w-20 shrink-0`}
                                    aria-label={t('design.durationMs')}
                                    title={t('design.durationMs')}
                                    data-testid="fig-proto-duration"
                                    value={Math.round(
                                      (a()?.duration ?? 0.3) * 1000
                                    )}
                                    onKeyDown={(e) => e.stopPropagation()}
                                    onChange={(e) => {
                                      const ms = Number(e.currentTarget.value);
                                      if (Number.isFinite(ms) && ms >= 0)
                                        edit(index, i(), {
                                          duration: ms / 1000,
                                        });
                                    }}
                                  />
                                </Show>
                              </div>
                            </Show>
                          </div>
                        </Popover.Content>
                      </Popover.Portal>
                    </Popover>
                    <Show when={editable()}>
                      <button
                        type="button"
                        class="rounded-md p-1 text-ink-muted hover:bg-hover hover:text-ink"
                        aria-label={t('design.removeInteraction')}
                        data-testid="fig-proto-remove"
                        onClick={() => {
                          const id = props.selected?.id;
                          setOpenInteraction(undefined);
                          if (id) props.onInteractions?.(id, index, null);
                        }}
                      >
                        <Minus class="size-3.5" />
                      </button>
                    </Show>
                  </div>
                );
              }}
            </Index>
          </Show>
        </section>
      </Show>
      <section class="flex flex-col gap-1.5 px-3 py-3">
        <span class="font-semibold">{t('design.flows')}</span>
        <Show
          when={flows().length > 0}
          fallback={
            <span class="text-ink-muted">
              {!props.onFlowStart
                ? t('design.noFlowStartingPoints')
                : selectedFrame()
                  ? t('design.addFlowStartingPointAbove')
                  : t('design.selectTopLevelFrameAdd')}
            </span>
          }
        >
          <For each={flows()}>
            {(flow) => (
              <button
                type="button"
                class="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-left hover:bg-hover"
                data-testid="fig-flow"
                onClick={() => props.onPresent(flow.frame)}
              >
                <Play class="size-3.5 shrink-0 text-ink-muted" />
                <span class="truncate">{flow.name}</span>
                <span class="ml-auto truncate text-ink-muted">
                  {frameName(flow.frame)}
                </span>
              </button>
            )}
          </For>
        </Show>
      </section>
    </div>
  );
}
