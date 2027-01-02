import { t } from '@app/lib/i18n';
import AlignCenter from '@icon/system/regular/text-align-center.svg';
import AlignJustify from '@icon/system/regular/text-align-justify.svg';
import AlignLeft from '@icon/system/regular/text-align-left.svg';
import AlignRight from '@icon/system/regular/text-align-right.svg';
import { Button } from '@ui';
import { For } from 'solid-js';
import { Dynamic } from 'solid-js/web';

/** Left, centre and right, for text that cannot be justified. */
export const FLUSH_ALIGNMENTS = [
  {
    value: 'left',
    get label() {
      return t('canvas.left');
    },
    icon: AlignLeft,
  },
  {
    value: 'center',
    get label() {
      return t('canvas.center');
    },
    icon: AlignCenter,
  },
  {
    value: 'right',
    get label() {
      return t('canvas.right');
    },
    icon: AlignRight,
  },
] as const;

/** The ways a block of text can be aligned, in the order they are offered. */
export const TEXT_ALIGNMENTS = [
  ...FLUSH_ALIGNMENTS,
  {
    value: 'justify',
    get label() {
      return t('canvas.justify');
    },
    icon: AlignJustify,
  },
] as const;

type Alignment = (typeof TEXT_ALIGNMENTS)[number];

const ALIGN_KEYS = {
  left: ['canvas.alignLeft', 'canvas.alignTextLeft'],
  center: ['canvas.alignCenter', 'canvas.alignTextCenter'],
  right: ['canvas.alignRight', 'canvas.alignTextRight'],
  justify: ['canvas.alignJustify', 'canvas.alignTextJustify'],
} as const;

const alignLabel = (align: Alignment['value'], text = false) =>
  t(ALIGN_KEYS[align][text ? 1 : 0]);

/**
 * An inspector's row of text-alignment buttons, the current one pressed. Each
 * is named `Align <alignment>`, so a panel that also aligns objects
 * can tell its text buttons apart with `the `text` prop`.
 */
export function TextAlignGroup<Choice extends Alignment>(props: {
  alignments: readonly Choice[];
  value: string | undefined;
  onChange: (align: Choice['value']) => void;
  /** Names the buttons `Align text <alignment>`. */
  text?: boolean;
}) {
  return (
    <div class="flex gap-1" role="group" aria-label={t('canvas.textAlign')}>
      <For each={props.alignments}>
        {(alignment) => (
          <Button
            variant={props.value === alignment.value ? 'primary' : 'ghost'}
            size="icon-xs"
            aria-label={alignLabel(alignment.value, props.text)}
            aria-pressed={props.value === alignment.value}
            tooltip={alignment.label}
            onClick={() => props.onChange(alignment.value)}
          >
            <Dynamic component={alignment.icon} class="size-3.5" />
          </Button>
        )}
      </For>
    </div>
  );
}
