import { ViewSkeleton } from '@app/components/view-shell/ViewSkeleton';
import { t } from '@app/lib/i18n';

/** Reviews while its code loads: the scopes sidebar and the searchable list. */
export function ReviewsViewSkeleton() {
  return (
    <ViewSkeleton.Root asidePreferenceKey="reviews">
      <ViewSkeleton.Sidebar
        title={t('nav.reviews')}
        createLabel={t('create.new')}
      />
      <ViewSkeleton.Main
        title={t('reviewsView.involving')}
        tabs={[
          t('reviewsView.open'),
          t('reviewsView.closed'),
          t('viewMenus.all'),
        ].map((tab) => `• ${tab}`)}
        controls={[1, 2, 1, `+ ${t('create.new')} ⌄`, 1]}
        searchPlaceholder={t('reviewsView.search')}
      />
    </ViewSkeleton.Root>
  );
}
