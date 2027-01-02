import { t } from '@app/lib/i18n';
import AlignBottom from '@icon/system/regular/align-bottom-simple.svg';
import AlignCenter from '@icon/system/regular/align-center-horizontal-simple.svg';
import AlignMiddle from '@icon/system/regular/align-center-vertical-simple.svg';
import AlignLeft from '@icon/system/regular/align-left-simple.svg';
import AlignRight from '@icon/system/regular/align-right-simple.svg';
import AlignTop from '@icon/system/regular/align-top-simple.svg';
import ArrowsHorizontal from '@icon/system/regular/arrows-horizontal.svg';
import ArrowsVertical from '@icon/system/regular/arrows-vertical.svg';
import type { Alignment } from '@macro-inc/graphics';
import { ButtonGroup } from '@ui';
import { For, Show } from 'solid-js';
import { Dynamic } from 'solid-js/web';

const ALIGN_KEYS = {
  left: 'canvas.alignLeft',
  center: 'canvas.alignCenter',
  right: 'canvas.alignRight',
  top: 'canvas.alignTop',
  middle: 'canvas.alignMiddle',
  bottom: 'canvas.alignBottom',
} as const;
export function CanvasAlignmentControls(props: {
  count: number;
  onAlign: (alignment: Alignment) => void;
  onDistribute: (axis: 'horizontal' | 'vertical') => void;
}) {
  return (
    <div class="space-y-2">
      <div class="grid grid-cols-2 gap-2">
        <For
          each={
            [
              [
                ['left', AlignLeft],
                ['center', AlignCenter],
                ['right', AlignRight],
              ],
              [
                ['top', AlignTop],
                ['middle', AlignMiddle],
                ['bottom', AlignBottom],
              ],
            ] as const
          }
        >
          {(alignments) => (
            <ButtonGroup
              finish="raised"
              variant="secondary"
              size="icon-sm"
              class="w-full data-[orientation=horizontal]:rounded-lg"
            >
              <For each={alignments}>
                {([alignment, icon]) => (
                  <>
                    <ButtonGroup.Button
                      aria-label={t(ALIGN_KEYS[alignment])}
                      tooltip={t(ALIGN_KEYS[alignment])}
                      fullWidth
                      disabled={props.count < 2}
                      onClick={() => props.onAlign(alignment)}
                    >
                      <Dynamic
                        component={icon}
                        class="size-3.5 touch:size-6 shrink-0 pointer-events-none"
                      />
                    </ButtonGroup.Button>
                  </>
                )}
              </For>
            </ButtonGroup>
          )}
        </For>
      </div>
      <Show when={props.count >= 3}>
        <ButtonGroup
          finish="raised"
          variant="secondary"
          size="icon-sm"
          class="data-[orientation=horizontal]:rounded-lg"
        >
          <ButtonGroup.Button
            aria-label={t('canvas.distributeHorizontal')}
            tooltip={t('canvas.distributeHorizontal')}
            disabled={props.count < 3}
            onClick={() => props.onDistribute('horizontal')}
          >
            <ArrowsHorizontal class="size-3.5 touch:size-6 shrink-0 pointer-events-none" />
          </ButtonGroup.Button>
          <ButtonGroup.Button
            aria-label={t('canvas.distributeVertical')}
            tooltip={t('canvas.distributeVertical')}
            disabled={props.count < 3}
            onClick={() => props.onDistribute('vertical')}
          >
            <ArrowsVertical class="size-3.5 touch:size-6 shrink-0 pointer-events-none" />
          </ButtonGroup.Button>
        </ButtonGroup>
      </Show>
    </div>
  );
}
