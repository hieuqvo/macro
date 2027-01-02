/**
 * Figma's Libraries dialog: this file's library (its publishing state and
 * the Publish action), and the other designs that publish libraries, each
 * turned on or off for this file. Presentational.
 */

import { t } from '@app/lib/i18n';
import type {
  LibraryCopy,
  LibraryRef,
  LibraryStatus,
} from '@core/fig-engine/library-types';
import BookOpen from '@icon/system/regular/book-open.svg';
import MagnifyingGlass from '@icon/system/regular/magnifying-glass.svg';
import XIcon from '@icon/system/regular/x.svg';
import { Button, Dialog, Panel, Skeleton, ToggleSwitch } from '@ui';
import { createSignal, For, Show } from 'solid-js';
import type { FigLibraryDocument } from '../context/fig-libraries';
import type { LoadedLibrary } from '../core/libraries';

export function LibrariesDialog(props: {
  fileName: string;
  /** This file's publishing state. */
  status: LibraryStatus | undefined;
  /** Other designs the person can open; `undefined` while loading. */
  documents: readonly FigLibraryDocument[] | undefined;
  enabled: readonly LibraryRef[];
  loaded: ReadonlyMap<string, LoadedLibrary>;
  canEdit: boolean;
  onToggle: (library: LibraryRef, on: boolean) => void;
  onPublish: () => void;
  /** Copies of assets no enabled library offers (they stay as they are). */
  detached: readonly LibraryCopy[];
  onClose: () => void;
}) {
  const [query, setQuery] = createSignal('');
  const isOn = (id: string) => props.enabled.some((l) => l.id === id);
  /** Designs to list: matching the search; enabled ones even if unlisted. */
  const rows = () => {
    const q = query().trim().toLowerCase();
    const docs = props.documents ?? [];
    const missing = props.enabled.filter(
      (l) => !docs.some((d) => d.id === l.id)
    );
    // Libraries in use, then published ones, then the rest.
    const rank = (id: string) => {
      if (isOn(id)) return 0;
      const l = props.loaded.get(id);
      return l?.state === 'ready' && l.published.published ? 1 : 2;
    };
    return [...missing, ...docs]
      .filter((d) => !q || d.name.toLowerCase().includes(q))
      .map((d, i) => ({ d, i }))
      .sort((a, b) => rank(a.d.id) - rank(b.d.id) || a.i - b.i)
      .map(({ d }) => d);
  };
  const noteLoading = (id: string) => {
    const l = props.loaded.get(id);
    return l ? l.state === 'loading' : isOn(id);
  };
  const note = (id: string) => {
    const l = props.loaded.get(id);
    if (!l || l.state === 'loading') return '';
    if (l.state === 'failed') return t('design.unavailable');
    const n = l.published.assets.filter(
      (a) => a.kind !== 'COMPONENT_SET'
    ).length;
    if (!l.published.published) return t('design.notPublished');
    return n === 1 ? '1 asset' : t('design.numberAssets', { number: n });
  };
  const changes = () => props.status?.changes.length ?? 0;
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && props.onClose()}
      class="fig-editor-theme w-120"
    >
      <Panel depth={2} class="rounded-xl *:max-h-[80vh]">
        <Panel.Body scroll>
          <div
            class="flex flex-col gap-4 p-5 text-sm"
            data-testid="fig-libraries-dialog"
          >
            <div class="flex items-center justify-between gap-4">
              <Dialog.Title class="font-semibold text-base text-ink">
                {t('design.libraries')}
              </Dialog.Title>
              <Dialog.CloseButton
                aria-label={t('design.close')}
                tooltip={t('design.close')}
                as={Button}
                variant="ghost"
                size="icon-sm"
                tabIndex={-1}
              >
                <XIcon class="size-3.5 touch:size-6 shrink-0 pointer-events-none" />
              </Dialog.CloseButton>
            </div>
            <section class="flex flex-col gap-2">
              <h3 class="font-medium text-ink-muted text-xs">
                {t('design.thisFile')}
              </h3>
              <div class="flex items-center gap-3 rounded-lg border border-edge-muted p-3">
                <BookOpen class="size-4 shrink-0 text-accent" />
                <div class="min-w-0 flex-1">
                  <div class="truncate text-ink">{props.fileName}</div>
                  <div
                    class="text-ink-muted text-xs"
                    data-testid="fig-library-status"
                  >
                    {!props.status
                      ? ' '
                      : !props.status.published
                        ? t('design.numberAssetsNotPublished', {
                            number: props.status.assets,
                          })
                        : changes() > 0
                          ? t('design.changesToPublish', { count: changes() })
                          : t('design.publishedNoChanges')}
                  </div>
                </div>
                <Show when={props.canEdit}>
                  <Button
                    variant="secondary"
                    size="sm"
                    data-testid="fig-library-publish"
                    disabled={
                      !props.status ||
                      (props.status.published && changes() === 0) ||
                      props.status.assets === 0
                    }
                    onClick={() => props.onPublish()}
                  >
                    {t('design.publish2')}
                  </Button>
                </Show>
              </div>
            </section>
            <section class="flex flex-col gap-2">
              <h3 class="font-medium text-ink-muted text-xs">
                {t('design.designs')}
              </h3>
              <label class="flex items-center gap-2 rounded-md bg-input px-2 py-1 text-xs">
                <MagnifyingGlass class="size-3.5 text-ink-muted" />
                <input
                  class="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-placeholder"
                  placeholder={t('design.searchDesigns')}
                  data-testid="fig-libraries-search"
                  value={query()}
                  onInput={(e) => setQuery(e.currentTarget.value)}
                />
              </label>
              <Show
                when={props.documents}
                fallback={
                  <Skeleton.List label={t('design.loadingDesigns')} count={4} />
                }
              >
                <ul class="flex flex-col">
                  <For
                    each={rows()}
                    fallback={
                      <li class="py-2 text-ink-muted text-xs">
                        {t('design.noOtherDesignsFound')}
                      </li>
                    }
                  >
                    {(d) => (
                      <li
                        class="flex items-center gap-3 py-1.5"
                        data-testid="fig-library-row"
                        data-library={d.id}
                      >
                        <BookOpen class="size-3.5 shrink-0 text-ink-muted" />
                        <span class="min-w-0 flex-1 truncate text-ink">
                          {d.name}
                        </span>
                        <Show
                          when={!noteLoading(d.id)}
                          fallback={
                            <Skeleton.Root label={t('design.loadingLibrary')}>
                              <Skeleton.Line size="xs" width={48} />
                            </Skeleton.Root>
                          }
                        >
                          <span class="text-ink-muted text-xs">
                            {note(d.id)}
                          </span>
                        </Show>
                        <span data-testid="fig-library-toggle">
                          <ToggleSwitch
                            checked={isOn(d.id)}
                            disabled={!props.canEdit}
                            label={
                              <span class="sr-only">
                                {t('design.use')} {d.name}
                              </span>
                            }
                            onChange={(on) =>
                              props.onToggle({ id: d.id, name: d.name }, on)
                            }
                          />
                        </span>
                      </li>
                    )}
                  </For>
                </ul>
              </Show>
            </section>
            <Show when={props.detached.length > 0}>
              <section
                class="flex flex-col gap-1"
                data-testid="fig-library-detached"
              >
                <h3 class="font-medium text-ink-muted text-xs">
                  {t('design.notUpdated')}
                </h3>
                <p class="text-ink-muted text-xs">
                  {t('design.theseCameFromLibrariesFile')}
                </p>
                <p class="truncate text-ink text-xs">
                  {props.detached.map((c) => c.name).join(', ')}
                </p>
              </section>
            </Show>
          </div>
        </Panel.Body>
      </Panel>
    </Dialog>
  );
}
