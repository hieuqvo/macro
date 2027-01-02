import type { TranslationKey, TranslationParams } from './dictionary';
import { t } from './i18n';

type Template = { key: string; pattern: RegExp; names: string[] };

const escaped = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Translates text that arrives in English from code the interface language
 * doesn't reach: a worker, an engine, a shared package, or a table of names.
 * `messages` is the English dictionary `namespace` holds. A message matches
 * its whole text, or the text around its `{{values}}`. Text it doesn't list
 * stays as it is, so a later addition shows in English.
 *
 * `nested` also translates the values, for tables that build names from names
 * ("Accent 1, Lighter 80%"). Leave it off where a value is a person's text.
 */
export function fromEnglish(
  namespace: string,
  messages: Readonly<Record<string, unknown>>,
  { nested = false }: { nested?: boolean } = {}
): (text: string) => string {
  const exact = new Map<string, string>();
  const templates: Template[] = [];
  for (const [name, text] of Object.entries(messages)) {
    if (typeof text !== 'string') continue;
    const key = `${namespace}.${name}`;
    const names = [...text.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1]);
    if (!names.length) {
      if (!exact.has(text)) exact.set(text, key);
    } else
      templates.push({
        key,
        names,
        pattern: new RegExp(
          `^${text
            .split(/(\{\{\w+\}\})/)
            .map((part, index) => {
              if (index % 2 === 0) return escaped(part);
              return /number|percent/.test(part) ? '([\\d.,]+)' : '(.+?)';
            })
            .join('')}$`
        ),
      });
  }
  const translate = (key: string, params?: TranslationParams) =>
    (t as (key: TranslationKey, params?: TranslationParams) => string)(
      key as TranslationKey,
      params
    );
  // The most specific message first: the one with the most fixed text.
  templates.sort((a, b) => b.pattern.source.length - a.pattern.source.length);
  const read = (text: string): string => {
    const key = exact.get(text);
    if (key) return translate(key);
    for (const template of templates) {
      const match = template.pattern.exec(text);
      if (match)
        return translate(
          template.key,
          Object.fromEntries(
            template.names.map((name, index) => [
              name,
              nested ? read(match[index + 1]) : match[index + 1],
            ])
          )
        );
    }
    return text;
  };
  return read;
}
