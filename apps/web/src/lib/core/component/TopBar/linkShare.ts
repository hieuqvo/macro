import { t } from '@app/lib/i18n';
import type { ItemType } from '@service-storage/client';
import type { AccessLevel } from '@service-storage/generated/schemas/accessLevel';
import type { LinkShare } from '@service-storage/generated/schemas/linkShare';
import type { UpdateSharePermissionRequestV2 } from '@service-storage/generated/schemas/updateSharePermissionRequestV2';
import { match } from 'ts-pattern';

export const NO_LINK_SHARE = 'NONE' as const;

export type ShareItemType =
  | ItemType
  | 'initiative'
  | 'crm_pipeline'
  | 'external_chat';

const TEAM_SHAREABLE_ITEM_TYPES: ReadonlySet<ShareItemType> =
  new Set<ShareItemType>([
    'document',
    'chat',
    'call',
    'project',
    'agent_session',
    'initiative',
    'crm_pipeline',
    'database',
    'external_chat',
  ]);

export function isTeamShareSupportedForItem(itemType: ShareItemType): boolean {
  return TEAM_SHAREABLE_ITEM_TYPES.has(itemType);
}

/**
 * Human noun for copy such as "Share this chat with the owner's team." or a
 * mention card's "You don't have access to this event".
 */
export function getShareItemNoun(itemType: ShareItemType): string {
  return match(itemType)
    .with('email', () => t('shareDialog.noun_email'))
    .with('agent_session', () => t('shareDialog.noun_agent_session'))
    .with('project', () => t('shareDialog.noun_project'))
    .with('initiative', () => t('shareDialog.noun_initiative'))
    .with('crm_pipeline', () => t('shareDialog.noun_crm_pipeline'))
    .with('crm_company', () => t('shareDialog.noun_crm_company'))
    .with('crm_contact', () => t('shareDialog.noun_crm_contact'))
    .with('calendar_event', () => t('shareDialog.noun_calendar_event'))
    .with('channel_message', () => t('shareDialog.noun_channel_message'))
    .with('channel_thread', () => t('shareDialog.noun_channel_thread'))
    .with('foreign', () => t('shareDialog.noun_foreign'))
    .with('harness', () => t('shareDialog.noun_harness'))
    .with('team', () => {
      throw new Error('teams do not support entity link sharing');
    })
    .with('external_chat', () => t('shareDialog.noun_chat'))
    .with('database_row', () => t('shareDialog.noun_database_row'))
    .with(
      'document',
      'chat',
      'channel',
      'call',
      'database',
      'form',
      'routine',
      (noun) => t(`shareDialog.noun_${noun}`)
    )
    .exhaustive();
}

export type LinkShareScope = LinkShare | typeof NO_LINK_SHARE;

export type LinkSharePayload = Required<
  Pick<UpdateSharePermissionRequestV2, 'linkShare' | 'linkShareAccessLevel'>
>;

export const NO_TEAM_SHARE = 'NONE' as const;

export type TeamShareLevel = Exclude<AccessLevel, 'owner'>;

export type TeamShareScope = TeamShareLevel | typeof NO_TEAM_SHARE;

export type CallTeamShareScope = typeof NO_TEAM_SHARE | 'view';

export type TeamSharePayload = Required<
  Pick<UpdateSharePermissionRequestV2, 'teamShareAccessLevel'>
>;

type LinkShareScopeCopy = {
  label: string;
  title: string;
  description: string;
};

export type ShareStatus = {
  label: string;
  tooltip: string;
};

const LINK_SHARE_SCOPE_COPY: Record<LinkShareScope, LinkShareScopeCopy> = {
  NONE: {
    get label() {
      return t('shareDialog.scopeNone');
    },
    get title() {
      return t('shareDialog.scopeNone');
    },
    get description() {
      return t('shareDialog.scopeNoneDescription');
    },
  },
  PUBLIC: {
    get label() {
      return t('shareDialog.scopePublic');
    },
    get title() {
      return t('shareDialog.scopePublic');
    },
    get description() {
      return t('shareDialog.scopePublicDescription');
    },
  },
  TEAM: {
    get label() {
      return t('shareDialog.scopeTeam');
    },
    get title() {
      return t('shareDialog.scopeTeam');
    },
    get description() {
      return t('shareDialog.scopeTeamDescription');
    },
  },
};

const TEAM_SHARE_COPY: Record<TeamShareScope, string> = {
  get NONE() {
    return t('shareDialog.noTeamAccess');
  },
  get view() {
    return t('shareDialog.canView');
  },
  get comment() {
    return t('shareDialog.canComment');
  },
  get edit() {
    return t('shareDialog.canEdit');
  },
};

export const LINK_SHARE_SCOPE_OPTIONS = (
  ['NONE', 'PUBLIC', 'TEAM'] as const
).map((scope) => ({
  value: scope,
  get label() {
    return LINK_SHARE_SCOPE_COPY[scope].label;
  },
}));

export const TEAM_SHARE_SCOPE_OPTIONS = (
  ['NONE', 'view', 'comment', 'edit'] as const
).map((scope) => ({
  value: scope,
  get label() {
    return TEAM_SHARE_COPY[scope];
  },
}));

export const CALL_TEAM_SHARE_SCOPE_OPTIONS = (
  ['NONE', 'view'] as const satisfies readonly CallTeamShareScope[]
).map((scope) => ({
  value: scope,
  get label() {
    return TEAM_SHARE_COPY[scope];
  },
}));

export function teamShareScopeOptionsForItem(itemType: ShareItemType) {
  if (itemType === 'crm_pipeline')
    return TEAM_SHARE_SCOPE_OPTIONS.filter(
      (option) => option.value === 'NONE' || option.value === 'edit'
    );
  return itemType === 'call' || itemType === 'external_chat'
    ? CALL_TEAM_SHARE_SCOPE_OPTIONS
    : TEAM_SHARE_SCOPE_OPTIONS;
}

export function getLinkShareScope(
  linkShare: LinkShare | null | undefined
): LinkShareScope {
  return linkShare ?? NO_LINK_SHARE;
}

export function buildLinkSharePayload(
  scope: LinkShareScope,
  accessLevel?: AccessLevel | null
): LinkSharePayload {
  if (scope === NO_LINK_SHARE) {
    return {
      linkShare: null,
      linkShareAccessLevel: null,
    };
  }

  return {
    linkShare: scope,
    linkShareAccessLevel: accessLevel ?? 'view',
  };
}

export function buildLinkShareScopePayload(
  currentScope: LinkShareScope,
  nextScope: LinkShareScope,
  currentAccessLevel?: AccessLevel | null
): LinkSharePayload {
  const accessLevel =
    currentScope === NO_LINK_SHARE ? null : currentAccessLevel;
  return buildLinkSharePayload(nextScope, accessLevel);
}

/**
 * The levels the link may grant at `scope`. An item whose public link is
 * view-only (`publicViewOnly`) offers only view on a public link.
 */
export function linkShareLevelsForScope(
  scope: LinkShareScope,
  allowed: readonly AccessLevel[] | undefined,
  publicViewOnly: boolean
): readonly AccessLevel[] | undefined {
  return publicViewOnly && scope === 'PUBLIC' ? ['view'] : allowed;
}

/**
 * Holds a public link to view on an item whose public link is view-only, so
 * switching a team link that grants more to public doesn't carry its level.
 */
export function capPublicLinkLevel(
  payload: LinkSharePayload,
  publicViewOnly: boolean
): LinkSharePayload {
  if (!publicViewOnly || payload.linkShare !== 'PUBLIC') return payload;
  return { ...payload, linkShareAccessLevel: 'view' };
}

export function getLinkShareScopeCopy(
  scope: LinkShareScope
): LinkShareScopeCopy {
  return LINK_SHARE_SCOPE_COPY[scope];
}

export function getTeamShareScope(
  teamShareAccessLevel: AccessLevel | null | undefined
): TeamShareScope {
  if (
    teamShareAccessLevel === 'view' ||
    teamShareAccessLevel === 'comment' ||
    teamShareAccessLevel === 'edit'
  ) {
    return teamShareAccessLevel;
  }
  return NO_TEAM_SHARE;
}

export function buildTeamSharePayload(scope: TeamShareScope): TeamSharePayload {
  return {
    teamShareAccessLevel: scope === NO_TEAM_SHARE ? null : scope,
  };
}

export function getTeamShareScopeCopy(scope: TeamShareScope): string {
  return TEAM_SHARE_COPY[scope];
}

export function getShareStatus(
  linkShare: LinkShare | null | undefined,
  hasExplicitShares: boolean,
  teamShareAccessLevel?: AccessLevel | null
): ShareStatus {
  if (linkShare === 'PUBLIC') {
    return {
      label: t('shareDialog.public'),
      tooltip: LINK_SHARE_SCOPE_COPY.PUBLIC.description,
    };
  }

  if (linkShare === 'TEAM') {
    return {
      label: t('common.team'),
      tooltip: LINK_SHARE_SCOPE_COPY.TEAM.description,
    };
  }

  if (getTeamShareScope(teamShareAccessLevel) !== 'NONE') {
    return {
      label: t('common.team'),
      tooltip: t('shareDialog.sharedWithTeam'),
    };
  }

  if (hasExplicitShares) {
    return {
      label: t('viewMenus.shared'),
      tooltip: t('shareDialog.sharedWithPeople'),
    };
  }

  return {
    label: t('crmRecord.privateVisibility'),
    tooltip: t('shareDialog.onlyYou'),
  };
}
