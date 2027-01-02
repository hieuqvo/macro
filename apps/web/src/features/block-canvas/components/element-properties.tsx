import { t } from '@app/lib/i18n';
import CopyIcon from '@icon/system/regular/copy.svg';
import TextT from '@icon/system/regular/text-t.svg';
import TrashIcon from '@icon/system/regular/trash.svg';
import { Button, Input } from '@ui';
import { For, Show } from 'solid-js';
import {
  type PickedElement,
  type SourceElement,
  styleProperty,
} from '../core/artifact-source-edit';
import {
  colorToHex,
  elementLabel,
  FONT_WEIGHTS,
  firstFontFamily,
  fontFamilyValue,
  lineHeightRatio,
  pixels,
  SIZE_MODES,
  type SizeMode,
  sizeMode,
  sizeValue,
  TEXT_STYLES,
  uniformSides,
} from '../core/element-style';
import { InspectorColorField } from './inspector-color-field';
import { InspectorField } from './inspector-field';
import { InspectorNumberField } from './inspector-number-field';
import { InspectorSection } from './inspector-section';
import { InspectorSelect } from './inspector-select';
import { TEXT_ALIGNMENTS, TextAlignGroup } from './text-align-group';

const DEFAULT_FONTS = [
  'Inter',
  'Helvetica',
  'Arial',
  'Georgia',
  'Times New Roman',
  'Courier New',
  'system-ui',
  'serif',
  'sans-serif',
  'monospace',
];

/** Elements that draw a picture or a grid rather than words. */
const NOT_TEXT = new Set([
  'img',
  'svg',
  'x-icon',
  'x-shape',
  'x-connector',
  'video',
  'iframe',
  'hr',
]);

/** Attributes a component's use takes that are not its props. */
const NOT_PROPS = /^(name|style|class|id|hint-.*|data-.*)$/;

const Letter = (props: { children: string }) => (
  <span class="text-[10px] font-medium">{props.children}</span>
);

export interface ElementPropertiesProps {
  picked: PickedElement;
  source: SourceElement | undefined;
  /** Font families the deck or page loads, offered first. */
  fonts: readonly string[];
  /** Colours the source already uses. */
  colors: readonly string[];
  onStyle: (property: string, value: string | null) => void;
  onAttribute: (name: string, value: string | null) => void;
  onRetag: (tag: string) => void;
  onDuplicate: () => void;
  onRemove: () => void;
  /** Ask for a new picture for an image. */
  onReplaceImage?: () => void;
}

function SizeField(props: {
  label: string;
  letter: 'W' | 'H';
  written: string | undefined;
  computed: number | undefined;
  onChange: (value: string | null) => void;
}) {
  const mode = () => sizeMode(props.written);
  return (
    <InspectorField label={props.label}>
      <div class="grid grid-cols-2 gap-1">
        <InspectorSelect<SizeMode>
          label={t('canvas.labelMode', { label: props.label })}
          value={mode()}
          options={[...SIZE_MODES]}
          onChange={(next) => props.onChange(sizeValue(next, props.computed))}
        />
        <InspectorNumberField
          label={props.label}
          icon={<Letter>{props.letter}</Letter>}
          value={props.computed}
          min={0}
          max={20_000}
          unit="px"
          onChange={(value) => props.onChange(`${value}px`)}
        />
      </div>
    </InspectorField>
  );
}

/** The properties panel's sections for one picked element. */
export function ElementProperties(props: ElementPropertiesProps) {
  const styles = () => props.picked.styles;
  const written = (property: string) =>
    props.source ? styleProperty(props.source.style, property) : undefined;
  const isText = () =>
    !props.picked.imported && !NOT_TEXT.has(props.picked.tag);
  const fontOptions = () => {
    const current = firstFontFamily(styles()['font-family']);
    const families = [
      ...(current ? [current] : []),
      ...props.fonts,
      ...DEFAULT_FONTS,
    ];
    return [...new Set(families)].map((family) => ({
      value: family,
      label: family,
    }));
  };
  /** The named weights, plus a numbered one the element uses (320). */
  const weightOptions = () => {
    const current = styles()['font-weight'];
    if (!current || FONT_WEIGHTS.some((weight) => weight.value === current))
      return [...FONT_WEIGHTS];
    return [...FONT_WEIGHTS, { value: current, label: current }].sort(
      (a, b) => Number(a.value) - Number(b.value)
    );
  };
  const textStyleOptions = () =>
    TEXT_STYLES.some((style) => style.value === props.picked.tag)
      ? [...TEXT_STYLES]
      : [
          { value: props.picked.tag, label: elementLabel(props.picked.tag) },
          ...TEXT_STYLES,
        ];
  const componentProps = () =>
    Object.entries(props.source?.attributes ?? {}).filter(
      ([name]) => !NOT_PROPS.test(name)
    );

  return (
    <div data-slides-element-properties>
      <div class="flex h-10 items-center justify-between gap-2 border-b border-edge-muted px-3">
        <span
          class="truncate text-xs font-medium"
          data-testid="element-properties-title"
        >
          {props.picked.imported
            ? t('canvas.componentName', {
                name: props.source?.attributes.name ?? '',
              })
            : elementLabel(props.picked.tag)}
        </span>
        <Show when={props.picked.path.length > 0}>
          <div class="flex items-center">
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={t('canvas.duplicateElement')}
              tooltip={t('canvas.duplicate')}
              onClick={props.onDuplicate}
            >
              <CopyIcon class="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={t('canvas.deleteElement')}
              tooltip={t('canvas.deleteLabel')}
              onClick={props.onRemove}
            >
              <TrashIcon class="size-3.5" />
            </Button>
          </div>
        </Show>
      </div>

      <Show when={props.picked.imported}>
        <InspectorSection title={t('canvas.props')}>
          <p class="text-[10px] text-ink-muted">
            {t('canvas.componentDrawnFromAnotherFile')}
          </p>
          <For each={componentProps()}>
            {([name, value]) => (
              <InspectorField label={name}>
                <Input
                  size="sm"
                  aria-label={t('canvas.propName', { name })}
                  value={value}
                  onChange={(event) =>
                    props.onAttribute(name, event.currentTarget.value)
                  }
                />
              </InspectorField>
            )}
          </For>
          <Show when={componentProps().length === 0}>
            <p class="text-xs text-ink-muted">{t('canvas.takesNoPropsHere')}</p>
          </Show>
        </InspectorSection>
      </Show>

      <Show when={isText()}>
        <InspectorSection title={t('canvas.text')}>
          <Show when={props.source?.bound}>
            <p class="text-[10px] text-ink-muted">
              {t('canvas.itsWordsComeFromComponent')}
            </p>
          </Show>
          <Show when={props.picked.path.length > 0}>
            <InspectorField label={t('canvas.textStyle')}>
              <InspectorSelect
                label={t('canvas.textStyle')}
                value={props.picked.tag}
                options={textStyleOptions()}
                onChange={props.onRetag}
              />
            </InspectorField>
          </Show>
          <InspectorField label={t('canvas.font')}>
            <InspectorSelect
              label={t('canvas.fontFamily')}
              value={firstFontFamily(styles()['font-family'])}
              options={fontOptions()}
              onChange={(family) =>
                props.onStyle('font-family', fontFamilyValue(family))
              }
            />
          </InspectorField>
          <div class="grid grid-cols-2 gap-2">
            <InspectorField label={t('canvas.weight')}>
              <InspectorSelect
                label={t('canvas.fontWeight')}
                value={styles()['font-weight']}
                options={weightOptions()}
                onChange={(weight) => props.onStyle('font-weight', weight)}
              />
            </InspectorField>
            <InspectorField label={t('canvas.size')}>
              <InspectorNumberField
                label={t('canvas.fontSize')}
                icon={<TextT class="size-3" />}
                value={pixels(styles()['font-size'])}
                min={1}
                max={1000}
                unit="px"
                onChange={(size) => props.onStyle('font-size', `${size}px`)}
              />
            </InspectorField>
          </div>
          <InspectorField label={t('canvas.spacing')}>
            <div class="grid grid-cols-2 gap-2">
              <InspectorNumberField
                label={t('canvas.lineHeight')}
                icon={<Letter>LH</Letter>}
                value={lineHeightRatio(styles())}
                min={0.5}
                max={5}
                step={0.05}
                onChange={(ratio) =>
                  props.onStyle('line-height', String(ratio))
                }
              />
              <InspectorNumberField
                label={t('canvas.letterSpacing')}
                icon={<Letter>LS</Letter>}
                value={pixels(styles()['letter-spacing']) ?? 0}
                min={-50}
                max={100}
                step={0.1}
                unit="px"
                onChange={(spacing) =>
                  props.onStyle('letter-spacing', `${spacing}px`)
                }
              />
            </div>
          </InspectorField>
          <InspectorField label={t('canvas.color')}>
            <InspectorColorField
              canvasColors={props.colors}
              label={t('canvas.text')}
              value={colorToHex(styles().color)}
              onChange={(color) => props.onStyle('color', color)}
            />
          </InspectorField>
          <InspectorField label={t('canvas.align')}>
            <TextAlignGroup
              alignments={TEXT_ALIGNMENTS}
              value={styles()['text-align']}
              onChange={(align) => props.onStyle('text-align', align)}
            />
          </InspectorField>
        </InspectorSection>
      </Show>

      <Show when={props.picked.tag === 'img' && !props.picked.imported}>
        <InspectorSection title={t('canvas.image')}>
          <Show when={props.onReplaceImage}>
            {(replace) => (
              <Button size="sm" variant="secondary" onClick={() => replace()()}>
                {t('canvas.replaceImage')}
              </Button>
            )}
          </Show>
          <InspectorField label={t('canvas.description')}>
            <Input
              size="sm"
              aria-label={t('canvas.imageDescription')}
              value={props.source?.attributes.alt ?? ''}
              onChange={(event) =>
                props.onAttribute('alt', event.currentTarget.value || null)
              }
            />
          </InspectorField>
          <InspectorField label={t('canvas.fit')}>
            <InspectorSelect
              label={t('canvas.imageFit')}
              value={styles()['object-fit'] ?? written('object-fit') ?? 'fill'}
              options={[
                { value: 'fill', label: t('canvas.stretch') },
                { value: 'cover', label: t('canvas.fill') },
                { value: 'contain', label: t('canvas.fit') },
              ]}
              onChange={(fit) => props.onStyle('object-fit', fit)}
            />
          </InspectorField>
        </InspectorSection>
      </Show>

      <Show when={props.picked.tag === 'a' && !props.picked.imported}>
        <InspectorSection title={t('canvas.link')}>
          <InspectorField label={t('canvas.address')}>
            <Input
              size="sm"
              aria-label={t('canvas.linkAddress')}
              value={props.source?.attributes.href ?? ''}
              onChange={(event) =>
                props.onAttribute('href', event.currentTarget.value || null)
              }
            />
          </InspectorField>
        </InspectorSection>
      </Show>

      <Show when={!props.picked.imported}>
        <InspectorSection title={t('canvas.size')}>
          <SizeField
            label={t('canvas.width')}
            letter="W"
            written={written('width')}
            computed={pixels(styles().width)}
            onChange={(value) => props.onStyle('width', value)}
          />
          <SizeField
            label={t('canvas.height')}
            letter="H"
            written={written('height')}
            computed={pixels(styles().height)}
            onChange={(value) => props.onStyle('height', value)}
          />
        </InspectorSection>

        <Show when={styles().position === 'absolute'}>
          <InspectorSection title={t('canvas.position')}>
            <div class="grid grid-cols-2 gap-2">
              <InspectorNumberField
                label="X"
                icon={<Letter>X</Letter>}
                value={pixels(styles().left)}
                min={-20_000}
                max={20_000}
                unit="px"
                onChange={(x) => props.onStyle('left', `${x}px`)}
              />
              <InspectorNumberField
                label="Y"
                icon={<Letter>Y</Letter>}
                value={pixels(styles().top)}
                min={-20_000}
                max={20_000}
                unit="px"
                onChange={(y) => props.onStyle('top', `${y}px`)}
              />
            </div>
          </InspectorSection>
        </Show>

        <InspectorSection title={t('canvas.layout')}>
          <div class="grid grid-cols-2 gap-2">
            <InspectorField label={t('canvas.padding')}>
              <InspectorNumberField
                label={t('canvas.padding')}
                icon={<Letter>P</Letter>}
                value={uniformSides(styles(), 'padding')}
                min={0}
                max={2000}
                unit="px"
                onChange={(value) => props.onStyle('padding', `${value}px`)}
              />
            </InspectorField>
            <InspectorField label={t('canvas.margin')}>
              <InspectorNumberField
                label={t('canvas.margin')}
                icon={<Letter>M</Letter>}
                value={uniformSides(styles(), 'margin')}
                min={-2000}
                max={2000}
                unit="px"
                onChange={(value) => props.onStyle('margin', `${value}px`)}
              />
            </InspectorField>
          </div>
        </InspectorSection>

        <InspectorSection title={t('canvas.appearance')}>
          <InspectorField label={t('canvas.fill')}>
            <InspectorColorField
              canvasColors={props.colors}
              label={t('canvas.fill')}
              value={colorToHex(styles()['background-color'])}
              onChange={(color) => props.onStyle('background', color)}
            />
          </InspectorField>
          <div class="grid grid-cols-2 gap-2">
            <InspectorField label={t('canvas.opacity')}>
              <InspectorNumberField
                label={t('canvas.opacity')}
                icon={<Letter>%</Letter>}
                value={Math.round(Number(styles().opacity ?? 1) * 100)}
                min={0}
                max={100}
                unit="%"
                onChange={(value) =>
                  // Explicit even at full: a class may set it lower.
                  props.onStyle('opacity', String(Math.min(value, 100) / 100))
                }
              />
            </InspectorField>
            <InspectorField label={t('canvas.radius')}>
              <InspectorNumberField
                label={t('canvas.cornerRadius')}
                icon={<Letter>R</Letter>}
                value={pixels(styles()['border-top-left-radius'])}
                min={0}
                max={2000}
                unit="px"
                onChange={(value) =>
                  props.onStyle('border-radius', `${value}px`)
                }
              />
            </InspectorField>
          </div>
          <InspectorField label={t('canvas.border')}>
            <div class="grid grid-cols-[5rem_1fr] gap-2">
              <InspectorNumberField
                label={t('canvas.borderWidth')}
                icon={<Letter>B</Letter>}
                value={
                  styles()['border-top-style'] === 'none'
                    ? 0
                    : pixels(styles()['border-top-width'])
                }
                min={0}
                max={200}
                unit="px"
                onChange={(value) =>
                  props.onStyle(
                    'border',
                    value
                      ? `${value}px solid ${colorToHex(styles()['border-top-color']) ?? 'currentColor'}`
                      : 'none'
                  )
                }
              />
              <InspectorColorField
                canvasColors={props.colors}
                label={t('canvas.border')}
                value={colorToHex(styles()['border-top-color'])}
                onChange={(color) =>
                  props.onStyle(
                    'border',
                    `${Math.max(1, pixels(styles()['border-top-width']) ?? 1)}px solid ${color}`
                  )
                }
              />
            </div>
          </InspectorField>
        </InspectorSection>
      </Show>
    </div>
  );
}
