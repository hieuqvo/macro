import { inEnglish, t } from '@app/lib/i18n';
import type { SettingsTab } from '@core/constant/SettingsState';
import type {
  SettingsTabGroup,
  SettingsTabItem,
} from '@core/constant/settingsTabsConfig';
import {
  AGENT_PINGS_EVENT_TYPE,
  NOTIFICATION_EVENT_GROUPS,
} from '../../notifications/notification-event-catalog';
import { settingsTarget } from './settings-target';

type Setting = {
  tab: SettingsTab;
  title: string;
  target?: string;
  keywords: string;
  /** Listed only where Settings › Email offers the row style. */
  emailRowStyle?: true;
  /** Listed only while Outlook can be connected. */
  outlook?: true;
  /** Listed only where Settings › Downloads has installers. */
  desktopDownload?: true;
  /** Listed only with `enable-macro-computers` on. */
  macroComputers?: true;
  /** The notification event this setting toggles. */
  eventType?: string;
  /** Listed only with `enable-whatsapp-linked` on. */
  whatsappLinked?: true;
  /** Listed only while Settings › Calendar keeps a time zone. */
  calendarTimeZone?: true;
  /** Listed only while Settings › Calendar offers team sharing. */
  calendarTeamSharing?: true;
  /** Listed only with `enable-conversation-defaults` on. */
  conversationDefaults?: true;
  /** Listed only with `enable-custom-task-statuses` on. */
  customTaskStatuses?: true;
};
export type SettingsSearchResult = Setting & {
  id: string;
  page: SettingsTabItem;
  /** The nav group holding the page, so `General` reads as `Team · General`. */
  group: string;
};

// Targets are the visible SettingsSection/SettingsRow labels, not DOM selectors.
// Keep individual controls here so finding a setting doesn't require its page name.
const SETTINGS: Setting[] = [
  {
    tab: 'CRM',
    get title() {
      return t('settingsSearch.crmStages');
    },
    target: 'Default stages for new pipelines',
    keywords: 'company deal pipeline reorder rename status sales',
  },
  {
    tab: 'CRM',
    get title() {
      return t('settingsSearch.crmCurrency');
    },
    target: 'Default currency',
    keywords: 'deal deals money revenue amount value pipeline usd cad eur gbp',
  },
  {
    tab: 'CRM',
    get title() {
      return t('settingsSearch.crmBlocked');
    },
    target: 'Blocked domains',
    keywords: 'email sharing privacy exclude customers contacts companies team',
  },
  {
    tab: 'Shortcuts',
    get title() {
      return t('settingsSearch.shortcutsCommand');
    },
    target: 'Core',
    keywords: 'keyboard hotkeys find create settings chat',
  },
  {
    tab: 'Shortcuts',
    get title() {
      return t('settingsSearch.shortcutsSplits');
    },
    target: 'Splits',
    keywords: 'keyboard hotkeys back forward panel close',
  },
  {
    tab: 'Shortcuts',
    get title() {
      return t('settingsSearch.shortcutsList');
    },
    target: 'Unified List',
    keywords: 'keyboard hotkeys select read unread delete preview',
  },

  ...NOTIFICATION_EVENT_GROUPS.flatMap((group) =>
    group.events.map((event) => ({
      tab: 'Notifications' as const,
      get title() {
        return `${event.label} · ${group.label}`;
      },
      target: group.id,
      get keywords() {
        return `${group.label} ${event.description}`;
      },
      macroComputers: event.macroComputers,
      eventType: event.type,
    }))
  ),
  {
    tab: 'Email',
    get title() {
      return t('settingsSearch.emailAccounts');
    },
    target: 'Accounts',
    keywords: 'gmail connect add inbox sync reconnect remove',
  },
  {
    tab: 'Email',
    get title() {
      return t('settingsSearch.emailRowStyle');
    },
    emailRowStyle: true,
    target: 'Display options',
    keywords:
      'display options minimalist classic list rows unread bold divider checkbox density',
  },
  {
    tab: 'Email',
    get title() {
      return t('settingsSearch.emailThreadOrder');
    },
    target: 'Display options',
    keywords:
      'display options sort order messages oldest newest recent latest first reverse conversation',
  },
  {
    tab: 'Email',
    get title() {
      return t('settingsSearch.emailMarkRead');
    },
    target: 'Behavior',
    keywords: 'read unread open click automatically manually mark seen',
  },
  {
    tab: 'Email',
    get title() {
      return t('settingsSearch.emailSignatures');
    },
    target: 'Signatures',
    keywords: 'signature footer signoff formatting image replies forwards',
  },
  {
    tab: 'Calendar',
    get title() {
      return t('settingsSearch.calendarAccounts');
    },
    target: 'Calendar accounts',
    keywords:
      'connect add another account google gmail personal turn off disconnect remove enable',
  },
  {
    tab: 'Calendar',
    get title() {
      return t('settingsSearch.connectedCalendars');
    },
    target: 'Connected calendars',
    keywords:
      'google gmail connect accounts visibility show hide color colour subcalendar subscription',
  },
  {
    tab: 'Calendar',
    get title() {
      return t('settingsSearch.busyCalendars');
    },
    target: 'Connected calendars',
    keywords: 'busy free availability booking block time',
  },
  {
    tab: 'Calendar',
    get title() {
      return t('settingsSearch.timeZone');
    },
    target: 'Your time zone',
    keywords: 'timezone default agents routines new events clock',
    calendarTimeZone: true,
  },
  {
    tab: 'Calendar',
    get title() {
      return t('settingsSearch.askTimeZone');
    },
    target: 'Ask when this device is in another time zone',
    keywords: 'timezone travel prompt switch update',
    calendarTimeZone: true,
  },
  {
    tab: 'Calendar',
    get title() {
      return t('settingsSearch.countdown');
    },
    target: 'Next meeting countdown',
    keywords: 'sidebar badge upcoming meeting minutes now timer hide',
  },
  {
    tab: 'Calendar',
    get title() {
      return t('settingsSearch.teamSharing');
    },
    target: 'Team sharing',
    keywords:
      'share with teammates colleagues busy blocks event details nothing time off out of office agents',
    calendarTeamSharing: true,
  },
  {
    tab: 'Agents',
    get title() {
      return t('settingsSearch.defaults');
    },
    target: 'Defaults',
    keywords:
      'default model agent new chat conversation coding session start with',
    conversationDefaults: true,
  },
  {
    tab: 'Agents',
    get title() {
      return t('settingsSearch.teamAgents');
    },
    target: 'Team agents',
    keywords: 'shared ai assistant configure',
  },
  {
    tab: 'Agents',
    get title() {
      return t('settingsSearch.privateAgents');
    },
    target: 'Private agents',
    keywords: 'personal ai assistant configure',
  },
  {
    tab: 'Harness',
    get title() {
      return t('settingsSearch.agentMachines');
    },
    keywords:
      'cursor harness runtime machine computer api key provider pairing daemon',
  },
  {
    tab: 'Harness',
    get title() {
      return t('settingsSearch.runOnComputer');
    },
    keywords:
      'local runtime macrod this computer machine claude code codex desktop daemon',
  },
  {
    tab: 'Account',
    get title() {
      return t('settingsSearch.profilePicture');
    },
    target: 'Profile',
    keywords: 'avatar photo image',
  },
  {
    tab: 'Account',
    get title() {
      return t('settingsSearch.nameAndEmail');
    },
    target: 'Profile',
    keywords: 'first last profile account',
  },
  {
    tab: 'Account',
    get title() {
      return t('settingsSearch.deleteAccount');
    },
    target: 'Delete account',
    keywords: 'remove close deletion',
  },
  {
    tab: 'Appearance',
    get title() {
      return t('settingsSearch.colorTheme');
    },
    target: 'Color Theme',
    keywords: 'dark light system mode custom colour',
  },
  {
    tab: 'Appearance',
    get title() {
      return t('settingsSearch.monochromeIcons');
    },
    target: 'Monochrome icons',
    keywords: 'color colourful sidebar',
  },
  {
    tab: 'Appearance',
    get title() {
      return t('settingsSearch.language');
    },
    target: 'Language',
    // The word for "language" in each interface language, so people can find
    // it in their own.
    keywords:
      'translate translation locale team personal sprache langue idioma lingua taal språk sprog kieli język язык 言語 언어 语言 語言 भाषा bahasa ngôn ngữ ภาษา',
  },
  {
    tab: 'Appearance',
    get title() {
      return t('settingsSearch.showTooltips');
    },
    target: 'Show tooltips',
    keywords: 'hover hints help',
  },
  {
    tab: 'Notifications',
    get title() {
      return t('settingsSearch.notificationDelivery');
    },
    target: 'Delivery',
    keywords: 'push desktop browser mobile alerts permissions',
  },
  {
    tab: 'Notifications',
    get title() {
      return t('settingsSearch.emailDigest');
    },
    target: 'Email digest',
    keywords: 'summary notification daily mail',
  },
  {
    tab: 'Notifications',
    get title() {
      return t('settingsSearch.whatsapp');
    },
    target: 'WhatsApp on mobile',
    keywords: 'external whatsapp push phone mobile app alerts',
    whatsappLinked: true,
  },
  {
    tab: 'Notifications',
    get title() {
      return t('settingsSearch.quietHours');
    },
    target: 'Quiet hours',
    keywords: 'schedule do not disturb dnd silence mute night timezone',
  },
  {
    tab: 'Notifications',
    get title() {
      return t('settingsSearch.snoozedItems');
    },
    target: 'Snoozed items',
    keywords: 'pause resume notifications',
  },
  {
    tab: 'Notifications',
    get title() {
      return t('settingsSearch.mutedItems');
    },
    target: 'Muted items',
    keywords: 'unmute silence notifications',
  },
  {
    tab: 'Billing',
    get title() {
      return t('settingsSearch.planAndPayment');
    },
    target: 'Subscription',
    keywords: 'subscription invoice billing credit card cancel manage upgrade',
  },
  {
    tab: 'Billing',
    title: 'AI usage',
    target: 'AI usage',
    keywords: 'limits quota tokens credits consumption',
  },
  {
    tab: 'Team',
    get title() {
      return t('settingsSearch.teamName');
    },
    target: 'General',
    keywords: 'workspace slug rename',
  },
  {
    tab: 'Team Members',
    get title() {
      return t('settingsSearch.invitePeople');
    },
    keywords: 'invite add teammates coworkers colleagues email join team',
  },
  {
    tab: 'Team Members',
    get title() {
      return t('settingsSearch.memberRoles');
    },
    keywords: 'admin owner permissions remove users team',
  },
  {
    tab: 'Team Members',
    get title() {
      return t('settingsSearch.pendingInvites');
    },
    target: 'Pending invites',
    keywords: 'invitations cancel resend copy link team',
  },
  {
    tab: 'Team Members',
    get title() {
      return t('settingsSearch.autoJoin');
    },
    target: 'Auto-join on domain',
    keywords: 'email workspace membership automatic',
  },
  {
    tab: 'Team Members',
    get title() {
      return t('settingsSearch.membersCanInvite');
    },
    target: 'Members can invite',
    keywords: 'permissions invitation',
  },
  {
    tab: 'Team',
    get title() {
      return t('settingsSearch.allowManagers');
    },
    target: 'Account managers',
    keywords: 'agent manager access revoke team admin',
  },
  {
    tab: 'Team',
    get title() {
      return t('settingsSearch.linkSharing');
    },
    target: 'Default link sharing',
    keywords: 'access public private permission',
  },
  {
    tab: 'Tasks',
    get title() {
      return t('settingsSearch.taskStatuses');
    },
    target: 'Task statuses',
    keywords: 'task workflow category status backlog completed canceled',
    customTaskStatuses: true,
  },
  {
    tab: 'Tasks',
    get title() {
      return t('settingsSearch.blockedTasks');
    },
    target: 'Prevent completing blocked tasks',
    keywords: 'task depends blocking status completed',
  },
  {
    tab: 'Tags',
    get title() {
      return t('settingsSearch.personalTags');
    },
    target: 'Personal',
    keywords: 'label organize category',
  },
  {
    tab: 'Tags',
    get title() {
      return t('settingsSearch.teamTags');
    },
    target: 'Team',
    keywords: 'shared label workspace category',
  },
  // Integrations rows are targeted by name.
  {
    tab: 'Connected',
    title: 'Gmail',
    target: 'Gmail',
    keywords: 'email google workspace inbox calendar connect account',
  },
  {
    tab: 'Connected',
    title: 'Outlook',
    outlook: true,
    target: 'Outlook',
    keywords: 'email microsoft 365 inbox calendar connect account',
  },
  {
    tab: 'Connected',
    title: 'GitHub',
    target: 'GitHub',
    keywords:
      'connect integration repository pull request code app install team',
  },
  {
    tab: 'Connected',
    get title() {
      return t('settingsSearch.githubClick');
    },
    target: 'GitHub',
    keywords:
      'github pull request pr entity open macro native external browser link click',
  },
  {
    tab: 'Connected',
    title: 'Slack',
    target: 'Slack',
    keywords: 'chat messages channels agent tools mcp connect',
  },
  {
    tab: 'Connected',
    get title() {
      return t('settingsSearch.slackImport');
    },
    target: 'Slack',
    keywords: 'slack export channels messages history team',
  },
  {
    tab: 'Connected',
    title: 'Linear',
    target: 'Linear',
    keywords: 'issues tasks projects agent tools mcp connect import',
  },
  {
    tab: 'Connected',
    title: 'Notion',
    target: 'Notion',
    keywords: 'pages wikis docs agent tools mcp connect import',
  },
  {
    tab: 'Connected',
    title: 'Granola',
    target: 'Granola',
    keywords: 'meetings notes transcripts calls import',
  },
  {
    tab: 'Connected',
    get title() {
      return t('settingsSearch.aiApps');
    },
    target: 'Claude Code, Codex, and ChatGPT',
    keywords: 'ai apps mcp ide setup',
  },
  {
    tab: 'Connected',
    get title() {
      return t('settingsSearch.localAgents');
    },
    target: 'Coding agents on your computer',
    keywords: 'local harness hermes openclaw desktop stream sessions',
  },
  {
    tab: 'Connected',
    get title() {
      return t('settingsSearch.customMcp');
    },
    keywords: 'add mcp server url integration',
  },
  {
    tab: 'Connected',
    get title() {
      return t('settingsSearch.agentApps');
    },
    keywords:
      'mcp integration connect external services catalog airtable trello jira asana google drive dropbox',
  },
  {
    tab: 'Agent',
    get title() {
      return t('settingsSearch.connectMcp');
    },
    keywords: 'claude chatgpt external client url setup',
  },
  {
    tab: 'API Keys',
    get title() {
      return t('settingsSearch.apiKeys');
    },
    keywords: 'token secret developer authentication',
  },
  {
    tab: 'Account Managers',
    get title() {
      return t('settingsSearch.managers');
    },
    keywords: 'agent manager access revoke',
  },
  {
    tab: 'Account Managers',
    get title() {
      return t('settingsSearch.pastAccess');
    },
    target: 'Past access',
    keywords: 'agent manager history log audit requests',
  },
  {
    tab: 'Downloads',
    get title() {
      return t('settingsSearch.desktopApp');
    },
    desktopDownload: true,
    target: 'Desktop app',
    keywords: 'download install mac macos linux computer latest release',
  },
  {
    tab: 'Downloads',
    get title() {
      return t('settingsSearch.mobileApp');
    },
    target: 'Mobile app',
    keywords: 'download phone ios android iphone qr code app store play',
  },
  {
    tab: 'Native App',
    get title() {
      return t('settingsSearch.version');
    },
    target: 'About',
    keywords: 'installed version build date bundle about',
  },
  {
    tab: 'Native App',
    get title() {
      return t('settingsSearch.updates');
    },
    target: 'Updates',
    keywords: 'update upgrade check download install restart',
  },
];

/**
 * Lowercased words with Latin accents stripped. Any script counts, so a label
 * in the interface language (German, Japanese, Hindi) is searchable too.
 */
function words(value: string): string[] {
  return (
    value
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .match(/[\p{L}\p{M}\p{N}]+/gu) ?? []
  );
}

/** One insertion, deletion, substitution, or adjacent transposition. */
function isNearWord(a: string, b: string): boolean {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length === b.length) {
    return (
      a.slice(i + 1) === b.slice(i + 1) ||
      (a[i] === b[i + 1] &&
        a[i + 1] === b[i] &&
        a.slice(i + 2) === b.slice(i + 2))
    );
  }
  return a.length > b.length
    ? a.slice(i + 1) === b.slice(i)
    : a.slice(i) === b.slice(i + 1);
}

function tokenScore(query: string, candidate: string): number {
  if (query === candidate) return 12;
  if (candidate.startsWith(query)) return 9;
  if (query.length >= 3 && candidate.includes(query)) return 6;
  if (
    isNearWord(query, candidate) ||
    (candidate.endsWith('s') && isNearWord(query, candidate.slice(0, -1)))
  )
    return 4;
  return 0;
}

/** Settings listed only when the option of the same name is not false. */
const GATED_SETTINGS = [
  'emailRowStyle',
  'outlook',
  'desktopDownload',
  'macroComputers',
  'whatsappLinked',
  'calendarTimeZone',
  'calendarTeamSharing',
  'conversationDefaults',
  'customTaskStatuses',
] as const;

export function searchSettings(
  groups: readonly SettingsTabGroup[],
  query: string,
  options: {
    /** Phones always show Minimalist rows and leave out the choice. */
    emailRowStyle?: boolean;
    outlook?: boolean;
    macroComputers?: boolean;
    /** The desktop app's Downloads page has no installers to find. */
    desktopDownload?: boolean;
    /** Whether search lists the Agent pings notification setting. */
    agentNotifications?: boolean;
    /** Whether search lists settings for linked WhatsApp. */
    whatsappLinked?: boolean;
    /** Whether Settings › Calendar keeps a time zone. */
    calendarTimeZone?: boolean;
    /** Whether Settings › Calendar offers team sharing. */
    calendarTeamSharing?: boolean;
    /** Whether Settings › Agents shows Defaults. */
    conversationDefaults?: boolean;
    /** Whether Settings › Tasks shows task statuses. */
    customTaskStatuses?: boolean;
  } = {}
): SettingsSearchResult[] {
  const tokens = words(query);
  if (!tokens.length) return [];
  const pages = groups.flatMap((group) =>
    group.items.map((page) => ({ page, group: group.label }))
  );
  const entries = pages.flatMap(({ page, group }) => [
    {
      id: page.tab,
      tab: page.tab,
      title: page.label,
      keywords: page.keywords.join(' '),
      page,
      group,
    },
    ...SETTINGS.filter(
      (setting) =>
        setting.tab === page.tab &&
        (options.agentNotifications !== false ||
          setting.eventType !== AGENT_PINGS_EVENT_TYPE) &&
        GATED_SETTINGS.every(
          (gate) => options[gate] !== false || !setting[gate]
        )
    ).map((setting) => ({
      ...setting,
      title: setting.title,
      // The English title and keywords keep English searches working.
      keywords: `${setting.keywords} ${inEnglish(() => `${setting.title} ${setting.keywords}`)}`,
      target: settingsTarget(setting.target),
      id: `${page.tab}:${setting.title}`,
      page,
      group,
    })),
  ]);
  return entries
    .map((entry) => {
      const titleWords = words(entry.title);
      // The English label keeps English searches working in any language.
      const otherWords = words(
        `${entry.keywords} ${entry.page.label} ${entry.page.englishLabel}`
      );
      const scores = tokens.map((token) =>
        Math.max(
          0,
          ...titleWords.map((word) => tokenScore(token, word) * 2),
          ...otherWords.map((word) => tokenScore(token, word))
        )
      );
      const score = scores.every(Boolean)
        ? scores.reduce((a, b) => a + b, 0)
        : 0;
      return { entry, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ entry }) => entry);
}
