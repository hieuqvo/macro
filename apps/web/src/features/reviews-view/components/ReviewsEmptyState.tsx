import { t } from '@app/lib/i18n';
import EmptyStateNoFilterMatchGraphic from '@design/empty-state-no-filter-match.svg';
import EmptyStateNoSearchMatchGraphic from '@design/empty-state-no-search-match.svg';
import GitPullRequestIcon from '@icon/system/regular/git-pull-request.svg';
import type { GithubLinkStatus } from '@queries/auth/github-link';
import { EmptyStatePanel } from '@ui';
import { Match, Switch } from 'solid-js';
import { match } from 'ts-pattern';
import {
  type ReviewsScope,
  scopeMatchesViewerGithubId,
} from '../reviews-types';

const IDENTITY_SUBJECTS: Record<ReviewsScope, string> = {
  get all() {
    return t('reviewsView.subjectAll');
  },
  get authored() {
    return t('reviewsView.subjectAuthored');
  },
  get assigned() {
    return t('reviewsView.subjectAssigned');
  },
  get involving() {
    return t('reviewsView.subjectInvolving');
  },
  get review_requests() {
    return t('reviewsView.subjectRequests');
  },
};

export function ReviewsEmptyState(props: {
  scope: ReviewsScope;
  search: string;
  hasFilters: boolean;
  hasAuthorIdentity: boolean;
  githubAccountStatus?: GithubLinkStatus | 'error';
  onClearSearch: () => void;
  onClearFilters: () => void;
}) {
  const identityCopy = () => {
    const subject = IDENTITY_SUBJECTS[props.scope];
    return match(props.githubAccountStatus)
      .with('linked', () => ({
        title: t('reviewsView.accountUnavailable'),
        description: t('reviewsView.accountUnavailableDescription', {
          subject,
        }),
      }))
      .with('reauthentication_required', () => ({
        title: t('reviewsView.reconnectAccount'),
        description: t('reviewsView.reconnectAccountDescription', { subject }),
      }))
      .with('error', () => ({
        title: t('reviewsView.accountCheckFailed'),
        description: t('reviewsView.accountCheckFailedDescription', {
          subject,
        }),
      }))
      .otherwise(() => ({
        title: t('reviewsView.connectAccount'),
        description: t('reviewsView.connectAccountDescription', { subject }),
      }));
  };

  return (
    <Switch>
      <Match
        when={
          scopeMatchesViewerGithubId(props.scope) && !props.hasAuthorIdentity
        }
      >
        <EmptyStatePanel
          centered
          graphic={GitPullRequestIcon}
          title={identityCopy().title}
          description={identityCopy().description}
        />
      </Match>
      <Match
        when={
          props.scope === 'involving' &&
          props.githubAccountStatus &&
          props.githubAccountStatus !== 'linked'
        }
      >
        <EmptyStatePanel
          centered
          graphic={GitPullRequestIcon}
          title={identityCopy().title}
          description={identityCopy().description}
        />
      </Match>
      <Match when={props.search.trim()}>
        <EmptyStatePanel
          centered
          graphic={EmptyStateNoSearchMatchGraphic}
          title={t('reviewsView.noResults', { query: props.search.trim() })}
          description={t('reviewsView.noResultsHint')}
          primaryAction={{
            label: t('reviewsView.clearSearch'),
            onClick: props.onClearSearch,
          }}
        />
      </Match>
      <Match when={props.hasFilters}>
        <EmptyStatePanel
          centered
          graphic={EmptyStateNoFilterMatchGraphic}
          title={t('reviewsView.noMatches')}
          description={t('reviewsView.noMatchesHint')}
          primaryAction={{
            label: t('reviewsView.clearFilters'),
            onClick: props.onClearFilters,
          }}
        />
      </Match>
      <Match when={props.scope === 'involving'}>
        <EmptyStatePanel
          centered
          graphic={GitPullRequestIcon}
          title={t('reviewsView.emptyInvolving')}
          description={t('reviewsView.emptyInvolvingHint')}
        />
      </Match>
      <Match when={props.scope === 'authored'}>
        <EmptyStatePanel
          centered
          graphic={GitPullRequestIcon}
          title={t('reviewsView.emptyAuthored')}
          description={t('reviewsView.emptyAuthoredHint')}
        />
      </Match>
      <Match when={props.scope === 'assigned'}>
        <EmptyStatePanel
          centered
          graphic={GitPullRequestIcon}
          title={t('reviewsView.emptyAssigned')}
          description={t('reviewsView.emptyAssignedHint')}
        />
      </Match>
      <Match when={props.scope === 'review_requests'}>
        <EmptyStatePanel
          centered
          graphic={GitPullRequestIcon}
          title={t('reviewsView.emptyRequests')}
          description={t('reviewsView.emptyRequestsHint')}
        />
      </Match>
      <Match when={true}>
        <EmptyStatePanel
          centered
          graphic={GitPullRequestIcon}
          title={t('reviewsView.emptyAll')}
          description={t('reviewsView.emptyAllHint')}
        />
      </Match>
    </Switch>
  );
}
