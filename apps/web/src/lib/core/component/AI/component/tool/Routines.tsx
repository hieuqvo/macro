import { invalidateSchedules } from '@app/features/routines/queries/schedules';
import { t } from '@app/lib/i18n';
import Clock from '@icon/system/regular/clock.svg';
import { createSignal } from 'solid-js';
import { BaseTool } from './BaseTool';
import { Tool } from './Tool';
import { createToolRenderer, type RenderContext } from './ToolRenderer';

function RoutineResult(props: {
  label: string;
  summary?: string;
  result: unknown;
  renderContext: RenderContext['renderContext'];
}) {
  const [expanded, setExpanded] = createSignal(false);
  return (
    <BaseTool
      icon={Clock}
      renderContext={props.renderContext}
      type="call"
      response={
        expanded() && props.result !== undefined ? (
          <pre class="max-h-72 overflow-auto whitespace-pre-wrap break-words p-3 text-xs">
            {JSON.stringify(props.result, null, 2)}
          </pre>
        ) : undefined
      }
    >
      <div class="flex min-w-0 flex-1 items-center justify-between gap-3">
        <span class="min-w-0 truncate">{props.label}</span>
        <Tool.ResultToggle
          expanded={expanded()}
          onToggle={() => setExpanded(!expanded())}
          showToggle={props.result !== undefined}
          status={props.summary}
        />
      </div>
    </BaseTool>
  );
}

export const createRoutineHandler = createToolRenderer({
  name: 'CreateRoutine',
  handleResponse: async () => {
    await invalidateSchedules();
  },
  render: (ctx) => (
    <RoutineResult
      label={
        ctx.response ? t('aiTools.createdRoutine') : t('aiTools.createRoutine')
      }
      summary={ctx.response?.data.name ?? ctx.tool.data.configuration.name}
      result={ctx.response?.data}
      renderContext={ctx.renderContext}
    />
  ),
});
export const listRoutinesHandler = createToolRenderer({
  name: 'ListRoutines',
  render: (ctx) => (
    <RoutineResult
      label={t('aiTools.readRoutines')}
      summary={
        ctx.response
          ? t('aiTools.routineCount', { count: ctx.response.data.total })
          : undefined
      }
      result={ctx.response?.data}
      renderContext={ctx.renderContext}
    />
  ),
});
export const readRoutineHandler = createToolRenderer({
  name: 'ReadRoutine',
  render: (ctx) => (
    <RoutineResult
      label={t('aiTools.readRoutineRuns')}
      summary={ctx.response?.data.routine.name}
      result={ctx.response?.data}
      renderContext={ctx.renderContext}
    />
  ),
});
export const updateRoutineHandler = createToolRenderer({
  name: 'UpdateRoutine',
  handleResponse: async () => {
    await invalidateSchedules();
  },
  render: (ctx) => (
    <RoutineResult
      label={
        ctx.response ? t('aiTools.updatedRoutine') : t('aiTools.updateRoutine')
      }
      summary={ctx.response?.data.name}
      result={ctx.response?.data}
      renderContext={ctx.renderContext}
    />
  ),
});
export const runRoutineHandler = createToolRenderer({
  name: 'RunRoutine',
  handleResponse: async () => {
    await invalidateSchedules();
  },
  render: (ctx) => (
    <RoutineResult
      label={
        ctx.response ? t('aiTools.startedRoutine') : t('aiTools.runRoutine')
      }
      result={ctx.response?.data}
      renderContext={ctx.renderContext}
    />
  ),
});
export const deleteRoutineHandler = createToolRenderer({
  name: 'DeleteRoutine',
  handleResponse: async () => {
    await invalidateSchedules();
  },
  render: (ctx) => (
    <RoutineResult
      label={
        ctx.response ? t('aiTools.deletedRoutine') : t('aiTools.deleteRoutine')
      }
      result={ctx.response?.data}
      renderContext={ctx.renderContext}
    />
  ),
});
