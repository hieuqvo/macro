import { ViewSkeleton } from '@app/components/view-shell/ViewSkeleton';
import { t } from '@app/lib/i18n';
import { SoupListSkeleton } from './soup-list-skeleton';

/** A soup view while its code loads: its header and soup rows, no aside. */
export function SoupViewSkeleton(props: {
  /** The saved layout's key, the same in every language. */
  preferenceKey: string;
  title: string;
  searchPlaceholder?: string;
}) {
  return (
    <ViewSkeleton.Root asidePreferenceKey={props.preferenceKey} aside={false}>
      <ViewSkeleton.Main
        title={props.title}
        controls={[1, 1]}
        searchPlaceholder={props.searchPlaceholder}
      >
        <SoupListSkeleton
          label={t('searchView.loadingView', { view: props.title })}
        />
      </ViewSkeleton.Main>
    </ViewSkeleton.Root>
  );
}

export function RecentViewSkeleton() {
  return (
    <SoupViewSkeleton
      preferenceKey={t('soupList.recent')}
      title={t('nav.recent')}
    />
  );
}

export function SearchViewSkeleton() {
  return (
    <SoupViewSkeleton
      preferenceKey={t('soupList.search')}
      title={t('nav.search')}
      searchPlaceholder={t('nav.search')}
    />
  );
}
