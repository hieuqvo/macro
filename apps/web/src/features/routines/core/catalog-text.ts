import { type TranslationKey, t } from '@app/lib/i18n';
import catalogMessages from '@app/lib/i18n/locales/en/routine-catalog';
import type { CodeStep } from '@service-scheduled-action/generated/schemas';
import type { RoutineTemplate } from './routine-templates';

const KEYS = new Map<string, TranslationKey>(
  (Object.keys(catalogMessages) as (keyof typeof catalogMessages)[]).map(
    (key) => [catalogMessages[key], `routineCatalog.${key}`]
  )
);

/** The catalog's English in the interface language, as it is when unknown. */
function catalogText(text: string): string {
  const key = KEYS.get(text);
  return key ? t(key) : text;
}

/**
 * A catalog routine with the text people read in the interface language. What
 * AI reads (its instructions, its knobs' values but for the writing style) stays
 * as the server sends it.
 */
export function translatedTemplate(template: RoutineTemplate): RoutineTemplate {
  const { code } = template;
  return {
    ...template,
    title: catalogText(template.title),
    description: catalogText(template.description),
    action: catalogText(template.action),
    ...(code?.type === 'code' && { code: translatedStep(code) }),
  };
}

function translatedStep(step: CodeStep & { type: 'code' }) {
  return {
    ...step,
    title: catalogText(step.title),
    summary: step.summary && catalogText(step.summary),
    sentence: step.sentence && catalogText(step.sentence),
    knobs: step.knobs?.map((knob) => {
      const label = catalogText(knob.label);
      // The step's sentence shows the style, and AI follows it in any language.
      return knob.type === 'text' && knob.name === 'style'
        ? { ...knob, label, value: catalogText(knob.value) }
        : { ...knob, label };
    }),
  };
}
