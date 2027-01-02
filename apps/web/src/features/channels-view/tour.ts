import { VIEW_SHELL_TOUR } from '@app/components/view-shell/tour';
import { CHANNEL_TOUR } from '@app/features/channel/tour';
import { defineViewTour } from '@app/features/tours/core/view-tour';
import { t } from '@app/lib/i18n';
import { defineTourTargets } from '@ui/components/Tour';

export const CHANNELS_TOUR = defineTourTargets('channels', [
  'list',
  'create',
  'conversation',
]);

/** Steps inside a conversation wait on a row in the rail, or on the toggle
 * that shows the rail when the sidebar is collapsed. */
const openConversation = {
  entry: [CHANNELS_TOUR.conversation, VIEW_SHELL_TOUR.sidebarToggle],
  get entryLabel() {
    return t('channelsView.tourContinue');
  },
  get missingHint() {
    return t('channelsView.tourMissing');
  },
};

export const channelsTour = defineViewTour({
  id: 'channels',
  get title() {
    return t('channelSections.channels');
  },
  video: {
    youtubeId: '1gDOXUxHo0U',
    get title() {
      return t('channelsView.tourVideo');
    },
    duration: '5:56',
  },
  steps: [
    {
      target: CHANNELS_TOUR.list,
      entry: VIEW_SHELL_TOUR.sidebarToggle,
      get entryLabel() {
        return t('channelsView.tourListContinue');
      },
      get title() {
        return t('channelsView.tourListTitle');
      },
      get description() {
        return t('channelsView.tourListText');
      },
    },
    {
      target: CHANNELS_TOUR.create,
      entry: VIEW_SHELL_TOUR.sidebarToggle,
      get entryLabel() {
        return t('channelsView.tourListContinue');
      },
      get title() {
        return t('channelsView.tourCreateTitle');
      },
      get description() {
        return t('channelsView.tourCreateText');
      },
    },
    {
      target: CHANNEL_TOUR.messages,
      ...openConversation,
      get title() {
        return t('channelsView.tourThreadTitle');
      },
      get description() {
        return t('channelsView.tourThreadText');
      },
    },
    {
      target: CHANNEL_TOUR.composer,
      ...openConversation,
      get title() {
        return t('channelsView.tourMentionTitle');
      },
      get description() {
        return t('channelsView.tourMentionText');
      },
    },
    {
      target: CHANNEL_TOUR.call,
      ...openConversation,
      get title() {
        return t('channelsView.tourCallTitle');
      },
      get description() {
        return t('channelsView.tourCallText');
      },
    },
  ],
});
