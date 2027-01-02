import { t } from '@app/lib/i18n';

/**
 * The layouts a new slide can start from. Each is plain slide markup: the
 * deck's own style sets its type, and the layout only arranges the boxes, so a
 * slide added to an imported deck looks like the rest of it.
 */
export const SLIDE_LAYOUTS = [
  'title',
  'title-content',
  'section',
  'two-columns',
  'quote',
  'big-number',
  'blank',
] as const;
export type SlideLayout = (typeof SLIDE_LAYOUTS)[number];

export const SLIDE_LAYOUT_LABELS: Record<SlideLayout, string> = {
  get title() {
    return t('canvas.title');
  },
  get 'title-content'() {
    return t('canvas.titleAndText');
  },
  get section() {
    return t('canvas.section');
  },
  get 'two-columns'() {
    return t('canvas.twoColumns');
  },
  get quote() {
    return t('canvas.quote');
  },
  get 'big-number'() {
    return t('canvas.bigNumber');
  },
  get blank() {
    return t('canvas.blank');
  },
};

const PADDED = 'padding: 120px 160px; display: flex; flex-direction: column';

const bodies = (): Record<SlideLayout, { style: string; body: string }> => ({
  title: {
    style: `${PADDED}; justify-content: center; gap: 40px`,
    body: `
  <h1>${t('canvas.slideTitle')}</h1>
  <p>${t('canvas.slideEditHint')}</p>`,
  },
  'title-content': {
    style: `${PADDED}; gap: 56px`,
    body: `
  <h2>${t('canvas.slideHeading')}</h2>
  <ul style="margin: 0; padding-left: 1.2em; display: flex; flex-direction: column; gap: 24px">
    <li>${t('canvas.slideFirstPoint')}</li>
    <li>${t('canvas.slideSecondPoint')}</li>
    <li>${t('canvas.slideThirdPoint')}</li>
  </ul>`,
  },
  section: {
    style: `${PADDED}; justify-content: flex-end; gap: 24px`,
    body: `
  <p style="opacity: 0.6">01</p>
  <h1>${t('canvas.slideSection')}</h1>`,
  },
  'two-columns': {
    style: `${PADDED}; gap: 64px`,
    body: `
  <h2>${t('canvas.slideHeading')}</h2>
  <div style="display: flex; gap: 96px">
    <div style="flex: 1; display: flex; flex-direction: column; gap: 20px">
      <h3>${t('canvas.slideFirst')}</h3>
      <p>${t('canvas.slideFirstText')}</p>
    </div>
    <div style="flex: 1; display: flex; flex-direction: column; gap: 20px">
      <h3>${t('canvas.slideSecond')}</h3>
      <p>${t('canvas.slideSecondText')}</p>
    </div>
  </div>`,
  },
  quote: {
    style: `${PADDED}; justify-content: center; gap: 48px`,
    body: `
  <h2 style="font-weight: 500">${t('canvas.slideQuote')}</h2>
  <p style="opacity: 0.6">${t('canvas.slideQuoteBy')}</p>`,
  },
  'big-number': {
    style: `${PADDED}; justify-content: center; gap: 24px`,
    body: `
  <h1 style="font-size: 240px; line-height: 1">42%</h1>
  <p>${t('canvas.slideNumberText')}</p>`,
  },
  blank: { style: '', body: '' },
});

/** A new slide's markup in a layout, under its own id. */
export function slideLayoutHtml(layout: SlideLayout, id: string): string {
  const { style, body } = bodies()[layout];
  const styled = style ? ` style="${style}"` : '';
  return `<section id="${id}"${styled}>${body}${body ? '\n' : ''}</section>`;
}
