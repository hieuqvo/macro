import { fromEnglish } from '@app/lib/i18n/from-english';
import design from '@app/lib/i18n/locales/en/design';

/**
 * A name the Figma, Photoshop and Illustrator editors build or keep in
 * English (a file's own enum values, tables whose names are also keys), in
 * the interface language. One `locales/en/design.ts` lacks stays as it is.
 */
export const designLabel = fromEnglish('design', design);
