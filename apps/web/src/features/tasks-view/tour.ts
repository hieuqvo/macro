import { VIEW_SHELL_TOUR } from '@app/components/view-shell/tour';
import { defineViewTour } from '@app/features/tours/core/view-tour';
import { t } from '@app/lib/i18n';
import { defineTourTargets } from '@ui/components/Tour';

export const TASKS_TOUR = defineTourTargets('tasks', ['filter']);

export const tasksTour = defineViewTour({
  id: 'tasks',
  get title() {
    return t('viewTours.tasks');
  },
  connector: { kind: 'mcp', label: 'Linear', apps: ['linear'] },
  video: { youtubeId: 'gxJquVXRX5A', title: 'Macro Tasks', duration: '1:35' },
  steps: [
    {
      target: VIEW_SHELL_TOUR.aside,
      entry: VIEW_SHELL_TOUR.sidebarToggle,
      get entryLabel() {
        return t('viewTours.tasksShow');
      },
      get title() {
        return t('viewTours.tasksPlans');
      },
      get description() {
        return t('viewTours.tasksPlansHelp');
      },
    },
    {
      target: VIEW_SHELL_TOUR.main,
      get title() {
        return t('viewTours.tasksOwner');
      },
      get description() {
        return t('viewTours.tasksOwnerHelp');
      },
    },
    {
      target: TASKS_TOUR.filter,
      get title() {
        return t('viewTours.tasksTags');
      },
      get description() {
        return t('viewTours.tasksTagsHelp');
      },
    },
  ],
});
