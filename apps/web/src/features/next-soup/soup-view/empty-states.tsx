import { RichMessage } from '@app/components/RichMessage';
import { DOCS_BASE } from '@app/constants/docs-links';
import type { ListView } from '@app/constants/list-views';
import {
  type CreatableName,
  useCreatableEnabled,
  useCreateAction,
} from '@app/features/command/Launcher';
import { t } from '@app/lib/i18n';
import { openNewChannelModal } from '@channel/CreateChannelModal';
import { useAddInboxFlow, useEmailLinksStatus } from '@core/email-link';
import { TOKENS } from '@core/hotkey/tokens';
import { fireAndForget } from '@core/util/fireAndForget';
import EmptyStateAiGraphic from '@design/empty-state-ai.svg';
import EmptyStateCallsGraphic from '@design/empty-state-calls.svg';
import EmptyStateChannelsGraphic from '@design/empty-state-channels.svg';
import EmptyStateDocGraphic from '@design/empty-state-doc.svg';
import EmptyStateEmailGraphic from '@design/empty-state-email.svg';
import EmptyStateFolderGraphic from '@design/empty-state-folder.svg';
import EmptyStateInboxTrayGraphic from '@design/empty-state-inbox-tray.svg';
import EmptyStateInboxZeroGraphic from '@design/empty-state-inbox-zero.svg';
import EmptyStateNoFilterMatchGraphic from '@design/empty-state-no-filter-match.svg';
import EmptyStateNoSearchMatchGraphic from '@design/empty-state-no-search-match.svg';
import EmptyStateRoutinesGraphic from '@design/empty-state-routines.svg';
import EmptyStateTasksGraphic from '@design/empty-state-tasks.svg';
import PlusIcon from '@icon/system/regular/plus.svg';
import { EmptyStatePanel, FilteredHiddenBanner } from '@ui';
import { getNormalizedKeyString } from '@ui/components/Hotkey';
import { type Component, type JSXElement, Match, Show, Switch } from 'solid-js';
import { FolderDropZone } from './FolderDropZone';
import { SearchEmptyState } from './search-empty-state';
import { useSoupView } from './soup-view-context';

type FallbackContent = {
  title: string;
  graphic?: Component<{ class?: string }>;
  description?: JSXElement;
  create?: { label: string; blockName: CreatableName };
  documentationUrl?: string;
};

/** Whether a failed request has no trustworthy local result to render. */
export function shouldShowLoadError(options: {
  hasData: boolean;
  forceEmptyState: boolean;
}): boolean {
  return !options.hasData && !options.forceEmptyState;
}

const FALLBACK_CONTENT: Partial<Record<ListView, FallbackContent>> = {
  documents: {
    get title() {
      return t('listEmpty.documentsTitle');
    },
    graphic: EmptyStateDocGraphic,
    get description() {
      return t('listEmpty.documentsDescription');
    },
    create: {
      get label() {
        return t('listEmpty.newDocument');
      },
      blockName: 'md',
    },
    documentationUrl: `${DOCS_BASE}/product/docs`,
  },
  channels: {
    get title() {
      return t('listEmpty.channelsTitle');
    },
    graphic: EmptyStateChannelsGraphic,
    get description() {
      return t('listEmpty.channelsDescription');
    },
    create: {
      get label() {
        return t('listEmpty.newChannel');
      },
      blockName: 'channel',
    },
    documentationUrl: `${DOCS_BASE}/product/channels`,
  },
  calls: {
    get title() {
      return t('listEmpty.callsTitle');
    },
    graphic: EmptyStateCallsGraphic,
    get description() {
      return t('listEmpty.callsDescription');
    },
    documentationUrl: `${DOCS_BASE}/product/calls`,
  },
};

export function EmptyState(props: {
  content?: JSXElement;
  listView?: ListView;
  search?: boolean;
  hasRefinementsFromBase?: boolean;
  hasHiddenItems?: boolean;
  onClearFilters?: () => void;
}) {
  const runCreateAction = useCreateAction();
  const emailActive = useEmailLinksStatus();
  const startAddInbox = useAddInboxFlow();
  const soup = useSoupView();
  const isCreatableEnabled = useCreatableEnabled();

  const commandMenuKey = () =>
    getNormalizedKeyString({ token: TOKENS.global.commandMenu });

  const onConnectEmail = () => {
    fireAndForget(startAddInbox(), 'add-inbox');
  };

  return (
    <Switch>
      <Match when={props.search && props.listView === 'search'}>
        <SearchEmptyState />
      </Match>

      <Match when={props.search}>
        <EmptyStatePanel
          centered
          graphic={EmptyStateNoSearchMatchGraphic}
          title={
            soup.searchText().trim().length > 0
              ? t('searchResults.noResultsFor', { query: soup.searchText() })
              : t('listEmpty.noResults')
          }
          description={t('searchResults.noResultsHint')}
          documentationUrl={`${DOCS_BASE}/product/search`}
        />
      </Match>

      <Match when={props.hasRefinementsFromBase}>
        <EmptyStatePanel
          centered
          graphic={EmptyStateNoFilterMatchGraphic}
          title={t('listEmpty.filteredTitle')}
          description={t('listEmpty.filteredDescription')}
        >
          {props.onClearFilters && (
            <FilteredHiddenBanner
              hasHiddenItems={false}
              onClearFilters={props.onClearFilters}
            />
          )}
        </EmptyStatePanel>
      </Match>

      <Match when={props.content}>{props.content}</Match>

      {/* The Reminders tab is not an email surface, so it sits above the
          connect-email gate — its empty copy is the same with or without a
          linked inbox. */}

      <Match when={props.listView === 'home' && !emailActive()}>
        <EmptyStatePanel
          graphic={EmptyStateInboxTrayGraphic}
          title={t('listEmpty.inboxEmptyTitle')}
          description={t('listEmpty.connectEmailDescription')}
          primaryAction={{
            label: t('listEmpty.connectEmail'),
            onClick: onConnectEmail,
          }}
          documentationUrl={`${DOCS_BASE}/product/home`}
        />
      </Match>

      <Match when={props.listView === 'mail' && !emailActive()}>
        <EmptyStatePanel
          graphic={EmptyStateEmailGraphic}
          title={t('listEmpty.connectEmailTitle')}
          description={t('listEmpty.connectEmailDescription')}
          primaryAction={{
            label: t('listEmpty.connectEmail'),
            onClick: onConnectEmail,
          }}
          documentationUrl={`${DOCS_BASE}/product/email`}
        />
      </Match>

      <Match when={props.listView === 'home' && emailActive()}>
        {(() => {
          // Each inbox tab filters to a different slice, so the empty copy
          // should match: Signal is the important stuff, Noise is explicitly
          // the low-priority stuff, and All spans everything.
          const tab = soup.activeTab();
          const { title, description } =
            tab === 'noise'
              ? {
                  title: t('listEmpty.noNoiseTitle'),
                  description: t('listEmpty.noNoiseDescription'),
                }
              : tab === 'all'
                ? {
                    title: t('listEmpty.inboxZeroTitle'),
                    description: t('listEmpty.inboxZeroAll'),
                  }
                : {
                    title: t('listEmpty.inboxZeroTitle'),
                    description: t('listEmpty.inboxZeroSignal'),
                  };
          return (
            <EmptyStatePanel
              graphic={EmptyStateInboxTrayGraphic}
              title={title}
              descriptionClass="whitespace-pre-line"
              description={description}
              documentationUrl={`${DOCS_BASE}/product/home`}
            />
          );
        })()}
      </Match>

      <Match when={props.listView === 'mail' && emailActive()}>
        <EmptyStatePanel
          graphic={EmptyStateInboxTrayGraphic}
          title={t('listEmpty.inboxZeroTitle')}
          description={t('listEmpty.inboxZeroMail')}
          documentationUrl={`${DOCS_BASE}/product/email`}
        />
      </Match>

      <Match when={props.listView === 'tasks'}>
        <EmptyStatePanel
          graphic={EmptyStateTasksGraphic}
          title={t('listEmpty.tasksTitle')}
          description={t('listEmpty.tasksDescription')}
          primaryAction={{
            label: t('listEmpty.newTask'),
            icon: PlusIcon,
            onClick: () => runCreateAction('task'),
          }}
          documentationUrl={`${DOCS_BASE}/product/tasks`}
        />
      </Match>

      <Match
        when={props.listView === 'agents' && soup.activeTab() === 'routines'}
      >
        <EmptyStatePanel
          graphic={EmptyStateRoutinesGraphic}
          title={t('listEmpty.routinesTitle')}
          description={t('listEmpty.routinesDescription')}
          primaryAction={{
            label: t('listEmpty.newRoutine'),
            icon: PlusIcon,
            onClick: () => runCreateAction('routine'),
          }}
          documentationUrl={`${DOCS_BASE}/product/agents`}
        />
      </Match>

      <Match
        when={props.listView === 'agents' && soup.activeTab() === 'skills'}
      >
        <EmptyStatePanel
          graphic={EmptyStateAiGraphic}
          title={t('listEmpty.skillsTitle')}
          description={t('listEmpty.skillsDescription')}
          primaryAction={{
            label: t('listEmpty.newSkill'),
            icon: PlusIcon,
            onClick: () => runCreateAction('skill'),
          }}
          documentationUrl={`${DOCS_BASE}/product/agents`}
        />
      </Match>

      <Match when={props.listView === 'agents'}>
        <EmptyStatePanel
          graphic={EmptyStateAiGraphic}
          title={t('listEmpty.agentsTitle')}
          description={t('listEmpty.agentsDescription')}
          primaryAction={{
            label: t('listEmpty.newAgent'),
            icon: PlusIcon,
            onClick: () => runCreateAction('agent'),
          }}
          documentationUrl={`${DOCS_BASE}/product/agents`}
        />
      </Match>

      <Match
        when={
          props.listView === 'folders' ||
          // The Files split (the `documents` list view) surfaces folders under
          // its own Folders tab, so honor that tab here too — otherwise it
          // would fall through to the generic "No documents" fallback.
          (props.listView === 'documents' && soup.activeTab() === 'folders')
        }
      >
        <EmptyStatePanel
          graphic={EmptyStateFolderGraphic}
          title={t('listEmpty.foldersTitle')}
          description={t('listEmpty.foldersDescription')}
          primaryAction={{
            label: t('listEmpty.newFolder'),
            icon: PlusIcon,
            onClick: () => runCreateAction('project'),
          }}
          documentationUrl={`${DOCS_BASE}/product/drive`}
        >
          <FolderDropZone />
        </EmptyStatePanel>
      </Match>

      <Match when={props.listView === 'search'}>
        <EmptyStatePanel
          centered
          graphic={EmptyStateNoSearchMatchGraphic}
          title={t('listEmpty.searchTitle')}
          description={
            <>
              {t('listEmpty.searchDescription')}
              {/* The rail opens Search directly, so point to the command menu here. */}
              <Show when={commandMenuKey()}>
                {(key) => (
                  <>
                    <br />
                    <RichMessage
                      message={t('listEmpty.searchCommandMenu')}
                      tags={{
                        key: () => (
                          <kbd class="rounded border border-edge-muted bg-inset px-1 font-sans text-xs text-ink">
                            {key()}
                          </kbd>
                        ),
                      }}
                    />
                  </>
                )}
              </Show>
            </>
          }
          documentationUrl={`${DOCS_BASE}/product/search`}
        />
      </Match>

      <Match when={true}>
        {(() => {
          const fallback = (props.listView &&
            FALLBACK_CONTENT[props.listView]) ?? {
            title: t('listEmpty.itemsTitle'),
          };
          // A gated creatable is not offered here either. Nothing else stops
          // this button: a view can be reachable while the thing it creates is
          // flagged off, and `runCreateAction` would then decline the click.
          const createAction = () => {
            const create = fallback.create;
            if (!create || !isCreatableEnabled(create.blockName)) {
              return undefined;
            }
            return {
              label: create.label,
              icon: PlusIcon,
              onClick: () => {
                if (props.listView === 'channels') {
                  openNewChannelModal();
                  return;
                }
                runCreateAction(create.blockName);
              },
            };
          };
          return (
            <EmptyStatePanel
              graphic={fallback.graphic ?? EmptyStateInboxZeroGraphic}
              title={fallback.title}
              descriptionClass="whitespace-pre-line"
              description={fallback.description}
              primaryAction={createAction()}
              documentationUrl={fallback.documentationUrl}
            />
          );
        })()}
      </Match>
    </Switch>
  );
}
