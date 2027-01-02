import { VIEW_SHELL_TOUR } from '@app/components/view-shell/tour';
import { defineViewTour } from '@app/features/tours/core/view-tour';
import { t } from '@app/lib/i18n';
import { defineTourTargets } from '@ui/components/Tour';

export const CALENDAR_TOUR = defineTourTargets('calendar', [
  'sources',
  'availability',
  'upcoming',
  'period',
  'grid',
  'sidebarToggle',
]);

/**
 * Touch and preview headers have their own sidebar toggle; the desktop
 * workspace uses the shell's.
 */
const openSidebar = {
  entry: [CALENDAR_TOUR.sidebarToggle, VIEW_SHELL_TOUR.sidebarToggle],
  get entryLabel() {
    return t('viewTours.calShow');
  },
};

export const calendarTour = defineViewTour({
  id: 'calendar',
  get title() {
    return t('viewTours.calendar');
  },
  connector: {
    kind: 'email',
    get label() {
      return t('viewTours.account');
    },
  },
  steps: [
    {
      // The Calendars list only appears with more than one calendar.
      target: [CALENDAR_TOUR.sources, VIEW_SHELL_TOUR.aside],
      ...openSidebar,
      get missingHint() {
        return t('viewTours.calMissing');
      },
      get title() {
        return t('viewTours.calAll');
      },
      get description() {
        return t('viewTours.calAllHelp');
      },
    },
    {
      // Copy availability needs a connected calendar.
      target: [CALENDAR_TOUR.availability, CALENDAR_TOUR.upcoming],
      ...openSidebar,
      get missingHint() {
        return t('viewTours.calCopyMissing');
      },
      get title() {
        return t('viewTours.calCopy');
      },
      get description() {
        return t('viewTours.calCopyHelp');
      },
    },
    {
      target: CALENDAR_TOUR.period,
      get title() {
        return t('viewTours.calWeek');
      },
      get description() {
        return t('viewTours.calWeekHelp');
      },
    },
    {
      target: CALENDAR_TOUR.grid,
      get title() {
        return t('viewTours.calEvent');
      },
      get description() {
        return t('viewTours.calEventHelp');
      },
    },
  ],
});
