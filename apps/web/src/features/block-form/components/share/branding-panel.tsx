import { t } from '@app/lib/i18n';
import { fireAndForget } from '@core/util/fireAndForget';
import { openFilePicker } from '@core/util/upload';
import { Button, Input } from '@ui';
import { createSignal, type JSX, Show } from 'solid-js';
import { useFormContext } from '../../context/form-context';
import type { FormBranding } from '../../core/form-model';

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
const HEX_COLOR = /^#[0-9a-f]{6}$/i;

type BrandingPatch = Partial<FormBranding>;

/**
 * The logo, cover image and accent color the respond page shows, so a form
 * looks like part of its owner's business. Unset parts keep Macro's look.
 */
export function BrandingPanel(props: {
  branding: FormBranding;
  canEdit: boolean;
  pending: boolean;
  onChange: (patch: BrandingPatch, what: string) => Promise<void>;
}) {
  const context = useFormContext();
  const [uploading, setUploading] = createSignal<'logo' | 'cover'>();
  const disabled = () => !props.canEdit || props.pending || !!uploading();

  function upload(part: 'logo' | 'cover') {
    openFilePicker(
      { acceptedMimeTypes: IMAGE_TYPES, multiple: false },
      async ([file]) => {
        if (!file) return;
        setUploading(part);
        const uploaded = await context.branding.uploadImage(file);
        if (uploaded.isErr()) {
          setUploading(undefined);
          context.notify.failure(
            t('formSettings.imageFailed', { error: uploaded.error.message })
          );
          return;
        }
        await props.onChange(
          part === 'logo'
            ? { logoFileId: uploaded.value }
            : { coverFileId: uploaded.value },
          part === 'logo'
            ? t('formSettings.whatLogo')
            : t('formSettings.whatCover')
        );
        setUploading(undefined);
      }
    );
  }

  function changeAccent(value: string) {
    const accentColor = value.trim().toLowerCase();
    if (!accentColor) {
      if (props.branding.accentColor)
        fireAndForget(
          props.onChange({ accentColor: null }, t('formSettings.whatAccent')),
          'form-branding'
        );
      return;
    }
    if (!HEX_COLOR.test(accentColor)) {
      context.notify.failure(t('formSettings.enterColor'));
      return;
    }
    if (accentColor !== props.branding.accentColor)
      fireAndForget(
        props.onChange({ accentColor }, t('formSettings.whatAccent')),
        'form-branding'
      );
  }

  return (
    <div class="flex flex-col gap-4 rounded-xl border border-edge bg-surface p-4">
      <div class="flex flex-col gap-0.5">
        <h3 class="text-sm font-semibold text-ink">
          {t('formSettings.branding')}
        </h3>
        <p class="text-xs text-ink-muted">{t('formSettings.brandingHelp')}</p>
      </div>
      <BrandingRow
        label={t('formSettings.logo')}
        hint={t('formSettings.logoHelp')}
        preview={
          <Show when={props.branding.logoFileId}>
            {(logo) => (
              <img
                src={context.branding.imageUrl(logo(), 'small')}
                alt={t('formSettings.logo')}
                class="size-full object-contain"
              />
            )}
          </Show>
        }
      >
        <ImageActions
          name="logo"
          set={!!props.branding.logoFileId}
          uploading={uploading() === 'logo'}
          disabled={disabled()}
          onUpload={() => upload('logo')}
          onRemove={() =>
            fireAndForget(
              props.onChange({ logoFileId: null }, t('formSettings.whatLogo')),
              'form-branding'
            )
          }
        />
      </BrandingRow>
      <BrandingRow
        label={t('formSettings.coverImage')}
        hint={t('formSettings.coverHelp')}
        preview={
          <Show when={props.branding.coverFileId}>
            {(cover) => (
              <img
                src={context.branding.imageUrl(cover(), 'small')}
                alt={t('formSettings.cover')}
                class="size-full object-cover"
              />
            )}
          </Show>
        }
      >
        <ImageActions
          name="cover image"
          set={!!props.branding.coverFileId}
          uploading={uploading() === 'cover'}
          disabled={disabled()}
          onUpload={() => upload('cover')}
          onRemove={() =>
            fireAndForget(
              props.onChange(
                { coverFileId: null },
                t('formSettings.whatCover')
              ),
              'form-branding'
            )
          }
        />
      </BrandingRow>
      <BrandingRow
        label={t('formSettings.accentColor')}
        hint={t('formSettings.accentHelp')}
        preview={
          <input
            type="color"
            aria-label={t('formSettings.pickAccent')}
            value={props.branding.accentColor ?? '#000000'}
            disabled={disabled()}
            class="size-full border-0 bg-transparent p-0"
            onChange={(event) => changeAccent(event.currentTarget.value)}
          />
        }
      >
        <Input
          aria-label={t('formSettings.accentColor')}
          class="w-28"
          value={props.branding.accentColor ?? ''}
          placeholder={t('formSettings.default')}
          maxlength={7}
          disabled={disabled()}
          onChange={(event) => changeAccent(event.currentTarget.value)}
        />
        <Show when={props.branding.accentColor}>
          <Button
            variant="ghost"
            size="sm"
            disabled={disabled()}
            onClick={() =>
              fireAndForget(
                props.onChange(
                  { accentColor: null },
                  t('formSettings.whatAccent')
                ),
                'form-branding'
              )
            }
          >
            {t('formSettings.reset')}
          </Button>
        </Show>
      </BrandingRow>
      <Show when={!props.canEdit}>
        <p class="text-xs text-ink-muted">
          {t('formSettings.editorsBranding')}
        </p>
      </Show>
    </div>
  );
}

function BrandingRow(props: {
  label: string;
  hint: string;
  preview: JSX.Element;
  children: JSX.Element;
}) {
  return (
    <div class="flex flex-wrap items-center gap-3">
      <div class="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-edge-muted bg-input">
        {props.preview}
      </div>
      <div class="flex min-w-0 flex-1 flex-col">
        <span class="text-sm font-medium text-ink">{props.label}</span>
        <span class="text-xs text-ink-muted">{props.hint}</span>
      </div>
      <div class="flex items-center gap-2">{props.children}</div>
    </div>
  );
}

function ImageActions(props: {
  /** What the image is, for the actions' accessible names. */
  name: string;
  set: boolean;
  uploading: boolean;
  disabled: boolean;
  onUpload: () => void;
  onRemove: () => void;
}) {
  const action = () =>
    props.set ? t('formSettings.replace') : t('formSettings.upload');
  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        disabled={props.disabled}
        aria-busy={props.uploading}
        aria-label={`${action()} ${props.name}`}
        onClick={props.onUpload}
      >
        <Show when={props.uploading} fallback={action()}>
          {t('formSettings.uploading')}
        </Show>
      </Button>
      <Show when={props.set}>
        <Button
          variant="ghost"
          size="sm"
          disabled={props.disabled}
          aria-label={t('formSettings.removeNamed', { name: props.name })}
          onClick={props.onRemove}
        >
          {t('formSettings.remove')}
        </Button>
      </Show>
    </>
  );
}
