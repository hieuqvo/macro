import { t } from '@app/lib/i18n';
import { createSignal } from 'solid-js';

const DAILY_LIMIT = 5;

export enum PaywallKey {
  PROJECT_LIMIT = 'PROJECT_LIMIT',
  FILE_LIMIT = 'FILE_LIMIT',
  IMAGE_LIMIT = 'IMAGE_LIMIT',
  CHAT_LIMIT = 'CHAT_LIMIT',
  O1_LIMIT = 'O1_LIMIT',
  CANVAS_CLIKED = 'CANVAS_CLIKED',
  SAVED_PROMPT = 'SAVED_PROMPT',
  MULTI_INBOX = 'MULTI_INBOX',
  TEAMS = 'TEAMS',
  ROUTINE_LIMIT = 'ROUTINE_LIMIT',
}

export type PaywallMessageMetadata = {
  title: string;
  description: string;
  learnMoreUrl?: string;
  learnMoreSubject?: string;
};

export const PaywallMessages: Record<PaywallKey, PaywallMessageMetadata> = {
  [PaywallKey.PROJECT_LIMIT]: {
    get title() {
      return t('sharedParts.folderLimitReached');
    },
    get description() {
      return t('sharedParts.upgradeCreateMoreFoldersKeep');
    },
    learnMoreUrl: 'https://docs.macro.com/product/drive',
    get learnMoreSubject() {
      return t('sharedParts.learnFolders');
    },
  },
  [PaywallKey.FILE_LIMIT]: {
    get title() {
      return t('sharedParts.fileLimitReached');
    },
    get description() {
      return t('sharedParts.upgradeMoreStorageRoomAll');
    },
  },
  [PaywallKey.CHAT_LIMIT]: {
    get title() {
      return t('sharedParts.chatLimitReached');
    },
    get description() {
      return t('sharedParts.upgradeKeepCreatingAgentChats');
    },
    learnMoreUrl: 'https://docs.macro.com/product/agents',
    get learnMoreSubject() {
      return t('sharedParts.learnAgents');
    },
  },
  [PaywallKey.IMAGE_LIMIT]: {
    get title() {
      return t('sharedParts.imageProcessingLimitReached');
    },
    get description() {
      return t('sharedParts.youVeUsedLimitAi', { limit: DAILY_LIMIT });
    },
    learnMoreUrl: 'https://docs.macro.com/product/agents',
    get learnMoreSubject() {
      return t('sharedParts.learnAgents');
    },
  },
  [PaywallKey.O1_LIMIT]: {
    get title() {
      return t('sharedParts.smartModelsRequireProMax');
    },
    get description() {
      return t('sharedParts.upgradeUseMacroSMost');
    },
    learnMoreUrl: 'https://docs.macro.com/product/agents',
    get learnMoreSubject() {
      return t('sharedParts.learnAgents');
    },
  },
  [PaywallKey.CANVAS_CLIKED]: {
    get title() {
      return t('sharedParts.aiCanvasesRequireProMax');
    },
    get description() {
      return t('sharedParts.upgradeGenerateDiagramsWhiteboardsVisual');
    },
    learnMoreUrl: 'https://docs.macro.com/product/canvas',
    get learnMoreSubject() {
      return t('sharedParts.learnCanvases');
    },
  },
  [PaywallKey.SAVED_PROMPT]: {
    get title() {
      return t('sharedParts.savedPromptsRequireProMax');
    },
    get description() {
      return t('sharedParts.upgradeSaveReusablePromptsFaster');
    },
    learnMoreUrl: 'https://docs.macro.com/product/snippets',
    get learnMoreSubject() {
      return t('sharedParts.savedPrompts');
    },
  },
  [PaywallKey.MULTI_INBOX]: {
    get title() {
      return t('sharedParts.connectMoreInboxes');
    },
    get description() {
      return t('sharedParts.upgradeYourPlanConnectMore');
    },
    learnMoreUrl: 'https://docs.macro.com/product/home',
    get learnMoreSubject() {
      return t('sharedParts.multipleInboxes');
    },
  },
  [PaywallKey.TEAMS]: {
    get title() {
      return t('sharedParts.collaborateWithYourTeam');
    },
    get description() {
      return t('sharedParts.upgradeCreateTeamInviteMembers');
    },
    learnMoreUrl: 'https://docs.macro.com/account/teams',
    get learnMoreSubject() {
      return t('sharedParts.learnTeams');
    },
  },
  [PaywallKey.ROUTINE_LIMIT]: {
    get title() {
      return t('sharedParts.routineLimitReached');
    },
    get description() {
      return t('sharedParts.upgradeKeepMoreRoutinesActive');
    },
  },
};

const [paywallOpen, setPaywallOpen] = createSignal(false);
// export const [paywallOpen, setPaywallOpen] = createControlledOpenSignal(false);
const [limitReached, _setLimitReached] = createSignal(false);
const [paywallKey, setPaywallKey] = createSignal<PaywallKey | null>(null);

export const usePaywallState = () => {
  const showPaywall = (errorKey?: PaywallKey | null) => {
    if (errorKey) {
      setPaywallKey(errorKey);
    }
    setPaywallOpen(true);
  };

  const hidePaywall = () => {
    setPaywallOpen(false);
    setPaywallKey(null);
  };
  return { paywallOpen, showPaywall, hidePaywall, limitReached, paywallKey };
};
