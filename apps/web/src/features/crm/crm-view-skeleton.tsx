import { ViewSkeleton } from '@app/components/view-shell/ViewSkeleton';
import { t } from '@app/lib/i18n';
import { CrmListSkeleton } from './components/list-state';

/** Customers while its code loads: the CRM sidebar and the companies list. */
export function CrmViewSkeleton() {
  return (
    <ViewSkeleton.Root asidePreferenceKey="crm" main={{ min: 320 }}>
      <ViewSkeleton.Sidebar
        title={t('nav.customers')}
        createLabel={t('create.new')}
      />
      <ViewSkeleton.Main
        title={t('crm.companies')}
        controls={[2, t('viewMenus.people'), '+ New ⌄', 1]}
        searchPlaceholder={t('viewShell.searchCompanies')}
      >
        <CrmListSkeleton label={t('viewShell.loadingCompanies')} count={10} />
      </ViewSkeleton.Main>
    </ViewSkeleton.Root>
  );
}
