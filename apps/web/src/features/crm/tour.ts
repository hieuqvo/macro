import { VIEW_SHELL_TOUR } from '@app/components/view-shell/tour';
import { defineViewTour } from '@app/features/tours/core/view-tour';
import { t } from '@app/lib/i18n';
import { defineTourTargets } from '@ui/components/Tour';

export const COMPANIES_TOUR = defineTourTargets('companies', [
  'records',
  'create',
]);

export const companiesTour = defineViewTour({
  id: 'companies',
  get title() {
    return t('crmViews.customers');
  },
  connector: {
    kind: 'mcp',
    get label() {
      return t('crmTour.apps');
    },
    apps: ['hubspot', 'attio'],
  },
  video: {
    youtubeId: '5d2K_NYs50k',
    get title() {
      return t('crmTour.video');
    },
    duration: '2:33',
  },
  steps: [
    {
      target: COMPANIES_TOUR.records,
      entry: VIEW_SHELL_TOUR.sidebarToggle,
      get entryLabel() {
        return t('crmTour.openSidebar');
      },
      get title() {
        return t('crmTour.recordsTitle');
      },
      get description() {
        return t('crmTour.recordsHelp');
      },
    },
    {
      target: VIEW_SHELL_TOUR.main,
      get title() {
        return t('crmTour.relationTitle');
      },
      get description() {
        return t('crmTour.relationHelp');
      },
    },
    {
      target: COMPANIES_TOUR.create,
      entry: VIEW_SHELL_TOUR.sidebarToggle,
      get entryLabel() {
        return t('crmTour.openSidebar');
      },
      get title() {
        return t('crmTour.addTitle');
      },
      get description() {
        return t('crmTour.addHelp');
      },
    },
  ],
});
