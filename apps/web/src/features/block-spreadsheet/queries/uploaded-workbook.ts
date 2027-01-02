import { t } from '@app/lib/i18n';
import { throwOnErr } from '@core/util/result';
import { fetchPresignedBlobWithProgress } from '@service-storage/util/fetchPresigned';
import { getPresignedUrl } from '@service-storage/util/presignedUrl';
import { decodeCsv } from '../core/uploaded-workbook';
import { CSV_MAX_BYTES } from '../core/workbook-file-types';
import { uploadedWorkbookKeys } from './keys';

/** Cache by immutable file version; a failed/cancelled import never writes a doc. */
export function uploadedWorkbookQuery(args: {
  id: string;
  version: number;
  fileType: string;
}) {
  return {
    queryKey: uploadedWorkbookKeys.file(args.id, args.version, args.fileType)
      .queryKey,
    staleTime: Infinity,
    gcTime: 60_000,
    retry: false,
    queryFn: async ({ signal }: { signal: AbortSignal }) => {
      if (args.fileType.toLowerCase() !== 'csv') {
        throw new Error(t('sheet.csvOnly'));
      }
      const url = await getPresignedUrl({
        documentId: args.id,
        versionId: args.version,
      });
      signal.throwIfAborted();
      const blob = await throwOnErr(() =>
        fetchPresignedBlobWithProgress(url, () => {}, { signal }, CSV_MAX_BYTES)
      );
      if (!blob) throw new Error(t('sheet.emptyFile'));
      if (blob.size > CSV_MAX_BYTES)
        throw new Error(
          t('sheet.csvLimit', { size: CSV_MAX_BYTES / 1024 / 1024 })
        );
      if (signal.aborted) throw new Error('Import cancelled.');
      return decodeCsv(await blob.text());
    },
  };
}
