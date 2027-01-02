import { t } from '@app/lib/i18n';
import EmptyStateCallsGraphic from '@design/empty-state-calls.svg';
import EmptyStateDocGraphic from '@design/empty-state-doc.svg';
import { createSignal } from 'solid-js';
import { CrmListEmpty } from '../components/list-state';
import { RecordSection } from '../components/record-section';
import { useCrmContext } from '../context/crm-context';
import type { CrmRecordScope } from '../core/record';
import { RecordItemList } from './record-item-list';

const NOTE_HELP = {
  company: 'crmViews.noteCompanyHelp',
  contact: 'crmViews.noteContactHelp',
  record: 'crmViews.noteRecordHelp',
} as const;
const CALL_HELP = {
  company: 'crmViews.callCompanyHelp',
  contact: 'crmViews.callContactHelp',
  record: 'crmViews.callRecordHelp',
} as const;
const NO_REFERENCES = {
  company: 'crmViews.noReferencesCompany',
  contact: 'crmViews.noReferencesContact',
  record: 'crmViews.noReferencesRecord',
} as const;

/**
 * Documents associated with the record through its properties or references,
 * plus attachments of emails exchanged with its people.
 */
export function RecordFilesSection(props: {
  scope?: CrmRecordScope;
  onFailure?: () => void;
}) {
  const [search, setSearch] = createSignal('');
  const crm = useCrmContext();
  const files = crm.createRecordFiles(() => props.scope);
  return (
    <RecordSection
      title={t('crmViews.files')}
      search={search()}
      onSearchChange={setSearch}
      createAction={{
        label: t('crmViews.newNote'),
        onClick: () => crm.openCreateItem('notes'),
      }}
    >
      <RecordItemList
        source={files}
        label={t('crmViews.files')}
        onFailure={props.onFailure}
        search={search()}
        pending={!props.scope}
        onClearSearch={() => setSearch('')}
        emptyContent={
          <CrmListEmpty
            graphic={EmptyStateDocGraphic}
            title={t('crmViews.noFiles')}
            description={t(NOTE_HELP[props.scope?.type ?? 'record'])}
            action={{
              label: t('crmViews.newNote'),
              onClick: () => crm.openCreateItem('notes'),
            }}
          />
        }
      />
    </RecordSection>
  );
}

/**
 * Calls associated with the record: linked to it or (for a company) to one of
 * its contacts when the call ended, or referencing it in the call thread.
 */
export function RecordCallsSection(props: {
  scope?: CrmRecordScope;
  onFailure?: () => void;
}) {
  const [search, setSearch] = createSignal('');
  const crm = useCrmContext();
  const calls = crm.createRecordCalls(() => props.scope);
  return (
    <RecordSection
      title={t('crmViews.calls')}
      search={search()}
      onSearchChange={setSearch}
      createAction={{
        label: t('crmViews.newCall'),
        onClick: () => crm.openCreateItem('calls'),
      }}
    >
      <RecordItemList
        source={calls}
        label={t('crmViews.calls')}
        onFailure={props.onFailure}
        search={search()}
        pending={!props.scope}
        onClearSearch={() => setSearch('')}
        emptyContent={
          <CrmListEmpty
            graphic={EmptyStateCallsGraphic}
            title={t('crmViews.noCalls')}
            description={t(CALL_HELP[props.scope?.type ?? 'record'])}
            action={{
              label: t('crmViews.newCall'),
              onClick: () => crm.openCreateItem('calls'),
            }}
          />
        }
      />
    </RecordSection>
  );
}

/**
 * Items of any type associated with the record: what names it in a
 * Companies or Contacts property and what references it, including through a
 * company's contacts. Lives in the floating information panel.
 */
export function RecordReferencesSection(props: {
  scope?: CrmRecordScope;
  onFailure?: () => void;
}) {
  const references = useCrmContext().createRecordReferences(() => props.scope);
  return (
    <RecordItemList
      source={references}
      onFailure={props.onFailure}
      pending={!props.scope}
      empty={t(NO_REFERENCES[props.scope?.type ?? 'record'])}
      panel
    />
  );
}
