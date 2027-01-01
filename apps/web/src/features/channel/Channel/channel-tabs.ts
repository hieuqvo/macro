import { t } from '@app/lib/i18n';

export const CHANNEL_TABS = [
  {
    value: 'messages',
    get label() {
      return t('notificationSounds.messages');
    },
  },
  {
    value: 'attachments',
    get label() {
      return t('viewMenus.attachments');
    },
  },
  {
    value: 'calls',
    get label() {
      return t('nav.calls');
    },
  },
  {
    value: 'participants',
    get label() {
      return t('calls.participants');
    },
  },
  {
    value: 'call',
    get label() {
      return t('channel.callTab');
    },
  },
] as const;

export type ChannelTabId = (typeof CHANNEL_TABS)[number]['value'];

export const DEFAULT_CHANNEL_TAB: ChannelTabId = 'messages';
