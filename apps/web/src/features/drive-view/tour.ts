import { VIEW_SHELL_TOUR } from '@app/components/view-shell/tour';
import { defineViewTour } from '@app/features/tours/core/view-tour';
import { t } from '@app/lib/i18n';

export const documentsTour = defineViewTour({
  id: 'documents',
  get title() {
    return t('viewTours.documents');
  },
  connector: { kind: 'mcp', label: 'Notion', apps: ['notion'] },
  video: { youtubeId: 'V8wE8Hq5_qw', title: 'Macro Docs', duration: '1:09' },
  steps: [
    {
      target: VIEW_SHELL_TOUR.aside,
      entry: VIEW_SHELL_TOUR.sidebarToggle,
      get entryLabel() {
        return t('viewTours.docsShow');
      },
      get title() {
        return t('viewTours.docsPlace');
      },
      get description() {
        return t('viewTours.docsPlaceHelp');
      },
    },
    {
      target: VIEW_SHELL_TOUR.main,
      get title() {
        return t('viewTours.docsContext');
      },
      get description() {
        return t('viewTours.docsContextHelp');
      },
    },
    {
      target: VIEW_SHELL_TOUR.topBar,
      get title() {
        return t('viewTours.docsTogether');
      },
      get description() {
        return t('viewTours.docsTogetherHelp');
      },
    },
  ],
});
