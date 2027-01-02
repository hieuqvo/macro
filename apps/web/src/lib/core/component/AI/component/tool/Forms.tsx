import { t } from '@app/lib/i18n';
import { fireAndForget } from '@core/util/fireAndForget';
import ListChecks from '@icon/system/regular/list-checks.svg';
import { invalidateAuthoredForm } from '@queries/storage/form-tools';
import type { NamedTool } from '@service-cognition/generated/tools/tool';
import { createSignal, For, type JSX, Match, Show, Switch } from 'solid-js';
import { BaseTool } from './BaseTool';
import type { FormToolHandlerMap } from './FormsHandlers';
import { MutationDetails, SavedFormDetails } from './forms/ResultDetails';
import type { FormMutation } from './forms/types';
import { Tool } from './Tool';
import { createToolRenderer, type RenderContext } from './ToolRenderer';

function Card(props: {
  label: string;
  status?: string;
  renderContext: RenderContext['renderContext'];
  children?: JSX.Element;
}) {
  const [expanded, setExpanded] = createSignal(false);
  return (
    <BaseTool
      icon={ListChecks}
      type="call"
      renderContext={props.renderContext}
      response={expanded() ? props.children : undefined}
    >
      <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
        <span class="truncate">{props.label}</span>
        <Tool.ResultToggle
          expanded={expanded()}
          onToggle={() => setExpanded((value) => !value)}
          showToggle={props.status !== undefined}
          status={props.status}
        />
      </div>
    </BaseTool>
  );
}
function mutationStatus(result: FormMutation | undefined) {
  if (!result) return undefined;
  return result.state === 'completed'
    ? t('aiTools.saved')
    : result.state === 'savedPendingProjection'
      ? t('aiTools.draftSaved')
      : t('aiTools.partiallySaved');
}
function mutationHandler<
  Name extends 'CreateForm' | 'EditForm' | 'SetFormAccess',
>(name: Name, label: () => string) {
  return createToolRenderer({
    name,
    handleResponse: (ctx) => {
      const saved = ctx.tool.data.saved;
      if (saved)
        fireAndForget(
          invalidateAuthoredForm(saved.form.id, saved.form.databaseId),
          'ai-forms'
        );
    },
    render: (ctx) => (
      <Card
        label={label()}
        status={mutationStatus(ctx.response?.data)}
        renderContext={ctx.renderContext}
      >
        <Show when={ctx.response?.data}>
          {(result) => <MutationDetails result={result()} />}
        </Show>
      </Card>
    ),
  });
}
const createForm = mutationHandler('CreateForm', () => t('aiTools.createForm'));
const editForm = mutationHandler('EditForm', () => t('aiTools.editForm'));
type ReadResponse = NamedTool<'ReadForm', 'response'>['data'];
function authoringRead(result?: ReadResponse) {
  return result?.view === 'authoring' ? result : undefined;
}
function respondentRead(result?: ReadResponse) {
  return result?.view === 'respondent' ? result : undefined;
}
const readForm = createToolRenderer({
  name: 'ReadForm',
  render: (ctx) => (
    <Card
      label={t('aiTools.readForm')}
      status={ctx.response ? t('aiTools.loaded') : undefined}
      renderContext={ctx.renderContext}
    >
      <Switch>
        <Match when={authoringRead(ctx.response?.data)}>
          {(read) => (
            <div class="space-y-3">
              <SavedFormDetails saved={read().saved} />
              <Show when={read().summary}>
                {(summary) => (
                  <p class="text-sm text-ink-muted">
                    {t('aiToolSentences.formStats', {
                      submitted: summary().submitted,
                      stopped: summary().stopped,
                      rows: summary().rows,
                    })}
                  </p>
                )}
              </Show>
            </div>
          )}
        </Match>
        <Match when={respondentRead(ctx.response?.data)}>
          {(read) => (
            <div class="space-y-2 text-sm">
              <p>{read().detail.form.name}</p>
              <p>
                {read().acceptingResponses
                  ? t('aiTools.acceptingResponses')
                  : t('aiTools.notAcceptingResponses')}
              </p>
              <a
                href={read().respondentUrl}
                class="text-accent hover:underline"
              >
                {t('aiTools.openRespondentPage')}
              </a>
              <For each={read().detail.sections}>
                {(section) => (
                  <p>
                    {section.title ||
                      (section.kind === 'gate'
                        ? t('aiTools.gate')
                        : section.kind === 'booking'
                          ? t('aiTools.booking')
                          : t('aiTools.questions'))}
                  </p>
                )}
              </For>
            </div>
          )}
        </Match>
      </Switch>
    </Card>
  ),
});
const listForms = createToolRenderer({
  name: 'ListForms',
  render: (ctx) => (
    <Card
      label={t('aiTools.findForms')}
      status={
        ctx.response
          ? t('aiTools.foundCount', { count: ctx.response.data.total })
          : undefined
      }
      renderContext={ctx.renderContext}
    >
      <Show when={ctx.response?.data}>
        {(result) => (
          <div class="space-y-2 text-sm">
            <For
              each={result().forms}
              fallback={<p>{t('aiTools.noMatchingForms')}</p>}
            >
              {(item) => (
                <div>
                  <a class="text-accent hover:underline" href={item.editorUrl}>
                    {item.form.name}
                  </a>
                  <span class="ml-2 text-ink-muted">
                    {item.form.status} · {item.access}
                  </span>
                </div>
              )}
            </For>
            <Show when={result().truncated}>
              <p class="text-ink-muted">{t('aiTools.firstFifty')}</p>
            </Show>
          </div>
        )}
      </Show>
    </Card>
  ),
});
const setFormAccess = mutationHandler('SetFormAccess', () =>
  t('aiTools.setFormAccess')
);
export const formsToolHandlers: FormToolHandlerMap = {
  CreateForm: createForm,
  ReadForm: readForm,
  EditForm: editForm,
  ListForms: listForms,
  SetFormAccess: setFormAccess,
};
