import { t } from '@app/lib/i18n';

/**
 * Event types the notification service lets a user disable.
 * Keep this list aligned with `BLOCKABLE_NOTIFICATIONS` in
 * `services/notification_service/src/api/user_notification.rs`.
 * `email-digest-notification` and `whatsapp-mobile-notification` are
 * delivery controls, not inbox events.
 */

export const EMAIL_DIGEST_NOTIFICATION_TYPE =
  'email-digest-notification' as const;

/**
 * Turned off, WhatsApp messages stop pushing to the Macro mobile app. Desktop
 * notifications and the Inbox are unchanged. Matches the backend's
 * `MobilePushPreference::WhatsappMobileNotification`.
 */
export const WHATSAPP_MOBILE_NOTIFICATION_TYPE =
  'whatsapp-mobile-notification' as const;

export type NotificationEventGroupId =
  | 'channels'
  | 'projects'
  | 'documents'
  | 'sharing'
  | 'team'
  | 'crm'
  | 'tasks'
  | 'calendar'
  | 'passwords'
  | 'email'
  | 'ai'
  | 'github';

export type NotificationEventDefinition = {
  type: string;
  label: string;
  description: string;
  /** Shown only with `enable-macro-computers` on. */
  macroComputers?: true;
};

export type NotificationEventGroup = {
  id: NotificationEventGroupId;
  label: string;
  events: readonly NotificationEventDefinition[];
};

/**
 * Agent pings: notifications written with `macro.notifications.send`.
 * `account_manager_notice` is left out of these groups on purpose: telling a
 * person an agent got access to their account is a security notice, which
 * can't be turned off.
 */
export const AGENT_PINGS_EVENT_TYPE = 'ping';

export const NOTIFICATION_EVENT_GROUPS: readonly NotificationEventGroup[] = [
  {
    id: 'sharing',
    get label() {
      return t('notificationEvents.sharing');
    },
    events: [
      {
        type: 'entity_access_requested',
        get label() {
          return t('notificationEvents.permissionRequests');
        },
        get description() {
          return t('notificationEvents.permissionRequestsHint');
        },
      },
      {
        type: 'entity_access_granted',
        get label() {
          return t('notificationEvents.accessGranted');
        },
        get description() {
          return t('notificationEvents.accessGrantedHint');
        },
      },
    ],
  },
  {
    id: 'team',
    get label() {
      return t('notificationEvents.team');
    },
    events: [
      {
        type: 'team_member_joined',
        get label() {
          return t('notificationEvents.memberJoins');
        },
        get description() {
          return t('notificationEvents.memberJoinsHint');
        },
      },
    ],
  },
  {
    id: 'channels',
    get label() {
      return t('notificationEvents.channels');
    },
    events: [
      {
        type: 'channel_message_send',
        get label() {
          return t('notificationEvents.newMessages');
        },
        get description() {
          return t('notificationEvents.newMessagesHint');
        },
      },
      {
        type: 'channel_mention',
        get label() {
          return t('notificationEvents.mentions');
        },
        get description() {
          return t('notificationEvents.mentionsHint');
        },
      },
      {
        type: 'channel_message_reply',
        get label() {
          return t('notificationEvents.threadReplies');
        },
        get description() {
          return t('notificationEvents.threadRepliesHint');
        },
      },
      {
        type: 'channel_message_reaction',
        get label() {
          return t('notificationEvents.reactions');
        },
        get description() {
          return t('notificationEvents.reactionsHint');
        },
      },
      {
        type: 'channel_access_requested',
        get label() {
          return t('notificationEvents.joinRequests');
        },
        get description() {
          return t('notificationEvents.joinRequestsHint');
        },
      },
    ],
  },
  {
    id: 'documents',
    get label() {
      return t('notificationEvents.documents');
    },
    events: [
      {
        type: 'document_mention',
        get label() {
          return t('notificationEvents.documentMentions');
        },
        get description() {
          return t('notificationEvents.documentMentionsHint');
        },
      },
      {
        type: 'mentioned_in_document_comment',
        get label() {
          return t('notificationEvents.commentMentions');
        },
        get description() {
          return t('notificationEvents.commentMentionsHint');
        },
      },
      {
        type: 'replied_to_document_comment_thread',
        get label() {
          return t('notificationEvents.commentReplies');
        },
        get description() {
          return t('notificationEvents.commentRepliesHint');
        },
      },
      {
        type: 'commented_on_document',
        get label() {
          return t('notificationEvents.newComments');
        },
        get description() {
          return t('notificationEvents.newCommentsHint');
        },
      },
    ],
  },
  {
    id: 'projects',
    get label() {
      return t('notificationEvents.projects');
    },
    events: [
      {
        type: 'initiative_discussion',
        get label() {
          return t('notificationEvents.discussion');
        },
        get description() {
          return t('notificationEvents.projectDiscussionHint');
        },
      },
    ],
  },
  {
    id: 'crm',
    get label() {
      return t('notificationEvents.crm');
    },
    events: [
      {
        type: 'crm_discussion',
        get label() {
          return t('notificationEvents.discussion');
        },
        get description() {
          return t('notificationEvents.crmDiscussionHint');
        },
      },
    ],
  },
  {
    id: 'tasks',
    get label() {
      return t('notificationEvents.tasks');
    },
    events: [
      {
        type: 'task_assigned',
        get label() {
          return t('notificationEvents.assignments');
        },
        get description() {
          return t('notificationEvents.assignmentsHint');
        },
      },
    ],
  },
  {
    id: 'calendar',
    get label() {
      return t('notificationEvents.calendar');
    },
    events: [
      {
        type: 'calendar_event_reminder',
        get label() {
          return t('notificationEvents.eventReminders');
        },
        get description() {
          return t('notificationEvents.eventRemindersHint');
        },
      },
      {
        type: 'calendar_event_join_request',
        get label() {
          return t('notificationEvents.joinRequests');
        },
        get description() {
          return t('notificationEvents.eventJoinHint');
        },
      },
    ],
  },
  {
    id: 'passwords',
    get label() {
      return t('notificationEvents.passwords');
    },
    events: [
      {
        type: 'password_access_requested',
        get label() {
          return t('notificationEvents.agentAccess');
        },
        get description() {
          return t('notificationEvents.agentAccessHint');
        },
      },
    ],
  },
  {
    id: 'email',
    get label() {
      return t('notificationEvents.email');
    },
    events: [
      {
        type: 'new_email',
        get label() {
          return t('notificationEvents.newEmail');
        },
        get description() {
          return t('notificationEvents.newEmailHint');
        },
      },
    ],
  },
  {
    id: 'ai',
    get label() {
      return t('notificationEvents.ai');
    },
    events: [
      {
        type: 'ai_response',
        get label() {
          return t('notificationEvents.aiReplies');
        },
        get description() {
          return t('notificationEvents.aiRepliesHint');
        },
      },
      {
        type: 'agent_session_settled',
        get label() {
          return t('notificationEvents.agentFinished');
        },
        get description() {
          return t('notificationEvents.agentFinishedHint');
        },
      },
      {
        type: 'agent_session_waiting_for_input',
        get label() {
          return t('notificationEvents.agentNeedsAnswer');
        },
        get description() {
          return t('notificationEvents.agentNeedsAnswerHint');
        },
      },
      {
        type: 'agent_session_mentioned',
        get label() {
          return t('notificationEvents.agentMentions');
        },
        get description() {
          return t('notificationEvents.agentMentionsHint');
        },
      },
      {
        type: 'routine_run_finished',
        get label() {
          return t('notificationEvents.routineRuns');
        },
        get description() {
          return t('notificationEvents.routineRunsHint');
        },
      },
      {
        type: 'agent_sign_in_expiry',
        get label() {
          return t('notificationEvents.agentSignIns');
        },
        get description() {
          return t('notificationEvents.agentSignInsHint');
        },
        macroComputers: true,
      },
      {
        type: 'computer_setup',
        get label() {
          return t('notificationEvents.computerSetup');
        },
        get description() {
          return t('notificationEvents.computerSetupHint');
        },
        macroComputers: true,
      },
      {
        type: AGENT_PINGS_EVENT_TYPE,
        get label() {
          return t('notificationEvents.agentPings');
        },
        get description() {
          return t('notificationEvents.agentPingsHint');
        },
      },
    ],
  },
  {
    id: 'github',
    get label() {
      return t('notificationEvents.github');
    },
    events: [
      {
        type: 'github_pr_status_changed',
        get label() {
          return t('notificationEvents.prStatus');
        },
        get description() {
          return t('notificationEvents.prStatusHint');
        },
      },
      {
        type: 'github_review_requested',
        get label() {
          return t('notificationEvents.reviewRequested');
        },
        get description() {
          return t('notificationEvents.reviewRequestedHint');
        },
      },
      {
        type: 'github_pr_comment',
        get label() {
          return t('notificationEvents.prComments');
        },
        get description() {
          return t('notificationEvents.prCommentsHint');
        },
      },
      {
        type: 'github_pr_mention',
        get label() {
          return t('notificationEvents.prMentions');
        },
        get description() {
          return t('notificationEvents.prMentionsHint');
        },
      },
      {
        type: 'github_pr_review',
        get label() {
          return t('notificationEvents.prReviews');
        },
        get description() {
          return t('notificationEvents.prReviewsHint');
        },
      },
    ],
  },
];

/**
 * The events of `group` a person can set. Agent pings are left out while
 * `enable-agent-notifications` is off for them, and Macro computer events
 * while `enable-macro-computers` is.
 */
export function listedNotificationEvents(
  group: NotificationEventGroup,
  options: { agentNotifications: boolean; macroComputers: boolean }
): readonly NotificationEventDefinition[] {
  return group.events.filter(
    (event) =>
      (options.agentNotifications || event.type !== AGENT_PINGS_EVENT_TYPE) &&
      (options.macroComputers || !event.macroComputers)
  );
}

export const BLOCKABLE_NOTIFICATION_EVENT_TYPES: readonly string[] =
  NOTIFICATION_EVENT_GROUPS.flatMap((group) =>
    group.events.map((event) => event.type)
  );

export const MUTED_ENTITY_TYPE_LABELS: Record<string, string> = {
  get calendar_event() {
    return t('notificationEvents.calendarEvent');
  },
  get call() {
    return t('notificationEvents.call');
  },
  get channel() {
    return t('notificationEvents.channel');
  },
  get channel_message() {
    return t('notificationEvents.thread');
  },
  get chat() {
    return t('notificationEvents.chat');
  },
  get document() {
    return t('notificationEvents.document');
  },
  get email() {
    return t('notificationEvents.email');
  },
  get email_thread() {
    return t('notificationEvents.email');
  },
  get foreign() {
    return t('notificationEvents.github');
  },
  get foreign_entity() {
    return t('notificationEvents.github');
  },
  get project() {
    return t('notificationEvents.folder');
  },
  get initiative() {
    return t('notificationEvents.project');
  },
  get crm_company() {
    return t('notificationEvents.company');
  },
  get crm_contact() {
    return t('notificationEvents.contact');
  },
  get reminder() {
    return t('notificationEvents.reminder');
  },
  get team() {
    return t('notificationEvents.team');
  },
};

export function mutedEntityTypeLabel(itemType: string): string {
  return MUTED_ENTITY_TYPE_LABELS[itemType] ?? itemType.replace(/_/g, ' ');
}
