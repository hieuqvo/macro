import { VIEW_SHELL_TOUR } from '@app/components/view-shell/tour';
import { defineViewTour } from '@app/features/tours/core/view-tour';
import { t } from '@app/lib/i18n';
import { defineTourTargets } from '@ui/components/Tour';

/** Parts of the shared list view that tours can point at. */
export const SOUP_TOUR = defineTourTargets('soup', ['list']);

export const callsTour = defineViewTour({
  id: 'calls',
  get title() {
    return t('viewTours.calls');
  },
  video: { youtubeId: 'MMG00RA7kU0', title: 'Macro Calls', duration: '1:15' },
  steps: [
    {
      target: SOUP_TOUR.list,
      get title() {
        return t('viewTours.callsPick');
      },
      get description() {
        return t('viewTours.callsPickHelp');
      },
    },
    {
      target: VIEW_SHELL_TOUR.main,
      get title() {
        return t('viewTours.callsDetails');
      },
      get description() {
        return t('viewTours.callsDetailsHelp');
      },
    },
    {
      target: VIEW_SHELL_TOUR.aside,
      entry: VIEW_SHELL_TOUR.sidebarToggle,
      get entryLabel() {
        return t('viewTours.callsShow');
      },
      get title() {
        return t('viewTours.callsMomentum');
      },
      get description() {
        return t('viewTours.callsMomentumHelp');
      },
    },
  ],
});

export const foldersTour = defineViewTour({
  id: 'folders',
  get title() {
    return t('viewTours.folders');
  },
  steps: [
    {
      target: [VIEW_SHELL_TOUR.aside, SOUP_TOUR.list],
      get title() {
        return t('viewTours.foldersHome');
      },
      get description() {
        return t('viewTours.foldersHomeHelp');
      },
    },
    {
      target: VIEW_SHELL_TOUR.main,
      get title() {
        return t('viewTours.foldersTogether');
      },
      get description() {
        return t('viewTours.foldersTogetherHelp');
      },
    },
    {
      target: VIEW_SHELL_TOUR.topBar,
      get title() {
        return t('viewTours.foldersFind');
      },
      get description() {
        return t('viewTours.foldersFindHelp');
      },
    },
  ],
});
