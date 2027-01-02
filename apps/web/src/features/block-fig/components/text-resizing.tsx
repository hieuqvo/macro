/** Text box resizing belongs with its dimensions in the Layout section. */
import { t } from '@app/lib/i18n';
import type { TextInfo } from '@core/fig-engine/types';
import ArrowsOutLineHorizontal from '@icon/system/regular/arrows-out-line-horizontal.svg';
import ArrowsOutLineVertical from '@icon/system/regular/arrows-out-line-vertical.svg';
import FrameCorners from '@icon/system/regular/frame-corners.svg';
import type { Patch } from '../primitives/create-fig-editor';
import { ChoiceRow } from './design-fields';

const RESIZE = [
  {
    value: 'WIDTH_AND_HEIGHT',
    get label() {
      return t('design.autoWidth');
    },
    icon: <ArrowsOutLineHorizontal class="size-3.5" />,
  },
  {
    value: 'HEIGHT',
    get label() {
      return t('design.autoHeight');
    },
    icon: <ArrowsOutLineVertical class="size-3.5" />,
  },
  {
    value: 'NONE',
    get label() {
      return t('design.fixedSize');
    },
    icon: <FrameCorners class="size-3.5" />,
  },
] as const;

export function TextResizing(props: {
  text: TextInfo;
  onPatch: (patch: Patch, live: boolean) => void;
}) {
  return (
    <ChoiceRow
      value={props.text.autoResize ?? 'NONE'}
      options={RESIZE}
      testId="fig-text-resize"
      onChange={(textAutoResize) => props.onPatch({ textAutoResize }, false)}
    />
  );
}
