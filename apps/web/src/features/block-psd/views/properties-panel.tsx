/**
 * The Properties panel: what the active layer is and its settings, as in
 * Photoshop. Text layers: font, style, size, color, alignment, tracking,
 * and leading. Fill and shape layers: their color or gradient and the
 * shape's stroke. Adjustment layers: their settings. Masks: density and
 * feather. Layer styles: each effect on or off. Every change is shared
 * live; a slider drag is one undo step.
 */

import { designLabel } from '@app/features/block-fig/core/design-text';
import { t } from '@app/lib/i18n';
import type {
  Adjustment,
  Effects,
  Fill,
  Gradient,
  LayerInfo,
  Rgb,
  TextAlign,
  TextLayer,
  TextStyle,
} from '@core/psd-engine/types';
import { fireAndForget } from '@core/util/fireAndForget';
import TextAlignCenter from '@icon/system/regular/text-align-center.svg';
import TextAlignLeft from '@icon/system/regular/text-align-left.svg';
import TextAlignRight from '@icon/system/regular/text-align-right.svg';
import { For, type JSX, Match, Show, Switch } from 'solid-js';
import { AdjustmentControls } from '../components/adjustment-controls';
import { ColorSwatch } from '../components/color-swatch';
import {
  CheckField,
  createDragKeys,
  NumberField,
  Section,
  SelectField,
  SliderField,
} from '../components/fields';
import { ADJUSTMENT_LABELS } from '../core/adjustments';
import {
  endColor,
  GRADIENT_KINDS,
  GRADIENT_METHODS,
  recolorEnd,
  twoColorGradient,
} from '../core/gradient';
import { leadStyle, postscriptName, realign, restyle } from '../core/text';
import type { PsdEditor } from '../primitives/create-psd-editor';

/** Fonts offered for text: the document's own first, then common ones. */
const COMMON_FONTS = [
  'Inter',
  'Arial',
  'Helvetica',
  'Georgia',
  'Times New Roman',
  'Roboto',
  'Open Sans',
];
const STYLES = [
  'Regular',
  'Bold',
  'Italic',
  'Bold Italic',
  'Light',
  'Medium',
  'Semibold',
  'Black',
];

const EFFECT_LISTS: { key: keyof Effects; label: string }[] = [
  {
    key: 'dropShadows',
    get label() {
      return t('design.dropShadow2');
    },
  },
  {
    key: 'innerShadows',
    get label() {
      return t('design.innerShadow2');
    },
  },
  {
    key: 'outerGlows',
    get label() {
      return t('design.outerGlow');
    },
  },
  {
    key: 'innerGlows',
    get label() {
      return t('design.innerGlow');
    },
  },
  {
    key: 'bevels',
    get label() {
      return t('design.bevelAndEmboss');
    },
  },
  {
    key: 'satins',
    get label() {
      return t('design.satin');
    },
  },
  {
    key: 'colorOverlays',
    get label() {
      return t('design.colorOverlay');
    },
  },
  {
    key: 'gradientOverlays',
    get label() {
      return t('design.gradientOverlay');
    },
  },
  {
    key: 'patternOverlays',
    get label() {
      return t('design.patternOverlay');
    },
  },
  {
    key: 'strokes',
    get label() {
      return t('design.stroke');
    },
  },
];

/** A PostScript name's family and style ("Inter-BoldItalic"). */
function splitFont(postscript: string): { family: string; style: string } {
  const [base, suffix = t('design.regular')] = postscript.split('-');
  const family = base.replace(/([a-z])([A-Z])/g, '$1 $2');
  const style =
    suffix
      .replace(/MT$/, '')
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/^It$/, 'Italic') || 'Regular';
  return { family, style };
}

export function PropertiesPanel(props: {
  editor: PsdEditor;
  /** Fonts the document's text uses (families). */
  documentFonts: string[];
  /** Opens the text editor on a text layer. */
  onEditText: (id: number) => void;
}) {
  const { editor } = props;
  const keys = createDragKeys('properties');
  const info = () => editor.info();
  const editable = () => editor.enabled();
  const apply = (
    op: Parameters<PsdEditor['apply']>[0][number],
    field: string,
    done: boolean
  ) => {
    fireAndForget(editor.apply([op], keys.key(field)), 'psd-editor');
    if (done) keys.end();
  };

  return (
    <div class="flex flex-col" data-testid="psd-properties-panel">
      <Show
        when={info()}
        fallback={
          <Section title={t('design.properties')}>
            <p class="text-ink-muted text-xs">
              {editor.summary().width} × {editor.summary().height} px ·{' '}
              {Math.round(editor.summary().resolution)} ppi ·{' '}
              {t('design.bitDepth', {
                mode: editor.summary().mode.toUpperCase(),
                depth: editor.summary().depth,
              })}
            </p>
          </Section>
        }
      >
        {(layer) => (
          <>
            <Section title={titleOf(layer())} testId="psd-properties-layer">
              <Show when={layer().bounds}>
                {(b) => (
                  <p
                    class="text-ink-muted text-xs tabular-nums"
                    data-testid="psd-layer-bounds"
                  >
                    X {b().x} · Y {b().y} · W {b().w} · H {b().h} px
                  </p>
                )}
              </Show>
            </Section>
            <Switch>
              <Match when={layer().text}>
                {(text) => (
                  <TextSection
                    layer={layer()}
                    text={text()}
                    fonts={props.documentFonts}
                    editable={editable()}
                    onEdit={() => props.onEditText(layer().id)}
                    onChange={(next, field, done) =>
                      apply(
                        { op: 'setText', id: layer().id, text: next },
                        field,
                        done
                      )
                    }
                  />
                )}
              </Match>
              <Match when={layer().fill}>
                {(fill) => (
                  <FillSection
                    fill={fill()}
                    layer={layer()}
                    editable={editable()}
                    onFill={(next, done) =>
                      apply(
                        { op: 'setFill', id: layer().id, fill: next },
                        'fill',
                        done
                      )
                    }
                    onStroke={(stroke, done) =>
                      apply(
                        { op: 'setFill', id: layer().id, fill: fill(), stroke },
                        'stroke',
                        done
                      )
                    }
                  />
                )}
              </Match>
              <Match when={layer().adjustment}>
                {(adjustment) => (
                  <Section
                    title={ADJUSTMENT_LABELS[adjustment().type]}
                    testId="psd-properties-adjustment"
                  >
                    <AdjustmentControls
                      adjustment={adjustment()}
                      disabled={!editable()}
                      onChange={(next: Adjustment, done) =>
                        apply(
                          {
                            op: 'setAdjustment',
                            id: layer().id,
                            adjustment: next,
                          },
                          'adjustment',
                          done
                        )
                      }
                    />
                  </Section>
                )}
              </Match>
              <Match when={layer().smartObject}>
                {(object) => (
                  <Section title={t('design.smartObject')}>
                    <p class="text-ink-muted text-xs">
                      {t('design.fromStoredPixels', {
                        name: object().fileName ?? t('design.embeddedContent'),
                      })}
                    </p>
                  </Section>
                )}
              </Match>
            </Switch>
            <Show when={layer().mask}>
              {(mask) => (
                <Section title={t('design.mask')} testId="psd-properties-mask">
                  <SliderField
                    label={t('design.density')}
                    value={Math.round(mask().density * 100)}
                    min={0}
                    max={100}
                    unit="%"
                    disabled={!editable()}
                    testId="psd-mask-density"
                    onChange={(v, done) =>
                      apply(
                        { op: 'setMask', id: layer().id, density: v / 100 },
                        'density',
                        done
                      )
                    }
                  />
                  <SliderField
                    label={t('design.feather')}
                    value={mask().feather}
                    min={0}
                    max={250}
                    step={0.1}
                    unit="px"
                    disabled={!editable()}
                    testId="psd-mask-feather"
                    onChange={(v, done) =>
                      apply(
                        { op: 'setMask', id: layer().id, feather: v },
                        'feather',
                        done
                      )
                    }
                  />
                  <CheckField
                    label={t('design.enabled')}
                    checked={!mask().disabled}
                    disabled={!editable()}
                    onChange={(on) =>
                      fireAndForget(
                        editor.apply([
                          { op: 'setMask', id: layer().id, disabled: !on },
                        ]),
                        'psd-editor'
                      )
                    }
                  />
                </Section>
              )}
            </Show>
            <Show when={layer().effects}>
              {(effects) => (
                <Section
                  title={t('design.layerStyle')}
                  testId="psd-properties-effects"
                >
                  <CheckField
                    label={t('design.effectsOn')}
                    checked={effects().enabled}
                    disabled={!editable()}
                    onChange={(enabled) =>
                      fireAndForget(
                        editor.apply([
                          {
                            op: 'setEffects',
                            id: layer().id,
                            effects: { ...effects(), enabled },
                          },
                        ]),
                        'psd-editor'
                      )
                    }
                  />
                  <For
                    each={EFFECT_LISTS.filter(
                      (e) => (effects()[e.key] as unknown[]).length > 0
                    )}
                  >
                    {(entry) => (
                      <CheckField
                        label={entry.label}
                        checked={(
                          effects()[entry.key] as { enabled: boolean }[]
                        ).some((e) => e.enabled)}
                        disabled={!editable()}
                        onChange={(on) => {
                          const list = (
                            effects()[entry.key] as { enabled: boolean }[]
                          ).map((e) => ({ ...e, enabled: on }));
                          fireAndForget(
                            editor.apply([
                              {
                                op: 'setEffects',
                                id: layer().id,
                                effects: { ...effects(), [entry.key]: list },
                              },
                            ]),
                            'psd-editor'
                          );
                        }}
                      />
                    )}
                  </For>
                </Section>
              )}
            </Show>
          </>
        )}
      </Show>
    </div>
  );
}

function titleOf(layer: LayerInfo): string {
  if (layer.text) return t('design.typeLayer');
  if (layer.kind === 'shape') return t('design.shapeLayer');
  if (layer.fill) return t('design.fillLayer');
  if (layer.adjustment) return t('design.adjustmentLayer');
  if (layer.artboard) return t('design.artboard');
  if (layer.kind === 'group') return t('design.group');
  if (layer.smartObject) return t('design.smartObject');
  return layer.background ? t('design.background') : t('design.pixelLayer');
}

function TextSection(props: {
  layer: LayerInfo;
  text: TextLayer;
  fonts: string[];
  editable: boolean;
  onEdit: () => void;
  onChange: (text: TextLayer, field: string, done: boolean) => void;
}) {
  const style = (): TextStyle | undefined => leadStyle(props.text);
  const font = () => splitFont(style()?.font ?? 'Inter-Regular');
  const families = () => [
    ...new Set([...props.fonts, font().family, ...COMMON_FONTS]),
  ];
  const set = (patch: Partial<TextStyle>, field: string, done = true) =>
    props.onChange(restyle(props.text, patch), field, done);
  const align = () => props.text.paragraphs[0]?.align ?? 'left';
  const alignButton = (value: TextAlign, label: string, icon: JSX.Element) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={align() === value}
      data-testid={`psd-text-align-${value}`}
      disabled={!props.editable}
      class="flex size-7 items-center justify-center rounded-md"
      classList={{
        'bg-accent/15 text-accent': align() === value,
        'text-ink-muted hover:bg-hover hover:text-ink': align() !== value,
      }}
      onClick={() => props.onChange(realign(props.text, value), 'align', true)}
    >
      {icon}
    </button>
  );
  return (
    <Section title={t('design.character')} testId="psd-properties-text">
      <SelectField
        label={t('design.font')}
        value={font().family}
        options={families().map((f) => ({ value: f, label: f }))}
        disabled={!props.editable}
        testId="psd-text-font"
        onChange={(family) =>
          set({ font: postscriptName(family, font().style) }, 'font')
        }
      />
      <SelectField
        label={t('design.style')}
        value={STYLES.includes(font().style) ? font().style : 'Regular'}
        options={STYLES.map((s) => ({ value: s, label: designLabel(s) }))}
        disabled={!props.editable}
        testId="psd-text-style"
        onChange={(s) =>
          set({ font: postscriptName(font().family, s) }, 'style')
        }
      />
      <div class="flex items-center gap-3">
        <NumberField
          label={t('design.size')}
          value={style()?.size ?? 24}
          min={1}
          max={1296}
          step={0.1}
          unit="pt"
          narrow
          disabled={!props.editable}
          testId="psd-text-size"
          onChange={(size) => set({ size }, 'size')}
        />
        <NumberField
          label={t('design.leading')}
          value={style()?.leading ?? Math.round((style()?.size ?? 24) * 1.2)}
          min={0}
          max={5000}
          step={0.1}
          narrow
          disabled={!props.editable}
          testId="psd-text-leading"
          onChange={(leading) => set({ leading }, 'leading')}
        />
      </div>
      <SliderField
        label={t('design.tracking')}
        value={style()?.tracking ?? 0}
        min={-1000}
        max={10000}
        step={10}
        disabled={!props.editable}
        testId="psd-text-tracking"
        onChange={(tracking, done) => set({ tracking }, 'tracking', done)}
      />
      <ColorSwatch
        label={t('design.color')}
        color={style()?.color ?? { r: 0, g: 0, b: 0 }}
        disabled={!props.editable}
        testId="psd-text-color"
        onChange={(color: Rgb, done) => set({ color }, 'color', done)}
      />
      <div class="flex items-center gap-1">
        {alignButton(
          'left',
          t('design.leftAlign'),
          <TextAlignLeft class="size-4" />
        )}
        {alignButton(
          'center',
          t('design.center'),
          <TextAlignCenter class="size-4" />
        )}
        {alignButton(
          'right',
          t('design.rightAlign'),
          <TextAlignRight class="size-4" />
        )}
        <span class="flex-1" />
        <CheckField
          label={t('design.fauxBold')}
          checked={style()?.fauxBold ?? false}
          disabled={!props.editable}
          onChange={(fauxBold) => set({ fauxBold }, 'bold')}
        />
      </div>
      <div class="flex items-center gap-3">
        <CheckField
          label={t('design.italic')}
          checked={style()?.fauxItalic ?? false}
          disabled={!props.editable}
          onChange={(fauxItalic) => set({ fauxItalic }, 'italic')}
        />
        <CheckField
          label={t('design.underline')}
          checked={style()?.underline ?? false}
          disabled={!props.editable}
          onChange={(underline) => set({ underline }, 'underline')}
        />
        <CheckField
          label={t('design.strike')}
          checked={style()?.strikethrough ?? false}
          disabled={!props.editable}
          onChange={(strikethrough) => set({ strikethrough }, 'strike')}
        />
      </div>
      <Show when={props.editable}>
        <button
          type="button"
          class="self-start rounded-md border border-edge-muted px-2 py-1 text-ink text-xs hover:bg-hover"
          data-testid="psd-text-edit"
          onClick={() => props.onEdit()}
        >
          {t('design.editText')}
        </button>
      </Show>
      <Show when={props.text.warped}>
        <p class="text-ink-muted text-xs">
          {t('design.warpedTextShowsAsPhotoshop')}
        </p>
      </Show>
    </Section>
  );
}

function FillSection(props: {
  fill: Fill;
  layer: LayerInfo;
  editable: boolean;
  onFill: (fill: Fill, done: boolean) => void;
  onStroke: (stroke: LayerInfo['stroke'], done: boolean) => void;
}) {
  return (
    <>
      <Section
        title={
          props.layer.kind === 'shape'
            ? t('design.shapeFill')
            : t('design.fill')
        }
        testId="psd-properties-fill"
      >
        <SelectField
          label={t('design.type')}
          value={props.fill.type}
          options={[
            { value: 'solid', label: t('design.solidColor') },
            { value: 'gradient', label: t('design.gradient') },
            ...(props.fill.type === 'pattern'
              ? [{ value: 'pattern' as const, label: t('design.pattern') }]
              : []),
          ]}
          disabled={!props.editable}
          testId="psd-fill-type"
          onChange={(type) => {
            if (type === props.fill.type) return;
            const color =
              props.fill.type === 'solid'
                ? props.fill.color
                : props.fill.type === 'gradient'
                  ? (props.fill.gradient.colors[0]?.color ?? {
                      r: 0,
                      g: 0,
                      b: 0,
                    })
                  : { r: 0, g: 0, b: 0 };
            if (type === 'solid') props.onFill({ type: 'solid', color }, true);
            else if (type === 'gradient')
              props.onFill(
                {
                  type: 'gradient',
                  gradient: twoColorGradient(color, { r: 1, g: 1, b: 1 }),
                },
                true
              );
          }}
        />
        <Switch>
          <Match when={props.fill.type === 'solid' && props.fill}>
            {(f) => (
              <ColorSwatch
                label={t('design.color')}
                color={(f() as Extract<Fill, { type: 'solid' }>).color}
                disabled={!props.editable}
                testId="psd-fill-color"
                onChange={(color, done) =>
                  props.onFill({ type: 'solid', color }, done)
                }
              />
            )}
          </Match>
          <Match when={props.fill.type === 'gradient' && props.fill}>
            {(f) => {
              const g = () =>
                (f() as Extract<Fill, { type: 'gradient' }>).gradient;
              const set = (gradient: Gradient, done: boolean) =>
                props.onFill({ type: 'gradient', gradient }, done);
              return (
                <>
                  <ColorSwatch
                    label={t('design.from')}
                    color={endColor(g(), 'first')}
                    disabled={!props.editable}
                    testId="psd-gradient-from"
                    onChange={(c, done) =>
                      set(recolorEnd(g(), 'first', c), done)
                    }
                  />
                  <ColorSwatch
                    label={t('design.to')}
                    color={endColor(g(), 'last')}
                    disabled={!props.editable}
                    testId="psd-gradient-to"
                    onChange={(c, done) =>
                      set(recolorEnd(g(), 'last', c), done)
                    }
                  />
                  <SelectField
                    label={t('design.style')}
                    value={g().kind}
                    options={GRADIENT_KINDS}
                    disabled={!props.editable}
                    onChange={(kind) => set({ ...g(), kind }, true)}
                  />
                  <SelectField
                    label={t('design.method')}
                    value={g().method ?? 'classic'}
                    options={GRADIENT_METHODS}
                    disabled={!props.editable}
                    testId="psd-gradient-method"
                    onChange={(method) => set({ ...g(), method }, true)}
                  />
                  <SliderField
                    label={t('design.angle')}
                    value={g().angle}
                    min={-180}
                    max={180}
                    unit="°"
                    disabled={!props.editable}
                    onChange={(angle, done) => set({ ...g(), angle }, done)}
                  />
                </>
              );
            }}
          </Match>
          <Match when={props.fill.type === 'pattern'}>
            <p class="text-ink-muted text-xs">
              {t('design.patternFillKeptAsFile')}
            </p>
          </Match>
        </Switch>
      </Section>
      <Show when={props.layer.kind === 'shape'}>
        <Section title={t('design.stroke')} testId="psd-properties-stroke">
          <Show
            when={props.layer.stroke}
            fallback={
              <button
                type="button"
                class="self-start rounded-md border border-edge-muted px-2 py-1 text-ink text-xs hover:bg-hover disabled:opacity-40"
                disabled={!props.editable}
                data-testid="psd-stroke-add"
                onClick={() =>
                  props.onStroke(
                    {
                      enabled: true,
                      fillEnabled: true,
                      width: 3,
                      align: 'inside',
                      cap: 'butt',
                      join: 'miter',
                      miterLimit: 100,
                      dashes: [],
                      dashOffset: 0,
                      opacity: 1,
                      blend: 'normal',
                      fill: { type: 'solid', color: { r: 0, g: 0, b: 0 } },
                    },
                    true
                  )
                }
              >
                {t('design.addStroke')}
              </button>
            }
          >
            {(stroke) => (
              <>
                <CheckField
                  label={t('design.strokeOn')}
                  checked={stroke().enabled}
                  disabled={!props.editable}
                  onChange={(enabled) =>
                    props.onStroke({ ...stroke(), enabled }, true)
                  }
                />
                <SliderField
                  label={t('design.width')}
                  value={stroke().width}
                  min={0}
                  max={288}
                  step={0.5}
                  unit="px"
                  disabled={!props.editable}
                  testId="psd-stroke-width"
                  onChange={(width, done) =>
                    props.onStroke({ ...stroke(), width }, done)
                  }
                />
                <Show when={stroke().fill.type === 'solid' && stroke().fill}>
                  {(f) => (
                    <ColorSwatch
                      label={t('design.color')}
                      color={(f() as Extract<Fill, { type: 'solid' }>).color}
                      disabled={!props.editable}
                      onChange={(color, done) =>
                        props.onStroke(
                          { ...stroke(), fill: { type: 'solid', color } },
                          done
                        )
                      }
                    />
                  )}
                </Show>
              </>
            )}
          </Show>
        </Section>
      </Show>
    </>
  );
}
