/**
 * Illustrator's Properties panel for the selection: Transform (position,
 * size, rotation, flips), Appearance (fill, stroke, opacity, blending),
 * Stroke details, Character and Paragraph for text, Align, Pathfinder, and
 * Quick Actions; with nothing selected, the artboard. Read-only viewers
 * see the same values. Presentational.
 */

import {
  ChoiceRow,
  NumberField,
  TextField,
} from '@app/features/block-fig/components/design-fields';
import { FontPicker } from '@app/features/block-fig/components/font-picker';
import { Section } from '@app/features/block-fig/components/panel-section';
import type { Alignment } from '@app/features/block-fig/core/align';
import { t } from '@app/lib/i18n';
import AlignBottom from '@icon/system/regular/align-bottom.svg';
import AlignCenterHorizontal from '@icon/system/regular/align-center-horizontal.svg';
import AlignCenterVertical from '@icon/system/regular/align-center-vertical.svg';
import AlignLeft from '@icon/system/regular/align-left.svg';
import AlignRight from '@icon/system/regular/align-right.svg';
import AlignTop from '@icon/system/regular/align-top.svg';
import ArrowFatDown from '@icon/system/regular/arrow-fat-down.svg';
import ArrowFatLineDown from '@icon/system/regular/arrow-fat-line-down.svg';
import ArrowFatLineUp from '@icon/system/regular/arrow-fat-line-up.svg';
import ArrowFatUp from '@icon/system/regular/arrow-fat-up.svg';
import ArrowsDownUp from '@icon/system/regular/arrows-down-up.svg';
import ArrowsLeftRight from '@icon/system/regular/arrows-left-right.svg';
import Exclude from '@icon/system/regular/exclude.svg';
import FlipHorizontal from '@icon/system/regular/flip-horizontal.svg';
import FlipVertical from '@icon/system/regular/flip-vertical.svg';
import Intersect from '@icon/system/regular/intersect.svg';
import Subtract from '@icon/system/regular/subtract.svg';
import TextAlignCenter from '@icon/system/regular/text-align-center.svg';
import TextAlignLeft from '@icon/system/regular/text-align-left.svg';
import TextAlignRight from '@icon/system/regular/text-align-right.svg';
import Unite from '@icon/system/regular/unite.svg';
import { Button } from '@ui/components/Button';
import { type Component, For, type JSX, Show } from 'solid-js';
import type { Rect } from '../core/geometry';
import type { Arrangement } from '../core/layers';
import {
  formatDash,
  type LineCap,
  type LineJoin,
  parseDash,
} from '../core/paint';
import { PaintSwatch } from './paint-swatch';

type Icon = Component<JSX.SvgSVGAttributes<SVGSVGElement>>;

const BLEND_LABELS: Record<string, string> = {
  get normal() {
    return t('design.normal');
  },
  get multiply() {
    return t('design.multiply');
  },
  get screen() {
    return t('design.screen');
  },
  get overlay() {
    return t('design.overlay');
  },
  get darken() {
    return t('design.darken');
  },
  get lighten() {
    return t('design.lighten');
  },
  get colorDodge() {
    return t('design.colorDodge');
  },
  get colorBurn() {
    return t('design.colorBurn');
  },
  get hardLight() {
    return t('design.hardLight');
  },
  get softLight() {
    return t('design.softLight');
  },
  get difference() {
    return t('design.difference');
  },
  get exclusion() {
    return t('design.exclusion');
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

/** A paint as the panel shows it. */
export interface PanelPaint {
  css: string;
  hex: string;
  none: boolean;
  /** Its kind and color: `#FF0000`, `CMYK 0/100/100/0`, a gradient… */
  label: string;
  gradient: boolean;
  /** The selected objects' paints differ. */
  mixed: boolean;
}

interface PanelText {
  family: string;
  style: string;
  styles: string[];
  size: number;
  tracking: number;
  lineHeight: number;
  align: 'left' | 'center' | 'right';
  /** Area text's width (point text: `null`). */
  width: number | null;
  /** Still the file's glyphs (laid out again on the first change). */
  fromFile: boolean;
  missing: boolean;
}

export interface PanelModel {
  /** What is selected: `Path`, `Text`, `3 Objects`… */
  title: string;
  count: number;
  bounds?: Rect;
  rotation?: number;
  fill?: PanelPaint;
  stroke?: PanelPaint & {
    width: number;
    cap: LineCap;
    join: LineJoin;
    dash: number[];
  };
  opacity?: { value: number; mixed: boolean };
  blend?: string;
  text?: PanelText;
  /** Group-like and path actions available for the selection. */
  can: {
    group: boolean;
    ungroup: boolean;
    clip: boolean;
    release: boolean;
    outline: boolean;
    pathfinder: boolean;
    distribute: boolean;
  };
  /** With nothing selected: the artboard. */
  artboard?: { name: string; rect: Rect };
}

export interface PanelActions {
  onBounds: (patch: Partial<Rect>, live: boolean) => void;
  onRotation: (degrees: number, live: boolean) => void;
  onFlip: (vertical: boolean) => void;
  onFill: (hex: string | null, live: boolean) => void;
  onStroke: (hex: string | null, live: boolean) => void;
  onStrokeProps: (
    patch: { width?: number; cap?: LineCap; join?: LineJoin; dash?: number[] },
    live: boolean
  ) => void;
  onOpacity: (value: number, live: boolean) => void;
  onBlend: (mode: string) => void;
  onText: (
    patch: {
      family?: string;
      style?: string;
      size?: number;
      tracking?: number;
      lineHeight?: number;
      align?: 'left' | 'center' | 'right';
    },
    live: boolean
  ) => void;
  onAlign: (how: Alignment) => void;
  onDistribute: (axis: 'horizontal' | 'vertical') => void;
  onBoolean: (mode: 'unite' | 'subtract' | 'intersect' | 'exclude') => void;
  onArrange: (how: Arrangement) => void;
  onGroup: () => void;
  onUngroup: () => void;
  onClip: () => void;
  onRelease: () => void;
  onOutline: () => void;
  onArtboard: (patch: { name?: string; rect?: Rect }) => void;
}

export interface PanelFonts {
  documentFamilies: readonly string[];
  googleFamilies: readonly string[];
  preview?: (family: string) => Promise<string | undefined>;
  onOpen?: () => void;
}

function IconButton(props: {
  label: string;
  icon: Icon;
  testId: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      aria-label={props.label}
      variant="ghost"
      size="icon-sm"
      tooltip={props.label}
      data-testid={props.testId}
      disabled={props.disabled}
      onClick={() => props.onClick()}
    >
      <props.icon class="size-3.5" />
    </Button>
  );
}

/** A paint row: swatch (picker), hex field, and what it is. */
function PaintRow(props: {
  name: 'fill' | 'stroke';
  paint: PanelPaint;
  editable: boolean;
  onChange: (hex: string | null, live: boolean) => void;
  extra?: JSX.Element;
}) {
  return (
    <div class="flex min-w-0 items-center gap-2">
      <PaintSwatch
        swatch={props.paint.css}
        hex={props.paint.hex}
        none={props.paint.none}
        ring={props.name === 'stroke'}
        label={
          props.name === 'fill'
            ? t('design.fillColor')
            : t('design.strokeColor')
        }
        testId={`ai-${props.name}-swatch`}
        disabled={!props.editable}
        onChange={props.onChange}
      />
      <Show
        when={props.editable && !props.paint.gradient}
        fallback={
          <span
            class="min-w-0 flex-1 truncate text-ink-muted"
            data-testid={`ai-${props.name}-label`}
            title={props.paint.label}
          >
            {props.paint.mixed ? t('design.mixed') : props.paint.label}
          </span>
        }
      >
        <div class="flex min-w-0 flex-1 items-center rounded-md bg-inset px-1">
          <Show when={!props.paint.none && !props.paint.mixed}>
            <span class="text-ink-muted">#</span>
          </Show>
          <TextField
            value={
              props.paint.mixed
                ? t('design.mixed')
                : props.paint.none
                  ? t('design.none')
                  : props.paint.hex
            }
            class="font-mono uppercase"
            testId={`ai-${props.name}-hex`}
            onChange={(v) => {
              const t = v.trim().toLowerCase();
              props.onChange(t === 'none' || t === '' ? null : v, false);
            }}
          />
        </div>
      </Show>
      {props.extra}
    </div>
  );
}

const ALIGN: { how: Alignment; label: string; icon: Icon }[] = [
  {
    how: 'left',
    get label() {
      return t('design.alignLeft');
    },
    icon: AlignLeft,
  },
  {
    how: 'center',
    get label() {
      return t('design.alignHorizontalCenter');
    },
    icon: AlignCenterHorizontal,
  },
  {
    how: 'right',
    get label() {
      return t('design.alignRight');
    },
    icon: AlignRight,
  },
  {
    how: 'top',
    get label() {
      return t('design.alignTop');
    },
    icon: AlignTop,
  },
  {
    how: 'middle',
    get label() {
      return t('design.alignVerticalCenter');
    },
    icon: AlignCenterVertical,
  },
  {
    how: 'bottom',
    get label() {
      return t('design.alignBottom');
    },
    icon: AlignBottom,
  },
];

const PATHFINDER: {
  mode: 'unite' | 'subtract' | 'intersect' | 'exclude';
  label: string;
  icon: Icon;
}[] = [
  {
    mode: 'unite',
    get label() {
      return t('design.unite');
    },
    icon: Unite,
  },
  {
    mode: 'subtract',
    get label() {
      return t('design.minusFront');
    },
    icon: Subtract,
  },
  {
    mode: 'intersect',
    get label() {
      return t('design.intersect');
    },
    icon: Intersect,
  },
  {
    mode: 'exclude',
    get label() {
      return t('design.exclude');
    },
    icon: Exclude,
  },
];

const ARRANGE: { how: Arrangement; label: string; icon: Icon }[] = [
  {
    how: 'front',
    get label() {
      return t('design.bringFrontShiftCmd');
    },
    icon: ArrowFatLineUp,
  },
  {
    how: 'forward',
    get label() {
      return t('design.bringForwardCmd');
    },
    icon: ArrowFatUp,
  },
  {
    how: 'backward',
    get label() {
      return t('design.sendBackwardCmd');
    },
    icon: ArrowFatDown,
  },
  {
    how: 'back',
    get label() {
      return t('design.sendBackShiftCmd');
    },
    icon: ArrowFatLineDown,
  },
];

const round = (v: number) => Math.round(v * 100) / 100;

function TransformSection(props: {
  bounds: Rect;
  rotation?: number;
  editable: boolean;
  actions: PanelActions;
}) {
  const field = (label: string, key: keyof Rect, min?: number) => (
    <NumberField
      label={label}
      value={round(props.bounds[key])}
      min={min}
      testId={`ai-field-${key}`}
      onChange={(v, live) =>
        props.editable && props.actions.onBounds({ [key]: v }, live)
      }
    />
  );
  return (
    <Section title={t('design.transform')} testId="ai-transform">
      <div class="grid grid-cols-2 gap-1.5">
        {field('X', 'x')}
        {field('Y', 'y')}
        {field('W', 'w', 0.01)}
        {field('H', 'h', 0.01)}
      </div>
      <div class="flex items-center gap-1.5">
        <div class="flex-1">
          <NumberField
            label="∠"
            value={props.rotation ?? 0}
            testId="ai-field-rotation"
            onChange={(v, live) =>
              props.editable && props.actions.onRotation(v, live)
            }
          />
        </div>
        <IconButton
          label={t('design.flipHorizontal')}
          icon={FlipHorizontal}
          testId="ai-flip-horizontal"
          disabled={!props.editable}
          onClick={() => props.actions.onFlip(false)}
        />
        <IconButton
          label={t('design.flipVertical')}
          icon={FlipVertical}
          testId="ai-flip-vertical"
          disabled={!props.editable}
          onClick={() => props.actions.onFlip(true)}
        />
      </div>
    </Section>
  );
}

function StrokeDetails(props: {
  stroke: NonNullable<PanelModel['stroke']>;
  editable: boolean;
  actions: PanelActions;
}) {
  return (
    <>
      <div class="grid grid-cols-2 gap-1.5">
        <ChoiceRow
          value={props.stroke.cap}
          testId="ai-stroke-cap"
          options={[
            {
              value: 'butt',
              label: t('design.buttCap'),
              icon: <span class="text-[10px]">{t('design.butt')}</span>,
            },
            {
              value: 'round',
              label: t('design.roundCap'),
              icon: <span class="text-[10px]">{t('design.round')}</span>,
            },
            {
              value: 'square',
              label: t('design.projectingCap'),
              icon: <span class="text-[10px]">{t('design.proj')}</span>,
            },
          ]}
          onChange={(cap) =>
            props.editable && props.actions.onStrokeProps({ cap }, false)
          }
        />
        <ChoiceRow
          value={props.stroke.join}
          testId="ai-stroke-join"
          options={[
            {
              value: 'miter',
              label: t('design.miterJoin'),
              icon: <span class="text-[10px]">{t('design.miter')}</span>,
            },
            {
              value: 'round',
              label: t('design.roundJoin'),
              icon: <span class="text-[10px]">{t('design.round')}</span>,
            },
            {
              value: 'bevel',
              label: t('design.bevelJoin'),
              icon: <span class="text-[10px]">{t('design.bevel')}</span>,
            },
          ]}
          onChange={(join) =>
            props.editable && props.actions.onStrokeProps({ join }, false)
          }
        />
      </div>
      <label class="flex min-w-0 items-center gap-2 rounded-md bg-inset px-2 py-1">
        <span class="shrink-0 text-ink-muted">{t('design.dash')}</span>
        <TextField
          value={formatDash(props.stroke.dash)}
          testId="ai-field-dash"
          onChange={(v) => {
            const dash = parseDash(v);
            if (dash && props.editable)
              props.actions.onStrokeProps({ dash }, false);
          }}
        />
      </label>
    </>
  );
}

function TextSections(props: {
  text: PanelText;
  editable: boolean;
  fonts: PanelFonts;
  actions: PanelActions;
}) {
  return (
    <>
      <Section title={t('design.character')} testId="ai-character">
        <FontPicker
          value={props.text.family}
          documentFamilies={props.fonts.documentFamilies}
          googleFamilies={props.fonts.googleFamilies}
          missing={props.text.missing}
          preview={props.fonts.preview}
          onOpen={props.fonts.onOpen}
          onSelect={(family) =>
            props.editable && props.actions.onText({ family }, false)
          }
        />
        <div class="grid grid-cols-2 gap-1.5">
          <select
            aria-label={t('design.fontStyle')}
            data-testid="ai-font-style"
            class="min-w-0 rounded-md bg-inset px-1.5 py-1 text-ink outline-none"
            value={props.text.style}
            disabled={!props.editable}
            onChange={(e) =>
              props.actions.onText({ style: e.currentTarget.value }, false)
            }
          >
            <For
              each={
                props.text.styles.includes(props.text.style)
                  ? props.text.styles
                  : [props.text.style, ...props.text.styles]
              }
            >
              {(s) => <option value={s}>{s}</option>}
            </For>
          </select>
          <NumberField
            label="pt"
            value={round(props.text.size)}
            min={0.1}
            testId="ai-field-font-size"
            onChange={(size, live) =>
              props.editable && props.actions.onText({ size }, live)
            }
          />
          <NumberField
            label="VA"
            value={round(props.text.tracking)}
            testId="ai-field-tracking"
            onChange={(tracking, live) =>
              props.editable && props.actions.onText({ tracking }, live)
            }
          />
          <NumberField
            label="↕"
            value={round(props.text.lineHeight * 100)}
            min={10}
            testId="ai-field-line-height"
            onChange={(v, live) =>
              props.editable &&
              props.actions.onText({ lineHeight: v / 100 }, live)
            }
          />
        </div>
        <Show when={props.text.fromFile}>
          <p class="text-ink-muted" data-testid="ai-text-from-file">
            {t('design.shownAsFileSetChanging')}
          </p>
        </Show>
      </Section>
      <Section title={t('design.paragraph')} testId="ai-paragraph">
        <ChoiceRow
          value={props.text.align}
          testId="ai-text-align"
          options={[
            {
              value: 'left',
              label: t('design.alignLeft'),
              icon: <TextAlignLeft class="size-3.5" />,
            },
            {
              value: 'center',
              label: t('design.alignCenter'),
              icon: <TextAlignCenter class="size-3.5" />,
            },
            {
              value: 'right',
              label: t('design.alignRight'),
              icon: <TextAlignRight class="size-3.5" />,
            },
          ]}
          onChange={(align) =>
            props.editable && props.actions.onText({ align }, false)
          }
        />
      </Section>
    </>
  );
}

export function PropertiesPanel(props: {
  model: PanelModel;
  editable: boolean;
  fonts: PanelFonts;
  actions: PanelActions;
}) {
  const m = () => props.model;
  const a = props.actions;
  return (
    <div
      class="flex min-h-0 flex-1 flex-col overflow-y-auto text-ink text-xs"
      data-testid="ai-properties"
    >
      <div class="flex h-8 shrink-0 items-center border-edge-muted border-b px-3 font-semibold">
        <span data-testid="ai-selection-title">{m().title}</span>
      </div>
      <Show when={m().count === 0 && m().artboard}>
        {(board) => (
          <Section title={t('design.artboard')} testId="ai-artboard-section">
            <div class="flex items-center rounded-md bg-inset px-1">
              <TextField
                value={board().name}
                testId="ai-artboard-name"
                onChange={(name) => props.editable && a.onArtboard({ name })}
              />
            </div>
            <div class="grid grid-cols-2 gap-1.5">
              <For each={['x', 'y', 'w', 'h'] as const}>
                {(key) => (
                  <NumberField
                    label={key.toUpperCase()}
                    value={round(board().rect[key])}
                    min={key === 'w' || key === 'h' ? 1 : undefined}
                    testId={`ai-artboard-${key}`}
                    onChange={(v) =>
                      props.editable &&
                      a.onArtboard({ rect: { ...board().rect, [key]: v } })
                    }
                  />
                )}
              </For>
            </div>
          </Section>
        )}
      </Show>
      <Show when={m().count > 0 && m().bounds}>
        {(bounds) => (
          <TransformSection
            bounds={bounds()}
            rotation={m().rotation}
            editable={props.editable}
            actions={a}
          />
        )}
      </Show>
      <Show when={m().count > 0}>
        <Section title={t('design.appearance')} testId="ai-appearance">
          <Show when={m().fill}>
            {(fill) => (
              <PaintRow
                name="fill"
                paint={fill()}
                editable={props.editable}
                onChange={a.onFill}
              />
            )}
          </Show>
          <Show when={m().stroke}>
            {(stroke) => (
              <PaintRow
                name="stroke"
                paint={stroke()}
                editable={props.editable}
                onChange={a.onStroke}
                extra={
                  <div class="w-20 shrink-0">
                    <NumberField
                      label="pt"
                      value={round(stroke().width)}
                      min={0}
                      testId="ai-field-stroke-width"
                      onChange={(width, live) =>
                        props.editable && a.onStrokeProps({ width }, live)
                      }
                    />
                  </div>
                }
              />
            )}
          </Show>
          <Show when={m().stroke && !m().stroke?.none}>
            <StrokeDetails
              stroke={m().stroke as NonNullable<PanelModel['stroke']>}
              editable={props.editable}
              actions={a}
            />
          </Show>
          <Show when={m().opacity}>
            {(opacity) => (
              <div class="grid grid-cols-2 gap-1.5">
                <NumberField
                  label={t('design.opacity')}
                  value={opacity().value}
                  percent
                  min={0}
                  max={1}
                  mixed={opacity().mixed}
                  testId="ai-field-opacity"
                  onChange={(v, live) => props.editable && a.onOpacity(v, live)}
                />
                <select
                  aria-label={t('design.blendingMode')}
                  data-testid="ai-blend"
                  class="min-w-0 rounded-md bg-inset px-1.5 py-1 text-ink outline-none"
                  value={m().blend ?? 'normal'}
                  disabled={!props.editable}
                  onChange={(e) => a.onBlend(e.currentTarget.value)}
                >
                  <For each={Object.entries(BLEND_LABELS)}>
                    {([value, label]) => <option value={value}>{label}</option>}
                  </For>
                </select>
              </div>
            )}
          </Show>
        </Section>
      </Show>
      <Show when={m().text}>
        {(text) => (
          <TextSections
            text={text()}
            editable={props.editable}
            fonts={props.fonts}
            actions={a}
          />
        )}
      </Show>
      <Show when={m().count > 0 && props.editable}>
        <Section title={t('design.align')} testId="ai-align">
          <div class="flex flex-wrap items-center gap-0.5">
            <For each={ALIGN}>
              {(item) => (
                <IconButton
                  label={item.label}
                  icon={item.icon}
                  testId={`ai-align-${item.how}`}
                  onClick={() => a.onAlign(item.how)}
                />
              )}
            </For>
            <IconButton
              label={t('design.distributeHorizontalSpacing')}
              icon={ArrowsLeftRight}
              testId="ai-distribute-horizontal"
              disabled={!m().can.distribute}
              onClick={() => a.onDistribute('horizontal')}
            />
            <IconButton
              label={t('design.distributeVerticalSpacing')}
              icon={ArrowsDownUp}
              testId="ai-distribute-vertical"
              disabled={!m().can.distribute}
              onClick={() => a.onDistribute('vertical')}
            />
          </div>
        </Section>
        <Show when={m().can.pathfinder}>
          <Section title={t('design.pathfinder')} testId="ai-pathfinder">
            <div class="flex items-center gap-0.5">
              <For each={PATHFINDER}>
                {(item) => (
                  <IconButton
                    label={item.label}
                    icon={item.icon}
                    testId={`ai-pathfinder-${item.mode}`}
                    onClick={() => a.onBoolean(item.mode)}
                  />
                )}
              </For>
            </div>
          </Section>
        </Show>
        <Section title={t('design.quickActions')} testId="ai-quick-actions">
          <div class="flex items-center gap-0.5">
            <For each={ARRANGE}>
              {(item) => (
                <IconButton
                  label={item.label}
                  icon={item.icon}
                  testId={`ai-arrange-${item.how}`}
                  onClick={() => a.onArrange(item.how)}
                />
              )}
            </For>
          </div>
          <div class="flex flex-wrap gap-1">
            <Show when={m().can.group}>
              <Button
                variant="secondary"
                size="sm"
                data-testid="ai-action-group"
                onClick={() => a.onGroup()}
              >
                {t('design.group')}
              </Button>
            </Show>
            <Show when={m().can.ungroup}>
              <Button
                variant="secondary"
                size="sm"
                data-testid="ai-action-ungroup"
                onClick={() => a.onUngroup()}
              >
                {t('design.ungroup')}
              </Button>
            </Show>
            <Show when={m().can.clip}>
              <Button
                variant="secondary"
                size="sm"
                data-testid="ai-action-clip"
                onClick={() => a.onClip()}
              >
                {t('design.makeClippingMask')}
              </Button>
            </Show>
            <Show when={m().can.release}>
              <Button
                variant="secondary"
                size="sm"
                data-testid="ai-action-release"
                onClick={() => a.onRelease()}
              >
                {t('design.releaseClippingMask2')}
              </Button>
            </Show>
            <Show when={m().can.outline}>
              <Button
                variant="secondary"
                size="sm"
                data-testid="ai-action-outline"
                onClick={() => a.onOutline()}
              >
                {t('design.createOutlines')}
              </Button>
            </Show>
          </div>
        </Section>
      </Show>
    </div>
  );
}
