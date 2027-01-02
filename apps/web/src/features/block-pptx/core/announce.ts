/**
 * What the editor tells screen readers: the stage's name and the live
 * announcement of the selection (or, with nothing selected, the slide).
 */

import { t } from '@app/lib/i18n';
import type { ShapeKind, ShapeOutline } from '@core/pptx-engine/types';
import { match } from 'ts-pattern';
import { deckLabel } from './deck-text';

/** How a shape kind is spoken. */
export function kindName(kind: ShapeKind): string {
  return match(kind)
    .with('text', () => 'text box')
    .with('shape', () => 'shape')
    .with('connector', () => 'connector')
    .with('picture', () => 'picture')
    .with('table', () => 'table')
    .with('chart', () => 'chart')
    .with('diagram', () => 'SmartArt graphic')
    .with('group', () => 'group')
    .with('object', 'other', () => 'object')
    .exhaustive();
}

/** "Slide 2 of 8: Agenda" (a master view passes its own noun). */
export function slideName(
  index: number,
  count: number,
  title?: string,
  page: 'slide' | 'layout' = 'slide'
): string {
  const params = { number: String(index + 1), total: String(count) };
  const base =
    page === 'slide'
      ? t('deckText.slideOf', params)
      : t('deckText.layoutOf', params);
  return title ? `${base}: ${title}` : base;
}

/**
 * The announcement for a selection: one shape by name and kind (and its
 * alt text when it has one), several by count, none by the slide.
 */
export function selectionAnnouncement(
  selected: readonly ShapeOutline[],
  slide: string
): string {
  if (selected.length === 0) return slide;
  if (selected.length > 1)
    return t('deckText.objectsSelected', { number: String(selected.length) });
  const shape = selected[0];
  const alt = shape.altText ? `, ${shape.altText}` : '';
  return t('deckText.shapeSelected', {
    shape: `${shape.name}, ${deckLabel(kindName(shape.kind))}${alt}`,
  });
}
