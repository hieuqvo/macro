import { defineViewTour } from '@app/features/tours/core/view-tour';
import { t } from '@app/lib/i18n';
import { defineTourTargets } from '@ui/components/Tour';

export const EMAIL_TOUR = defineTourTargets('email', [
  'inbox',
  'signalNoise',
  'list',
  'search',
]);

export const emailTour = defineViewTour({
  id: 'mail',
  get title() {
    return t('nav.email');
  },
  connector: { kind: 'email', label: 'Google' },
  video: {
    youtubeId: 'tnsxkywzTvY',
    get title() {
      return t('emailList.tourVideoTitle');
    },
    duration: '1:24',
  },
  steps: [
    {
      target: EMAIL_TOUR.signalNoise,
      entry: EMAIL_TOUR.inbox,
      get entryLabel() {
        return t('emailList.tourOpenInbox');
      },
      get title() {
        return t('emailList.tourSignalTitle');
      },
      get description() {
        return t('emailList.tourSignalDescription');
      },
    },
    {
      target: [EMAIL_TOUR.list, EMAIL_TOUR.search],
      get title() {
        return t('emailList.tourShortcutsTitle');
      },
      get description() {
        return t('emailList.tourShortcutsDescription');
      },
    },
  ],
});
