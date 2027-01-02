/**
 * The Picture Format contextual tab, shown while pictures are selected:
 * Corrections, Color, and Transparency galleries previewing the picture
 * itself, Change and Reset Picture, Picture Border and Effects, Arrange,
 * and Crop (crop mode, Crop to Shape, Aspect Ratio, Fill, Fit) with the
 * picture's size.
 */

import { t } from '@app/lib/i18n';
import {
  PopoverItem,
  RibbonCaption,
  RibbonGroup,
  RibbonPopover,
  RibbonStack,
  RibbonTextButton,
  SizeFields,
} from '@core/component/OfficeRibbon/controls';
import type { PictureRecolor, ShapeOutline } from '@core/pptx-engine/types';
import { fireAndForget } from '@core/util/fireAndForget';
import ArrowCounterClockwise from '@icon/system/regular/arrow-counter-clockwise.svg';
import ArrowDown from '@icon/system/regular/arrow-down.svg';
import ArrowUp from '@icon/system/regular/arrow-up.svg';
import CaretDown from '@icon/system/regular/caret-down.svg';
import Checkerboard from '@icon/system/regular/checkerboard.svg';
import CropIcon from '@icon/system/regular/crop.svg';
import ImagesIcon from '@icon/system/regular/images.svg';
import Palette from '@icon/system/regular/palette.svg';
import PenNib from '@icon/system/regular/pen-nib.svg';
import Stack from '@icon/system/regular/stack.svg';
import Sun from '@icon/system/regular/sun.svg';
import TextAlignLeft from '@icon/system/regular/text-align-left.svg';
import { Popover } from '@kobalte/core/popover';
import { cn } from '@ui';
import { Button } from '@ui/components/Button';
import { createSignal, For, type JSX, onMount, Show } from 'solid-js';
import { deckLabel } from '../../core/deck-text';
import {
  ASPECT_RATIOS,
  CORRECTION_STEPS,
  correctionKey,
  lookOf,
  NO_CROP,
  type PictureLook,
  RECOLOR_ROWS,
  recolorKey,
  resolveRecolor,
  signedPercent,
  TRANSPARENCY_STEPS,
} from '../../core/picture';
import type { CropMode } from '../../primitives/create-crop-mode';
import type { PictureImages } from '../../primitives/create-picture-images';
import { CHECKERBOARD, PicturePreview } from '../picture-preview';
import { ColorPicker } from './color-picker';
import {
  FlyoutMenu,
  GalleryHeading,
  GalleryTile,
  ShapeEffectsMenu,
} from './effects-menu';
import { ArrangeMenu, OutlineMenu } from './home-tab';
import { useRibbon } from './ribbon';
import { ShapeGallery } from './shape-gallery';

/** The picture galleries preview: the first selected one. */
/** A brightness or contrast step, marked when it changes nothing. */
const stepLabel = (step: number) =>
  step === 0
    ? t('deckText.normal', { value: signedPercent(step) })
    : signedPercent(step);

function usePicture() {
  const env = useRibbon();
  return () => env.selection().find((s) => s.kind === 'picture');
}

/** Loads a picture's original image once the gallery showing it opens. */
function useImage(
  images: PictureImages,
  shape: () => ShapeOutline | undefined
) {
  const [image, setImage] = createSignal<HTMLImageElement | null>();
  const load = async () => {
    const s = shape();
    setImage(s ? ((await images.load(s.id))?.image ?? null) : null);
  };
  onMount(() => fireAndForget(load(), 'pptx-editor'));
  return image;
}

/** A tile previewing the picture with a look. */
function PictureTile(props: {
  picture: ShapeOutline;
  image: HTMLImageElement | null | undefined;
  look: PictureLook;
  label: string;
  testId: string;
  active: boolean;
  size: number;
  checker?: boolean;
  onClick: () => void;
}) {
  return (
    <GalleryTile
      label={props.label}
      testId={props.testId}
      active={props.active}
      size={props.size}
      onClick={props.onClick}
    >
      <PicturePreview
        image={props.image}
        crop={props.picture.picture?.crop ?? NO_CROP}
        look={props.look}
        aspect={props.picture.w / Math.max(1, props.picture.h)}
        width={props.size - 6}
        height={props.size - 6}
        style={props.checker ? CHECKERBOARD : undefined}
      />
    </GalleryTile>
  );
}

const near = (a: number | undefined, b: number) =>
  Math.abs((a ?? 0) - b) < 0.005;

/** Corrections: PowerPoint's 5 × 5 Brightness/Contrast grid. */
function CorrectionsGallery(props: {
  picture: ShapeOutline;
  images: PictureImages;
  close: () => void;
}) {
  const env = useRibbon();
  const image = useImage(props.images, () => props.picture);
  const look = (brightness: number, contrast: number): PictureLook => ({
    ...lookOf(props.picture.picture, env.deck()?.themeColors ?? []),
    brightness,
    contrast,
    transparency: 0,
  });
  return (
    <div class="flex flex-col" data-testid="pptx-picture-corrections-gallery">
      <GalleryHeading>{t('deck.brightnessContrast')}</GalleryHeading>
      <div class="grid grid-cols-5 gap-1">
        <For each={CORRECTION_STEPS}>
          {(contrast) => (
            <For each={CORRECTION_STEPS}>
              {(brightness) => (
                <PictureTile
                  picture={props.picture}
                  image={image()}
                  look={look(brightness, contrast)}
                  size={64}
                  label={t('deckText.correction', {
                    brightness: stepLabel(brightness),
                    contrast: stepLabel(contrast),
                  })}
                  testId={`pptx-picture-correction-${correctionKey(brightness, contrast)}`}
                  active={
                    near(props.picture.picture?.brightness, brightness) &&
                    near(props.picture.picture?.contrast, contrast)
                  }
                  onClick={() => {
                    props.close();
                    fireAndForget(
                      env.commands.formatPicture({ brightness, contrast }),
                      'pptx-editor'
                    );
                  }}
                />
              )}
            </For>
          )}
        </For>
      </div>
      <div class="mt-1.5 flex flex-col border-edge-muted border-t pt-1">
        <PopoverItem
          label={t('deck.resetCorrections')}
          testId="pptx-picture-corrections-reset"
          icon={<ArrowCounterClockwise />}
          onClick={() => {
            props.close();
            fireAndForget(
              env.commands.formatPicture({ brightness: 0, contrast: 0 }),
              'pptx-editor'
            );
          }}
        />
        <PopoverItem
          label={t('deck.pictureCorrectionsOptions')}
          onClick={() => {
            props.close();
            env.openFormatPane('picture');
          }}
        />
      </div>
    </div>
  );
}

/** Color: the Recolor gallery (presets, dark and light variations). */
function ColorGallery(props: {
  picture: ShapeOutline;
  images: PictureImages;
  close: () => void;
}) {
  const env = useRibbon();
  const image = useImage(props.images, () => props.picture);
  const [more, setMore] = createSignal(false);
  const theme = () => env.deck()?.themeColors ?? [];
  const look = (recolor: PictureRecolor): PictureLook => ({
    ...lookOf(props.picture.picture, theme()),
    recolor: resolveRecolor(recolor, theme()),
    transparency: 0,
  });
  const pick = (recolor: PictureRecolor) => {
    props.close();
    fireAndForget(env.commands.formatPicture({ recolor }), 'pptx-editor');
  };
  return (
    <div class="flex flex-col" data-testid="pptx-picture-color-gallery">
      <For each={RECOLOR_ROWS}>
        {(row, i) => (
          <>
            <Show when={i() === 0}>
              <GalleryHeading>{t('deck.recolor')}</GalleryHeading>
            </Show>
            <div class="mb-1 grid grid-cols-7 gap-1">
              <For each={row.presets}>
                {(preset) => (
                  <PictureTile
                    picture={props.picture}
                    image={image()}
                    look={look(preset.value)}
                    size={52}
                    label={deckLabel(preset.label)}
                    testId={`pptx-picture-recolor-${recolorKey(preset.value)}`}
                    active={
                      (props.picture.picture?.recolor ?? 'none') ===
                      preset.value
                    }
                    onClick={() => pick(preset.value)}
                  />
                )}
              </For>
            </div>
          </>
        )}
      </For>
      <div class="mt-0.5 flex flex-col border-edge-muted border-t pt-1">
        <PopoverItem
          label={t('deck.moreVariations')}
          hint="›"
          icon={
            <span class="block size-3.5 rounded-full bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)]" />
          }
          testId="pptx-picture-recolor-more"
          onClick={() => setMore((m) => !m)}
        />
        <Show when={more()}>
          <div class="px-1 pb-1">
            <ColorPicker
              themeGrid={env.themeGrid()}
              standard={env.standardColors}
              onPick={(v) => v && pick(`duotone:${v}`)}
            />
          </div>
        </Show>
        <PopoverItem
          label={t('deck.pictureColorOptions')}
          onClick={() => {
            props.close();
            env.openFormatPane('picture');
          }}
        />
      </div>
    </div>
  );
}

/** Transparency: 0% to 95%, previewed over a checkerboard. */
function TransparencyGallery(props: {
  picture: ShapeOutline;
  images: PictureImages;
  close: () => void;
}) {
  const env = useRibbon();
  const image = useImage(props.images, () => props.picture);
  return (
    <div class="flex flex-col" data-testid="pptx-picture-transparency-gallery">
      <div class="grid grid-cols-7 gap-1">
        <For each={TRANSPARENCY_STEPS}>
          {(transparency) => (
            <PictureTile
              picture={props.picture}
              image={image()}
              look={{
                ...lookOf(props.picture.picture, env.deck()?.themeColors ?? []),
                transparency,
              }}
              size={56}
              checker
              label={t('leftovers.transparencyPercentPercent', {
                percent: Math.round(transparency * 100),
              })}
              testId={`pptx-picture-transparency-${Math.round(transparency * 100)}`}
              active={near(props.picture.picture?.transparency, transparency)}
              onClick={() => {
                props.close();
                fireAndForget(
                  env.commands.formatPicture({ transparency }),
                  'pptx-editor'
                );
              }}
            />
          )}
        </For>
      </div>
      <div class="mt-1.5 border-edge-muted border-t pt-1">
        <PopoverItem
          label={t('deck.pictureTransparencyOptions')}
          onClick={() => {
            props.close();
            env.openFormatPane('picture');
          }}
        />
      </div>
    </div>
  );
}

/** A gallery button that opens with the selected picture. */
function PictureGalleryMenu(props: {
  label: string;
  text: string;
  icon: JSX.Element;
  testId: string;
  children: (picture: ShapeOutline, close: () => void) => JSX.Element;
}) {
  const env = useRibbon();
  const picture = usePicture();
  return (
    <RibbonPopover
      large
      label={props.label}
      text={props.text}
      icon={props.icon}
      testId={props.testId}
      disabled={env.readonly() || !picture()}
    >
      {(close) => (
        <Show when={picture()}>{(p) => props.children(p(), close)}</Show>
      )}
    </RibbonPopover>
  );
}

/**
 * The Crop split button: the upper part toggles crop mode, the arrow opens
 * Crop to Shape, Aspect Ratio, Fill, and Fit.
 */
function CropButton(props: { crop: CropMode }) {
  const env = useRibbon();
  const c = env.commands;
  const [open, setOpen] = createSignal(false);
  const disabled = () =>
    env.readonly() || !env.selection().some((s) => s.kind === 'picture');
  const run = (fn: () => unknown) => () => {
    setOpen(false);
    fn();
  };
  const aspect = (w: number, h: number) =>
    run(async () => {
      await c.cropToAspect(w / h);
      await props.crop.enter();
    });
  return (
    <div
      class="flex h-7 items-center rounded-md"
      classList={{ 'bg-accent-bg text-accent': props.crop.active() }}
      data-pptx-crop-toggle
    >
      <Button
        aria-label={t('deck.crop')}
        variant="ghost"
        size="sm"
        class={cn(
          'h-7 min-h-0 gap-1 rounded-r-none rounded-l-md px-1.5 text-xs',
          props.crop.active() && 'text-accent'
        )}
        tooltip={t('deck.cropDragBlackHandlesEnter')}
        aria-pressed={props.crop.active()}
        disabled={disabled()}
        data-testid="pptx-picture-crop"
        onClick={() => fireAndForget(props.crop.toggle(), 'pptx-editor')}
      >
        <CropIcon class="size-3.5" />
        <RibbonCaption>{t('deck.crop')}</RibbonCaption>
      </Button>
      <Popover
        open={open()}
        onOpenChange={setOpen}
        placement="bottom-start"
        gutter={4}
      >
        <Popover.Trigger
          aria-label={t('deck.cropOptions')}
          as={Button}
          variant="ghost"
          size="sm"
          class="h-7 min-h-0 rounded-r-md rounded-l-none px-0.5"
          tooltip={t('deck.cropShapeAspectRatioFill')}
          disabled={disabled()}
          data-testid="pptx-picture-crop-menu"
        >
          <CaretDown class="size-2.5 opacity-60" />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            aria-label={t('deck.cropOptions')}
            data-ribbon-menu
            class="menu-surface z-action-menu p-2 text-xs outline-none"
            onCloseAutoFocus={(e) => e.preventDefault()}
          >
            <div class="flex min-w-44 flex-col">
              <PopoverItem
                label={t('deck.crop')}
                icon={<CropIcon />}
                testId="pptx-crop-start"
                onClick={run(() =>
                  fireAndForget(props.crop.enter(), 'pptx-editor')
                )}
              />
              <FlyoutMenu
                items={[
                  {
                    id: 'shape',
                    label: t('deck.cropToShape'),
                    testId: 'pptx-crop-to-shape',
                    content: () => (
                      <ShapeGallery
                        load={env.presetPaths}
                        categories={[
                          'Rectangles',
                          'Basic shapes',
                          'Block arrows',
                          'Flowchart',
                          'Stars and banners',
                          'Callouts',
                        ]}
                        onPick={(preset) => {
                          setOpen(false);
                          fireAndForget(c.setGeometry(preset), 'pptx-editor');
                        }}
                      />
                    ),
                  },
                  {
                    id: 'aspect',
                    label: t('deck.aspectRatio'),
                    testId: 'pptx-crop-aspect',
                    content: () => (
                      <div class="flex min-w-32 flex-col">
                        <For each={ASPECT_RATIOS}>
                          {(group) => (
                            <>
                              <GalleryHeading>{group.group}</GalleryHeading>
                              <For each={group.ratios}>
                                {(r) => (
                                  <PopoverItem
                                    label={deckLabel(r.label)}
                                    testId={`pptx-crop-aspect-${r.w}x${r.h}`}
                                    onClick={aspect(r.w, r.h)}
                                  />
                                )}
                              </For>
                            </>
                          )}
                        </For>
                      </div>
                    ),
                  },
                ]}
              />
              <PopoverItem
                label={t('deck.fill')}
                testId="pptx-crop-fill"
                onClick={run(() =>
                  fireAndForget(c.fitPictures('fill'), 'pptx-editor')
                )}
              />
              <PopoverItem
                label={t('deck.fit')}
                testId="pptx-crop-fit"
                onClick={run(() =>
                  fireAndForget(c.fitPictures('fit'), 'pptx-editor')
                )}
              />
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover>
    </div>
  );
}

export function PictureFormatTab(props: {
  images: PictureImages;
  crop: CropMode;
  /** Opens the file picker for Change Picture. */
  onChangePicture: () => void;
}) {
  const env = useRibbon();
  const c = env.commands;
  const ro = () => env.readonly();
  const one = () =>
    env.selection().length === 1 ? env.selection()[0] : undefined;
  const size = () => {
    const s = one();
    return s ? { w: s.w, h: s.h } : undefined;
  };
  return (
    <>
      <RibbonGroup label={t('deck.adjust')}>
        <PictureGalleryMenu
          label={t('deck.correctionsBrightnessAndContrast')}
          text={t('deck.corrections')}
          icon={<Sun class="size-3.5" />}
          testId="pptx-picture-corrections"
        >
          {(p, close) => (
            <CorrectionsGallery
              picture={p}
              images={props.images}
              close={close}
            />
          )}
        </PictureGalleryMenu>
        <PictureGalleryMenu
          label={t('deck.colorRecolorThePicture')}
          text={t('deck.color')}
          icon={<Palette class="size-3.5" />}
          testId="pptx-picture-color"
        >
          {(p, close) => (
            <ColorGallery picture={p} images={props.images} close={close} />
          )}
        </PictureGalleryMenu>
        <PictureGalleryMenu
          label={t('deck.transparency')}
          text={t('deck.transparency')}
          icon={<Checkerboard class="size-3.5" />}
          testId="pptx-picture-transparency"
        >
          {(p, close) => (
            <TransparencyGallery
              picture={p}
              images={props.images}
              close={close}
            />
          )}
        </PictureGalleryMenu>
        <RibbonStack>
          <RibbonTextButton
            aria-label={t('deck.changePicture2')}
            tooltip={t('deck.changePictureKeepSizeFormat')}
            disabled={ro() || one()?.kind !== 'picture'}
            data-testid="pptx-picture-change"
            onClick={props.onChangePicture}
          >
            <ImagesIcon />
            {t('deck.changePicture3')}
          </RibbonTextButton>
          <RibbonPopover
            label={t('deck.resetPicture')}
            text={t('deck.resetPicture2')}
            icon={<ArrowCounterClockwise />}
            disabled={ro()}
            testId="pptx-picture-reset"
          >
            {(close) => (
              <div class="flex min-w-52 flex-col">
                <PopoverItem
                  label={t('deck.resetPicture2')}
                  hint="keeps the crop"
                  testId="pptx-picture-reset-picture"
                  onClick={() => {
                    close();
                    fireAndForget(c.resetPictures(false), 'pptx-editor');
                  }}
                />
                <PopoverItem
                  label={t('deck.resetPictureAndSize')}
                  testId="pptx-picture-reset-size"
                  onClick={() => {
                    close();
                    fireAndForget(c.resetPictures(true), 'pptx-editor');
                  }}
                />
              </div>
            )}
          </RibbonPopover>
        </RibbonStack>
      </RibbonGroup>
      <RibbonGroup
        label={t('deck.pictureStyles')}
        launcher={() => env.openFormatPane('picture')}
      >
        <RibbonStack>
          <RibbonPopover
            label={t('deck.pictureBorder')}
            text={t('deck.pictureBorder2')}
            icon={<PenNib />}
            disabled={ro()}
            testId="pptx-picture-border"
          >
            {(close) => <OutlineMenu close={close} />}
          </RibbonPopover>
          <ShapeEffectsMenu
            label={t('deck.pictureEffects')}
            text={t('deck.pictureEffects2')}
            testId="pptx-picture-effects"
          />
        </RibbonStack>
      </RibbonGroup>
      <RibbonGroup label={t('deck.accessibility')}>
        <RibbonTextButton
          large
          aria-label={t('deck.altText')}
          disabled={ro()}
          onClick={() => env.openFormatPane('size')}
        >
          <TextAlignLeft />
          {t('deck.altText2')}
        </RibbonTextButton>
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
        <CropButton crop={props.crop} />
        <SizeFields
          height={size()?.h}
          width={size()?.w}
          disabled={ro() || !one()}
          heightLabel={t('deck.pictureHeight')}
          widthLabel={t('deck.pictureWidth')}
          heightTestId="pptx-picture-height"
          widthTestId="pptx-picture-width"
          onHeight={(h) => {
            const s = size();
            // Pictures keep their aspect ratio, as in PowerPoint.
            c.resize(s && s.h > 0 ? { h, w: (s.w * h) / s.h } : { h });
          }}
          onWidth={(w) => {
            const s = size();
            c.resize(s && s.w > 0 ? { w, h: (s.h * w) / s.w } : { w });
          }}
        />
      </RibbonGroup>
    </>
  );
}
