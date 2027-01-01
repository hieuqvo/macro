import { ViewSkeleton } from '@app/components/view-shell/ViewSkeleton';
import { t } from '@app/lib/i18n';
import { SoupListSkeleton } from '../next-soup/soup-view/soup-list-skeleton';

/** Email while its code loads: the inbox sidebar and the searchable list. */
export function EmailViewSkeleton() {
  return (
    <ViewSkeleton.Root asidePreferenceKey="email">
      <ViewSkeleton.Sidebar
        title={t('nav.email')}
        createLabel={t('emailList.newEmail')}
      />
      <ViewSkeleton.Main
        title={t('viewMenus.inbox')}
        tabs={['Signal', 'Noise']}
        controls={[2, 1, '+ New', 1]}
        searchPlaceholder={t('emailViews.searchEmail')}
      >
        <SoupListSkeleton label={t('emailList.loading')} />
      </ViewSkeleton.Main>
    </ViewSkeleton.Root>
  );
}
