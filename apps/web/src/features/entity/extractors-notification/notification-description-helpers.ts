import { t } from '@app/lib/i18n';
import type { NotificationType } from '@core/types';
import { GITHUB_EVENT_TYPES } from '@notifications/github-event-types';
import { match } from 'ts-pattern';
import type { Notification } from '../types/notification';

/**
 * Whether the notification type is one of the GitHub PR event types, whose
 * sender is always presented as the GitHub identity.
 * @internal
 */
export function isGithubNotificationType(type: NotificationType): boolean {
  return (GITHUB_EVENT_TYPES as readonly string[]).includes(type);
}

/**
 * Gets unique sender IDs from a notification stack
 * @internal
 */
export function getUniqueSenderIds(notifications: Notification[]): string[] {
  const senderIds = new Set<string>();
  for (const notification of notifications) {
    if (notification.sender_id) {
      senderIds.add(notification.sender_id);
    }
  }
  return Array.from(senderIds);
}

/**
 * The GitHub login of the user who triggered a GitHub PR notification, carried
 * in the notification metadata. GitHub notifications always name the sender by
 * this login — never by the linked Macro user's name — even when the actor is
 * a Macro user and the notification has a `sender_id`.
 * @internal
 */
export function getGithubSenderLogin(
  notification: Notification
): string | undefined {
  const metadata = notification.notification_metadata;
  const content = (metadata as { content?: unknown }).content;
  if (
    content &&
    typeof content === 'object' &&
    'senderGithubLogin' in content
  ) {
    const login = (content as { senderGithubLogin?: string | null })
      .senderGithubLogin;
    return login ?? undefined;
  }
  return undefined;
}

/**
 * The GitHub avatar for the sender of a GitHub PR notification. Prefers the
 * avatar URL captured from the webhook, falling back to the login-derived
 * GitHub avatar endpoint.
 * @internal
 */
export function getGithubSenderAvatarUrl(
  notification: Notification
): string | undefined {
  const metadata = notification.notification_metadata;
  const content = (metadata as { content?: unknown }).content;
  if (
    content &&
    typeof content === 'object' &&
    'senderGithubAvatarUrl' in content
  ) {
    const url = (content as { senderGithubAvatarUrl?: string | null })
      .senderGithubAvatarUrl;
    if (url) return url;
  }

  const login = getGithubSenderLogin(notification);
  return login
    ? `https://github.com/${encodeURIComponent(login)}.png?size=80`
    : undefined;
}

/**
 * Gets unique GitHub sender logins from a notification stack, preserving order.
 * @internal
 */
export function getUniqueGithubLogins(notifications: Notification[]): string[] {
  const logins = new Set<string>();
  for (const notification of notifications) {
    const login = getGithubSenderLogin(notification);
    if (login) {
      logins.add(login);
    }
  }
  return Array.from(logins);
}

/**
 * Gets the action verb for a notification type
 * @internal
 */
export function getActionVerb(type: NotificationType): string {
  return (
    match(type)
      .with('channel_mention', () => t('notificationText.mentionedYou'))
      .with('document_mention', () => t('notificationText.sharedWithYou'))
      .with('mentioned_in_document_comment', () =>
        t('notificationText.mentionedYouInComment')
      )
      .with('replied_to_document_comment_thread', () =>
        t('notificationText.repliedToComment')
      )
      .with('initiative_discussion', () => t('notificationText.commented'))
      .with('entity_access_requested', () =>
        t('notificationText.requestedAccess')
      )
      .with('entity_access_granted', () => t('notificationText.grantedAccess'))
      .with('runtime_access_removed', () => t('notificationText.removedAccess'))
      .with('commented_on_document', 'crm_discussion', () =>
        t('notificationText.commented')
      )
      .with('channel_message_reply', () => t('notificationText.replied'))
      .with('channel_message_send', 'external_chat_message', () =>
        t('notificationText.sentAMessage')
      )
      .with('channel_message_reaction', () =>
        t('notificationText.reactedToYourMessage')
      )
      .with('ai_response', () => t('notificationText.aiResponded'))
      .with('new_email', () => t('notificationText.sentAnEmail'))
      .with('channel_invite', () => t('notificationText.invitedYou'))
      .with('channel_access_requested', () => t('notificationText.askedToJoin'))
      .with('invite_to_team', () => t('notificationText.invitedYou'))
      .with('team_member_joined', () => t('notificationText.joined'))
      .with('task_assigned', () => t('notificationText.assignedYou'))
      .with('github_pr_status_changed', () =>
        t('notificationText.updatedAPullRequest')
      )
      .with('github_pr_check_run', () => t('notificationText.completedACheck'))
      .with('github_review_requested', () =>
        t('notificationText.requestedYourReview')
      )
      .with('github_pr_comment', () =>
        t('notificationText.commentedOnAPullRequest')
      )
      .with('github_pr_mention', () =>
        t('notificationText.mentionedYouOnAPullRequest')
      )
      .with('github_pr_review', () =>
        t('notificationText.reviewedYourPullRequest')
      )
      .with('call_started', () => t('notificationText.startedACall'))
      // Reads as a standalone phrase, not an actor's action — nobody sent it.
      .with('reminder', () => t('notificationText.reminderAction'))
      .with('calendar_event_reminder', () =>
        t('notificationText.upcomingEventAction')
      )
      .with('calendar_event_join_request', () =>
        t('notificationText.askedToJoin')
      )
      .with('password_access_requested', () =>
        t('notificationText.requestedAccess')
      )
      .with('inbox_reauth_required', () =>
        t('notificationText.needsReconnection')
      )
      .with('crm_email_sharing_changed', () => t('notificationText.changed'))
      .with('agent_session_settled', () => t('notificationText.finished'))
      .with('agent_session_waiting_for_input', () =>
        t('notificationText.needsYourAnswer')
      )
      .with('agent_session_mentioned', () => t('notificationText.mentionedYou'))
      .with('routine_run_finished', () => t('notificationText.ran'))
      .with('agent_sign_in_expiry', () => t('notificationText.needsANewSignIn'))
      .with('computer_setup', () => t('notificationText.finishedSetup'))
      .with('ping', () => t('notificationText.pingedYou'))
      .with('account_manager_notice', () => t('notificationText.nowHasAccess'))
      .exhaustive(() => t('notificationText.updated'))
  );
}

/**
 * Gets a noun for the notification type (for multi-notification descriptions)
 * @internal
 */
export function getTypeNoun(type: NotificationType, count: number): string {
  return match(type)
    .with('channel_message_reply', () =>
      t('notificationText.nounReply', { count })
    )
    .with('channel_message_send', 'external_chat_message', () =>
      t('notificationText.nounMessage', { count })
    )
    .with('channel_message_reaction', () =>
      t('notificationText.nounReaction', { count })
    )
    .with('ai_response', () => t('notificationText.nounResponse', { count }))
    .with('channel_mention', () => t('notificationText.nounMention', { count }))
    .with('document_mention', () =>
      t('notificationText.nounDocument', { count })
    )
    .with('mentioned_in_document_comment', () =>
      t('notificationText.nounMention', { count })
    )
    .with('replied_to_document_comment_thread', () =>
      t('notificationText.nounReply', { count })
    )
    .with('initiative_discussion', () =>
      t('notificationText.nounComment', { count })
    )
    .with('entity_access_requested', () =>
      t('notificationText.nounAccessRequest', { count })
    )
    .with('entity_access_granted', () =>
      t('notificationText.nounAccessGrant', { count })
    )
    .with('runtime_access_removed', () =>
      t('notificationText.nounAccessRemoval', { count })
    )
    .with('commented_on_document', 'crm_discussion', () =>
      t('notificationText.nounComment', { count })
    )
    .with('new_email', () => t('notificationText.nounEmail', { count }))
    .with('channel_invite', () => t('notificationText.nounInvite', { count }))
    .with('channel_access_requested', () =>
      t('notificationText.nounJoinRequest', { count })
    )
    .with('invite_to_team', () => t('notificationText.nounInvite', { count }))
    .with('task_assigned', () => t('notificationText.nounTask', { count }))
    .with('github_pr_status_changed', () =>
      t('notificationText.nounPullRequest', { count })
    )
    .with('github_pr_check_run', () =>
      t('notificationText.nounCheck', { count })
    )
    .with('github_review_requested', () =>
      t('notificationText.nounReviewRequest', { count })
    )
    .with('github_pr_comment', () =>
      t('notificationText.nounComment', { count })
    )
    .with('github_pr_mention', () =>
      t('notificationText.nounMention', { count })
    )
    .with('github_pr_review', () => t('notificationText.nounReview', { count }))
    .with('call_started', () => t('notificationText.nounCall', { count }))
    .with('reminder', () => t('notificationText.nounReminder', { count }))
    .with('calendar_event_reminder', () =>
      t('notificationText.nounEvent', { count })
    )
    .with('calendar_event_join_request', () =>
      t('notificationText.nounJoinRequest', { count })
    )
    .with('password_access_requested', () =>
      t('notificationText.nounAccessRequest', { count })
    )
    .with('inbox_reauth_required', () =>
      t('notificationText.nounInbox', { count })
    )
    .with('team_member_joined', () =>
      t('notificationText.nounTeamJoin', { count })
    )
    .with('crm_email_sharing_changed', () =>
      t('notificationText.nounEmailSharing', { count })
    )
    .with('agent_session_settled', () =>
      t('notificationText.nounAgentRun', { count })
    )
    .with('agent_session_waiting_for_input', () =>
      t('notificationText.nounQuestion', { count })
    )
    .with('agent_session_mentioned', () =>
      t('notificationText.nounMention', { count })
    )
    .with('routine_run_finished', () =>
      t('notificationText.nounRoutineRun', { count })
    )
    .with('agent_sign_in_expiry', () =>
      t('notificationText.nounSignIn', { count })
    )
    .with('computer_setup', () =>
      t('notificationText.nounComputerSetup', { count })
    )
    .with('ping', () => t('notificationText.nounPing', { count }))
    .with('account_manager_notice', () =>
      t('notificationText.nounManagerNotice', { count })
    )
    .exhaustive(() => t('notificationText.nounNotification', { count }));
}
