import { t } from '@app/lib/i18n';
import { For, Show } from 'solid-js';
import type { FormMutation, SavedForm } from './types';

export function SavedFormDetails(props: { saved: SavedForm }) {
  return (
    <div class="space-y-2 text-sm">
      <p class="font-medium">{props.saved.form.name}</p>
      <p class="text-ink-muted">
        {props.saved.acceptingResponses
          ? t('aiTools.acceptingResponses')
          : t('aiTools.notAcceptingResponses')}{' '}
        ·{' '}
        {props.saved.form.audience === 'public'
          ? t('aiTools.linkAnyone')
          : t('aiTools.peopleWithAccess')}
      </p>
      <Show when={!props.saved.projected}>
        <p class="text-ink-muted">{t('aiTools.needsProjection')}</p>
      </Show>
      <div class="flex flex-wrap gap-3">
        <a class="text-accent hover:underline" href={props.saved.editorUrl}>
          {t('aiTools.openBuilder')}
        </a>
        <a class="text-accent hover:underline" href={props.saved.respondentUrl}>
          {t('aiTools.respondentLink')}
        </a>
      </div>
      <For each={props.saved.layout.sections}>
        {(section) => (
          <div class="border-t border-edge-muted pt-2">
            <p>
              {section.title ||
                (section.kind === 'questions'
                  ? t('aiTools.questions')
                  : section.kind === 'gate'
                    ? t('aiTools.gate')
                    : t('aiTools.booking'))}
            </p>
            <Show when={section.kind === 'questions' && section}>
              {(questions) => (
                <ul class="mt-1 list-inside list-disc text-ink-muted">
                  <For each={questions().questions}>
                    {(question) => (
                      <li>
                        {props.saved.columns.find(
                          (column) => column.id === question.column
                        )?.name ?? t('aiTools.unavailableQuestion')}
                        {question.required ? ' (required)' : ''}
                        <Show when={question.helpText}>
                          {' '}
                          — {question.helpText}
                        </Show>
                      </li>
                    )}
                  </For>
                </ul>
              )}
            </Show>
            <Show when={section.kind === 'gate' && section}>
              {(gate) => (
                <p class="text-ink-muted">
                  {t('aiToolSentences.gateMessage', {
                    message: gate().message,
                  })}
                </p>
              )}
            </Show>
            <Show when={section.kind === 'booking'}>
              <p class="text-ink-muted">{t('aiTools.bookingRevealed')}</p>
            </Show>
          </div>
        )}
      </For>
    </div>
  );
}
export function MutationDetails(props: { result: FormMutation }) {
  return (
    <div class="space-y-3">
      <Show when={props.result.saved}>
        {(saved) => <SavedFormDetails saved={saved()} />}
      </Show>
      <For each={props.result.diagnostics}>
        {(diagnostic) => (
          <p role="status" class="text-sm text-ink-muted">
            {diagnostic.message}
          </p>
        )}
      </For>
      <Show when={props.result.state === 'partiallyApplied'}>
        <p class="text-sm text-ink-muted">{t('aiTools.partialWork')}</p>
      </Show>
    </div>
  );
}
