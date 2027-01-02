import { RichMessage } from '@app/components/RichMessage';
import { t } from '@app/lib/i18n';
import ShareFat from '@icon/share.svg';
import DownloadSimple from '@icon/system/regular/download-simple.svg';
import { Button, Spinner } from '@ui';
import { Show } from 'solid-js';

export function UnknownContent(props: {
  fileName: string;
  /** Set while a legacy Office file is being upgraded, e.g. "PowerPoint presentation". */
  convertingTo?: string;
  onShare: () => void;
  onDownload: () => void;
}) {
  return (
    <div class="flex h-full flex-col items-center justify-center">
      <div class="mx-4 flex w-fit flex-col items-center justify-center gap-4 p-4">
        <Show
          when={props.convertingTo}
          fallback={
            <div class="text-center text-lg">
              <RichMessage
                message={t('fileFallback.noPreview', { name: props.fileName })}
                tags={{
                  file: (text) => <span class="text-ink-muted">{text}</span>,
                }}
              />
            </div>
          }
        >
          {(convertingTo) => (
            <div
              class="flex flex-col items-center gap-2 text-center text-lg"
              data-testid="legacy-office-converting"
            >
              <Spinner decorative />
              <div>
                <RichMessage
                  message={t('fileFallback.converting', {
                    name: props.fileName,
                    kind: convertingTo(),
                  })}
                  tags={{
                    file: (text) => <span class="text-ink-muted">{text}</span>,
                  }}
                />
              </div>
            </div>
          )}
        </Show>

        <div class="flex flex-row items-center gap-2">
          <Button variant="primary" onClick={props.onShare}>
            <ShareFat class="size-4" /> {t('fileFallback.share')}
          </Button>

          <Button variant="primary" onClick={props.onDownload}>
            <DownloadSimple class="size-4" /> {t('fileFallback.download')}
          </Button>
        </div>
      </div>
    </div>
  );
}
