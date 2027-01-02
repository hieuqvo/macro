import { t } from '@app/lib/i18n';
import EmptyStateCompaniesGraphic from '@design/empty-state-companies.svg';
import { EmptyStatePanel } from '@ui';
import { Match, Switch } from 'solid-js';
import {
  CrmListEmpty,
  CrmListError,
  CrmListSearchEmpty,
  CrmListSkeleton,
} from '../components/list-state';
import { useCrmContext } from '../context/crm-context';
import { useCrmWorkspace } from '../context/workspace-context';
import { useCurrentTeamQuery } from './use-crm';

export function CrmEmptyState(
  props: {
    filtered?: boolean;
    onClearFilters?: () => void;
    onClearPeopleSearch?: () => void;
    onEditList?: () => void;
  } = {}
) {
  const {
    host,
    activeTab,
    peopleVisibility,
    queryFilters,
    searchText,
    setSearchText,
  } = useCrmWorkspace();
  const { openCreateCompany, openCreateContact } = useCrmContext();
  const peopleSearch = () => queryFilters.state.include.crmContactSearch;
  const teamQuery = useCurrentTeamQuery();
  const teamResolved = () => teamQuery.data !== undefined;
  const hasNoTeam = () => teamQuery.data === null;
  return (
    <Switch>
      <Match when={teamQuery.isError && !teamResolved()}>
        <CrmListError
          title={t('crmViews.settingsFailed')}
          onRetry={() => teamQuery.refetch()}
        />
      </Match>
      <Match when={!teamResolved()}>
        <CrmListSkeleton label={t('crmViews.loadingCrm')} />
      </Match>
      <Match when={hasNoTeam()}>
        <EmptyStatePanel
          centered
          topSpacerClass="grow-[0.5] basis-0 mobile:basis-0"
          graphic={EmptyStateCompaniesGraphic}
          title={t('crmViews.joinForCrm')}
          description={t('crmViews.joinHelp')}
          primaryAction={{
            label: t('crmViews.openTeamSettings'),
            onClick: () => host.openTeamSettings(),
          }}
        />
      </Match>
      <Match when={activeTab() === 'people' && !!peopleSearch()}>
        <CrmListSearchEmpty
          title={
            peopleVisibility.showRemoved()
              ? t('crmViews.noMatchingArchived')
              : t('crmViews.noMatchingPeople')
          }
          description={t('crmViews.tryNameEmail')}
          onClearSearch={props.onClearPeopleSearch}
        />
      </Match>
      <Match when={peopleVisibility.showRemoved()}>
        <CrmListEmpty
          title={
            activeTab() === 'people'
              ? t('crmViews.noArchivedPeople')
              : t('crmViews.noArchivedCompanies')
          }
        />
      </Match>
      <Match when={activeTab() === 'people' && props.filtered}>
        <CrmListEmpty
          filtered
          title={t('crmViews.noPeopleFilters')}
          description={t('crmViews.adjustFilters')}
          action={
            props.onClearFilters
              ? {
                  label: t('crmViews.clearFilters'),
                  onClick: props.onClearFilters,
                }
              : undefined
          }
        />
      </Match>
      <Match when={activeTab() === 'people'}>
        <CrmListEmpty
          title={t('crmViews.noPeople')}
          description={t('crmViews.noPeopleHelp')}
          action={{
            label: t('crmViews.addPerson'),
            onClick: () => openCreateContact(),
          }}
        />
      </Match>
      <Match when={!!searchText().trim()}>
        <CrmListSearchEmpty
          title={t('crmViews.noMatchingCompanies')}
          onClearSearch={() => setSearchText('')}
        />
      </Match>
      <Match when={props.filtered && !activeTab()?.startsWith('list:')}>
        <CrmListEmpty
          filtered
          title={t('crmViews.noCompaniesFilters')}
          description={t('crmViews.adjustFilters')}
          action={
            props.onClearFilters
              ? {
                  label: t('crmViews.clearFilters'),
                  onClick: props.onClearFilters,
                }
              : undefined
          }
        />
      </Match>
      <Match when={true}>
        <CrmListEmpty
          title={
            !activeTab() || activeTab() === 'active'
              ? t('crmViews.noCustomers')
              : activeTab()?.startsWith('list:')
                ? t('crmViews.noneInList')
                : t('crmViews.noneInView')
          }
          description={
            !activeTab() || activeTab() === 'active'
              ? t('crmViews.noCustomersHelp')
              : activeTab()?.startsWith('list:')
                ? t('crmViews.noneInListHelp')
                : t('crmViews.noneInViewHelp')
          }
          action={
            !activeTab() || activeTab() === 'active'
              ? { label: t('crm.addCompany'), onClick: openCreateCompany }
              : props.onEditList
                ? { label: t('crmViews.editList'), onClick: props.onEditList }
                : undefined
          }
        />
      </Match>
    </Switch>
  );
}
