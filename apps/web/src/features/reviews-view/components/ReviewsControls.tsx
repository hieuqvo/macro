import {
  type ListControlOption,
  ListFilterDropdown,
  type ListFilterGroup,
  ListSortDropdown,
  MobileFilterDrawer,
  useViewControlHotkeys,
} from '@app/components/view-shell';
import { t } from '@app/lib/i18n';
import { PrOriginIcon, PrPriorityIcon } from '@block-pr/component/PrLinks';
import {
  PR_PRIORITY_IDS,
  PR_PRIORITY_LABELS,
  type PrLinkKind,
} from '@block-pr/data/pr-links';
import { PR_ORIGIN_LABELS, PR_ORIGIN_TOOLS } from '@block-pr/data/pr-origin';
import { HeaderActionGroup } from '@components/app/HeaderActionGroup';
import { MobileDrawer } from '@components/app/mobile/MobileDrawer';
import { useSplitPanelOrThrow } from '@components/app/split-layout/layoutUtils';
import BoardIcon from '@icon/system/regular/kanban.svg';
import ListIcon from '@icon/system/regular/list-bullets.svg';
import { Accordion } from '@kobalte/core/accordion';
import { ButtonGroup } from '@ui';
import { createSignal, For } from 'solid-js';
import { UNKNOWN_ORIGIN } from '../reviews-filter';
import type {
  ReviewsFilterId,
  ReviewsFilterSelection,
  ReviewsLayout,
  ReviewsReviewFilterId,
  ReviewsSortId,
  ReviewsStatusFilterId,
} from '../reviews-types';

export type ReviewsControlProps = {
  sort: ReviewsSortId;
  onSortChange: (sort: ReviewsSortId) => void;
  repositories: ListControlOption<string>[];
  authors: ListControlOption<string>[];
  assignees: ListControlOption<string>[];
  labels: ListControlOption<string>[];
  /** Offers the review filters that match the viewer's GitHub user id. */
  hasGithubIdentity: boolean;
  /** Leaves out Status, for layouts that lay pull requests out by status. */
  hideStatus?: boolean;
  selected: ReviewsFilterSelection;
  onFilterChange: (
    group: ReviewsFilterId,
    id: string,
    selected: boolean
  ) => void;
  onClearFilters: () => void;
};

const SORT_OPTIONS: ListControlOption<ReviewsSortId>[] = [
  {
    id: 'priority',
    get label() {
      return t('viewMenus.priority');
    },
  },
  {
    id: 'recently_updated',
    get label() {
      return t('reviewsView.recentlyUpdated');
    },
  },
  {
    id: 'least_recently_updated',
    get label() {
      return t('reviewsView.leastRecentlyUpdated');
    },
  },
  {
    id: 'newest',
    get label() {
      return t('reviewsView.newest');
    },
  },
  {
    id: 'oldest',
    get label() {
      return t('reviewsView.oldest');
    },
  },
];

const STATUS_OPTIONS: ListControlOption<ReviewsStatusFilterId>[] = [
  {
    id: 'open',
    get label() {
      return t('reviewsView.open');
    },
  },
  {
    id: 'closed',
    get label() {
      return t('reviewsView.closed');
    },
  },
  {
    id: 'merged',
    get label() {
      return t('reviewsView.merged');
    },
  },
];

const REVIEW_OPTIONS: ListControlOption<ReviewsReviewFilterId>[] = [
  {
    id: 'reviewed_by_me',
    get label() {
      return t('reviewsView.reviewedByYou');
    },
  },
  {
    id: 'not_reviewed_by_me',
    get label() {
      return t('reviewsView.notReviewedByYou');
    },
  },
  {
    id: 'awaiting_my_review',
    get label() {
      return t('reviewsView.awaitingYou');
    },
  },
];

const PRIORITY_OPTIONS: ListControlOption<string>[] = PR_PRIORITY_IDS.map(
  (id) => ({
    id,
    get label() {
      return PR_PRIORITY_LABELS[id];
    },
    icon: () => <PrPriorityIcon priority={id} />,
  })
);

const ORIGIN_OPTIONS: ListControlOption<string>[] = [
  ...PR_ORIGIN_TOOLS.map((tool) => ({
    id: tool,
    label: PR_ORIGIN_LABELS[tool],
    icon: () => <PrOriginIcon tool={tool} class="size-4" />,
  })),
  {
    id: UNKNOWN_ORIGIN,
    get label() {
      return t('reviewsView.unknownOrigin');
    },
  },
];

const LINKED_OPTIONS: ListControlOption<string>[] = [
  {
    id: 'agent',
    get label() {
      return t('reviewsView.linkedSession');
    },
  },
  {
    id: 'ticket',
    get label() {
      return t('reviewsView.linkedTicket');
    },
  },
  {
    id: 'customer',
    get label() {
      return t('reviewsView.linkedCustomer');
    },
  },
  {
    id: 'channel',
    get label() {
      return t('reviewsView.linkedChannel');
    },
  },
] satisfies ListControlOption<PrLinkKind>[];

function filterGroups(
  props: ReviewsControlProps
): ListFilterGroup<ReviewsFilterId, string>[] {
  return [
    ...(props.hideStatus
      ? []
      : [
          {
            id: 'status' as const,
            label: t('reviewsView.statusFilter'),
            options: STATUS_OPTIONS,
          },
        ]),
    {
      id: 'priority',
      label: t('viewMenus.priority'),
      options: PRIORITY_OPTIONS,
    },
    { id: 'linked', label: t('reviewsView.linkedTo'), options: LINKED_OPTIONS },
    {
      id: 'origin',
      label: t('reviewsView.startedFrom'),
      options: ORIGIN_OPTIONS,
    },
    {
      id: 'repository',
      label: t('reviewsView.repository'),
      options: props.repositories,
      searchPlaceholder: t('reviewsView.searchRepositories'),
    },
    {
      id: 'author',
      label: t('reviewsView.author'),
      options: props.authors,
      searchPlaceholder: t('reviewsView.searchAuthors'),
    },
    {
      id: 'assignee',
      label: t('reviewsView.assignee'),
      options: props.assignees,
      searchPlaceholder: t('reviewsView.searchAssignees'),
    },
    {
      id: 'label',
      label: t('reviewsView.label'),
      options: props.labels,
      searchPlaceholder: t('reviewsView.searchLabels'),
    },
    ...(props.hasGithubIdentity
      ? [
          {
            id: 'review' as const,
            label: t('nav.reviews'),
            options: REVIEW_OPTIONS,
          },
        ]
      : []),
  ];
}

function isSelected(
  props: ReviewsControlProps,
  group: ReviewsFilterId,
  id: string
) {
  return props.selected[group].includes(id);
}

export const activeReviewsFilterCount = (selected: ReviewsFilterSelection) =>
  Object.values(selected).reduce((count, ids) => count + ids.length, 0);

export function ReviewsControls(
  props: ReviewsControlProps & {
    layout: ReviewsLayout;
    onLayoutChange: (layout: ReviewsLayout) => void;
  }
) {
  const panel = useSplitPanelOrThrow();
  const [openMenu, setOpenMenu] = createSignal<'filters' | 'sort'>();
  let filterTrigger: HTMLButtonElement | undefined;
  let sortTrigger: HTMLButtonElement | undefined;

  const handleMenuOpenChange =
    (menu: 'filters' | 'sort') => (open: boolean) => {
      setOpenMenu((current) =>
        open ? menu : current === menu ? undefined : current
      );
    };

  useViewControlHotkeys({
    scopeId: panel.splitHotkeyScope,
    enabled: panel.isPanelActive,
    filter: {
      description: () => t('reviewsView.filterPullRequests'),
      run: () => {
        if (!filterTrigger) return false;
        setOpenMenu('filters');
        return true;
      },
    },
    sort: {
      description: () => t('reviewsView.sortPullRequests'),
      run: () => {
        if (!sortTrigger) return false;
        setOpenMenu('sort');
        return true;
      },
    },
  });

  const activeCount = () => activeReviewsFilterCount(props.selected);

  return (
    <>
      <HeaderActionGroup label={t('reviewsView.filterControls')} size="md">
        <ListFilterDropdown
          grouped
          size={activeCount() ? 'md' : 'icon-md'}
          label={t('reviewsView.filterPullRequests')}
          activeCount={activeCount()}
          groups={filterGroups(props)}
          open={openMenu() === 'filters'}
          onOpenChange={handleMenuOpenChange('filters')}
          triggerRef={(element) => (filterTrigger = element)}
          isSelected={(group, id) => isSelected(props, group, id)}
          selectedIds={(group) => props.selected[group]}
          onSelectionChange={props.onFilterChange}
          onClear={props.onClearFilters}
        />
      </HeaderActionGroup>
      <HeaderActionGroup label={t('reviewsView.layoutControls')} size="md">
        <ButtonGroup.Button
          aria-label={t('reviewsView.layoutList')}
          tooltip={t('reviewsView.layoutList')}
          variant="ghost"
          size="icon-md"
          aria-pressed={props.layout === 'list'}
          onClick={() => props.onLayoutChange('list')}
        >
          <ListIcon class="size-4" />
        </ButtonGroup.Button>
        <ButtonGroup.Button
          aria-label={t('reviewsView.layoutBoard')}
          tooltip={t('reviewsView.layoutBoard')}
          variant="ghost"
          size="icon-md"
          aria-pressed={props.layout === 'board'}
          onClick={() => props.onLayoutChange('board')}
        >
          <BoardIcon class="size-4" />
        </ButtonGroup.Button>
      </HeaderActionGroup>
      <HeaderActionGroup label={t('reviewsView.viewOptions')} size="md">
        <ListSortDropdown
          grouped
          size="icon-md"
          label={t('reviewsView.sortPullRequests')}
          value={props.sort}
          options={SORT_OPTIONS}
          open={openMenu() === 'sort'}
          onChange={props.onSortChange}
          onOpenChange={handleMenuOpenChange('sort')}
          triggerRef={(element) => (sortTrigger = element)}
        />
      </HeaderActionGroup>
    </>
  );
}

export function ReviewsFilterDrawer(props: ReviewsControlProps) {
  const groups = () => filterGroups(props);
  const activeCount = () => activeReviewsFilterCount(props.selected);

  return (
    <MobileFilterDrawer
      triggerLabel={t('reviewsView.openFilters')}
      label={t('reviewsView.listControls')}
      activeCount={activeCount()}
      onClear={props.onClearFilters}
    >
      <MobileDrawer.Label id="reviews-sort-label" class="pt-4">
        {t('reviewsView.sort')}
      </MobileDrawer.Label>
      <MobileDrawer.Section
        role="radiogroup"
        aria-labelledby="reviews-sort-label"
      >
        <For each={SORT_OPTIONS}>
          {(option) => (
            <MobileFilterDrawer.Option
              selectionMode="single"
              checked={props.sort === option.id}
              onChange={() => props.onSortChange(option.id)}
            >
              {option.label}
            </MobileFilterDrawer.Option>
          )}
        </For>
      </MobileDrawer.Section>
      <MobileDrawer.Label class="pt-4">
        {t('reviewsView.filters')}
      </MobileDrawer.Label>
      <Accordion multiple collapsible defaultValue={['priority']}>
        <div class="flex flex-col gap-3">
          <For each={groups()}>
            {(group) => (
              <MobileFilterDrawer.Section
                value={group.id}
                label={group.label}
                activeCount={
                  group.options.filter((option) =>
                    isSelected(props, group.id, option.id)
                  ).length
                }
              >
                <For each={group.options}>
                  {(option) => (
                    <MobileFilterDrawer.Option
                      checked={isSelected(props, group.id, option.id)}
                      onChange={(selected) =>
                        props.onFilterChange(group.id, option.id, selected)
                      }
                    >
                      {option.content?.() ?? option.label}
                    </MobileFilterDrawer.Option>
                  )}
                </For>
              </MobileFilterDrawer.Section>
            )}
          </For>
        </div>
      </Accordion>
    </MobileFilterDrawer>
  );
}
