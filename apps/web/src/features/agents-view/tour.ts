import { VIEW_SHELL_TOUR } from '@app/components/view-shell/tour';
import { APP_TOUR } from '@app/features/command/sidebar/tour';
import { defineViewTour } from '@app/features/tours/core/view-tour';
import { t } from '@app/lib/i18n';
import { defineTourTargets } from '@ui/components/Tour';

export const AGENTS_TOUR = defineTourTargets('agents', [
  'modeSwitch',
  'rosterNav',
  'picker',
  'composer',
  'agentList',
  'agentSetup',
]);

const openRoster = {
  entry: [AGENTS_TOUR.rosterNav, VIEW_SHELL_TOUR.sidebarToggle],
  get entryLabel() {
    return t('agentsTour.openRoster');
  },
};

export const agentsTour = defineViewTour({
  id: 'agents',
  get title() {
    return t('agentsView.agents');
  },
  steps: [
    {
      target: AGENTS_TOUR.modeSwitch,
      entry: APP_TOUR.createMenu,
      get entryLabel() {
        return t('agentsTour.startConversation');
      },
      get title() {
        return t('agentsTour.modeTitle');
      },
      get description() {
        return t('agentsTour.modeDescription');
      },
    },
    {
      target: AGENTS_TOUR.picker,
      // Auto has no picker; choosing Chat or Code shows it.
      entry: [AGENTS_TOUR.modeSwitch, APP_TOUR.createMenu],
      get entryLabel() {
        return t('agentsTour.pickerEntry');
      },
      get title() {
        return t('agentsTour.pickerTitle');
      },
      get description() {
        return t('agentsTour.pickerDescription');
      },
    },
    {
      target: AGENTS_TOUR.agentList,
      ...openRoster,
      get title() {
        return t('agentsTour.chatTitle');
      },
      get description() {
        return t('agentsTour.chatDescription');
      },
    },
    {
      target: AGENTS_TOUR.agentSetup,
      ...openRoster,
      get title() {
        return t('agentsTour.codingTitle');
      },
      get description() {
        return t('agentsTour.codingDescription');
      },
    },
    {
      target: AGENTS_TOUR.agentList,
      ...openRoster,
      get title() {
        return t('agentsTour.shareTitle');
      },
      get description() {
        return t('agentsTour.shareDescription');
      },
    },
    {
      target: APP_TOUR.createMenu,
      get title() {
        return t('agentsTour.scheduleTitle');
      },
      get description() {
        return t('agentsTour.scheduleDescription');
      },
    },
  ],
});
