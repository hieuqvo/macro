import { ViewSkeleton } from '@app/components/view-shell/ViewSkeleton';
import { SoupListSkeleton } from '@app/features/next-soup/soup-view/soup-list-skeleton';
import { t } from '@app/lib/i18n';

/** Calls while its code loads: the calls sidebar and the call list. */
export function CallsViewSkeleton() {
  return (
    <ViewSkeleton.Root asidePreferenceKey="calls">
      <ViewSkeleton.Sidebar title={t('nav.calls')} />
      <ViewSkeleton.Main title={t('nav.calls')} controls={[1, 1]}>
        <SoupListSkeleton label={t('viewShell.loadingCalls')} />
      </ViewSkeleton.Main>
    </ViewSkeleton.Root>
  );
}
