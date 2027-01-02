import {
  inEnglish,
  interfaceLanguage,
  type TranslationKey,
  t,
} from '@app/lib/i18n';
import { fromEnglish } from '@app/lib/i18n/from-english';
import deck from '@app/lib/i18n/locales/en/deck';
import deckShape from '@app/lib/i18n/locales/en/deck-shape';
import { preferredKeyTip } from './keytips';

/**
 * A label from the editor's tables (effects, colors, animations, SmartArt,
 * equations, shortcuts), in the interface language. The tables are English
 * because their names are also keys; a label `locales/en/deck.ts` does not
 * list stays as it is.
 */
export const deckLabel = fromEnglish('deck', deck, { nested: true });

/** A preset shape's name, or `undefined` for one the gallery does not show. */
export function shapeLabel(preset: string): string | undefined {
  return Object.hasOwn(deckShape, preset)
    ? t(`deckShape.${preset as keyof typeof deckShape}`)
    : undefined;
}

let english: { key: string; labels: Map<string, string> } | undefined;

/** The English of a label shown in the interface language, for KeyTips. */
export function englishLabel(label: string): string {
  // A word with the language: its messages can arrive after it is chosen.
  const key = `${interfaceLanguage()} ${t('deck.slide')}`;
  if (english?.key !== key) {
    const labels = new Map<string, string>();
    for (const message of Object.keys(deck)) {
      const read = () => t(`deck.${message}` as TranslationKey & 'deck.none');
      const shown = read();
      const name = inEnglish(read);
      // Two commands can share a word; the one PowerPoint has a KeyTip for wins.
      if (!labels.has(shown) || preferredKeyTip(name)) labels.set(shown, name);
    }
    english = { key, labels };
  }
  return english.labels.get(label) ?? label;
}
