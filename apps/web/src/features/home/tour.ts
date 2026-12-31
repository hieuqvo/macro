import { VIEW_SHELL_TOUR } from '@app/components/view-shell/tour';
import { defineViewTour } from '@app/features/tours/core/view-tour';
import { t } from '@app/lib/i18n';
import { defineTourTargets } from '@ui/components/Tour';

export const HOME_TOUR = defineTourTargets('home', ['list', 'filter']);

export const homeTour = defineViewTour({
  id: 'home',
  get title() {
    return t('nav.home');
  },
  video: {
    youtubeId: 'Fn5hdzXsQQ8',
    get title() {
      return t('tours.homeVideoTitle');
    },
    duration: '4:45',
  },
  steps: [
    {
      target: HOME_TOUR.list,
      entry: VIEW_SHELL_TOUR.sidebarToggle,
      get entryLabel() {
        return t('tours.homeShowList');
      },
      get title() {
        return t('tours.homeWorkTitle');
      },
      get description() {
        return t('tours.homeWorkDescription');
      },
    },
    {
      target: HOME_TOUR.filter,
      entry: VIEW_SHELL_TOUR.sidebarToggle,
      get entryLabel() {
        return t('tours.homeShowList');
      },
      get title() {
        return t('tours.homeContextTitle');
      },
      get description() {
        return t('tours.homeContextDescription');
      },
    },
    {
      target: VIEW_SHELL_TOUR.main,
      get title() {
        return t('tours.homeStartTitle');
      },
      get description() {
        return t('tours.homeStartDescription');
      },
    },
  ],
});
