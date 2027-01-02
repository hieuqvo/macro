import { formatLocale, t } from '@app/lib/i18n';
import { DatePickerUI } from '@core/component/DatePicker/DatePickerUI';
import { isModality } from '@core/mobile/inputModality';
import { WEEKDAY_OPTIONS } from '@core/util/cron';
import { dateOptionLabel } from '@core/util/dateSearch/date-option-label';
import { parseTime } from '@core/util/dateSearch/parseTime';
import { useDateSearch } from '@core/util/dateSearch/useDateSearch';
import CalendarIcon from '@icon/system/regular/calendar-blank.svg';
import CaretLeftIcon from '@icon/system/regular/caret-left.svg';
import CaretRightIcon from '@icon/system/regular/caret-right.svg';
import CheckIcon from '@icon/system/regular/check.svg';
import { Button, cn, Input, Tabs } from '@ui';
import { addDays } from 'date-fns';
import { createSignal, For, type JSX, onMount, Show } from 'solid-js';
import {
  type ScheduleTriggerDraft,
  triggerFrequencies,
} from '../core/routine-triggers';
import { parseRecurringSchedule } from '../core/schedule-language';

const timezones = Intl.supportedValuesOf('timeZone');

function zoneLabel(zone: string) {
  return zone.replace(/_/g, ' ');
}

/** A date's time of day, e.g. "9:00 AM". */
function clock(date: Date) {
  return new Intl.DateTimeFormat(formatLocale(), {
    timeStyle: 'short',
  }).format(date);
}

/** e.g. "Jan 5, 9:00 AM". */
function shortDateTime(date: Date) {
  return new Intl.DateTimeFormat(formatLocale(), {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

/** e.g. "Jan 5, 2026". */
function longDate(date: Date) {
  return new Intl.DateTimeFormat(formatLocale(), {
    dateStyle: 'medium',
  }).format(date);
}

/** A stored `HH:mm` time as people read it, e.g. "9:00 AM". */
function clockTime(time: string) {
  const date = new Date(`2000-01-01T${time}`);
  return Number.isFinite(date.getTime()) ? clock(date) : time;
}

/** A labelled field of a trigger panel. */
function Field(props: {
  label: string;
  children: JSX.Element;
  class?: string;
}) {
  return (
    <div class={cn('grid min-w-0 gap-1.5', props.class)}>
      <span class="text-xs font-medium text-ink-muted">{props.label}</span>
      {props.children}
    </div>
  );
}

/** Macro's natural date search and calendar, rendered inline in the trigger panel. */
function RunOnceSettings(props: {
  trigger: ScheduleTriggerDraft;
  onChange: (patch: Partial<ScheduleTriggerDraft>) => void;
}) {
  let inputRef: HTMLInputElement | undefined;
  // Typing is on intent on a phone, where the keyboard covers the panel.
  onMount(() => {
    if (!isModality('touch')) inputRef?.focus();
  });
  const [search, setSearch] = createSignal('');
  const [calendar, setCalendar] = createSignal(false);
  const dates = useDateSearch({
    query: () =>
      search()
        .trim()
        .replace(/^in\s+/i, ''),
    defaultTime: { hours: 9, minutes: 0 },
  });
  const options = () =>
    dates().filter((option) => option.date.getTime() > Date.now());
  const selected = () => {
    const date = new Date(props.trigger.onceAt);
    return Number.isFinite(date.getTime()) ? date : undefined;
  };
  const tomorrow = addDays(new Date(), 1);
  tomorrow.setHours(9, 0, 0, 0);
  return (
    <div class="grid gap-2">
      <Show
        when={!calendar()}
        fallback={
          <>
            <Button
              variant="ghost"
              size="sm"
              class="justify-self-start"
              onClick={() => setCalendar(false)}
            >
              <CaretLeftIcon class="size-3.5" />
              {t('routineEditor.typeDate')}
            </Button>
            <div class="[&>div]:w-full [&>div]:p-0">
              <DatePickerUI
                value={selected() ?? tomorrow}
                showTimePicker
                disablePriorToDate={new Date()}
                onChange={(date) => {
                  props.onChange({ onceAt: date.toISOString() });
                  setCalendar(false);
                }}
              />
            </div>
          </>
        }
      >
        <Input
          ref={inputRef}
          aria-label={t('routineEditor.runOnceDate')}
          placeholder={t('routineEditor.datePlaceholder')}
          value={search()}
          onInput={(e) => setSearch(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && options()[0]) {
              e.preventDefault();
              props.onChange({ onceAt: options()[0].date.toISOString() });
            }
          }}
        />
        <div
          class="-mx-1.5 grid gap-0.5"
          aria-label={t('routineEditor.suggestedDates')}
        >
          <For each={options()}>
            {(option) => (
              <button
                type="button"
                aria-pressed={selected()?.getTime() === option.date.getTime()}
                class="flex min-h-8 flex-col rounded-lg px-2 py-1.5 text-left text-sm outline-none hover:bg-ink/5 focus-visible:bg-ink/5 aria-pressed:bg-ink/5 touch:min-h-11"
                onClick={() =>
                  props.onChange({ onceAt: option.date.toISOString() })
                }
              >
                <span>{dateOptionLabel(option.displayText, option.date)}</span>
                <span class="text-xs text-ink-muted">
                  {shortDateTime(option.date)}
                </span>
              </button>
            )}
          </For>
          <Show when={search() && !options().length}>
            <p class="px-2 py-1.5 text-xs text-ink-muted">
              {t('routineEditor.tryDate')}
            </p>
          </Show>
          <button
            type="button"
            class="flex min-h-8 items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm outline-none hover:bg-ink/5 focus-visible:bg-ink/5 touch:min-h-11"
            onClick={() => setCalendar(true)}
          >
            <CalendarIcon class="size-4 shrink-0 text-ink-muted" />
            {t('routineEditor.customDate')}
          </button>
        </div>
      </Show>
      <p role="status" class="text-xs leading-4 text-ink-muted">
        <Show
          when={selected()}
          fallback={t('routineEditor.runsOnceIn', {
            zone: zoneLabel(props.trigger.timezone),
          })}
        >
          {(date) => (
            <>
              {t('routineEditor.runOn', {
                when: `${longDate(date())} · ${clock(date())}`,
                zone: zoneLabel(props.trigger.timezone),
              })}
            </>
          )}
        </Show>
      </p>
    </div>
  );
}

function RecurringSettings(props: {
  trigger: ScheduleTriggerDraft;
  onChange: (patch: Partial<ScheduleTriggerDraft>) => void;
}) {
  let inputRef: HTMLInputElement | undefined;
  // Typing is on intent on a phone, where the keyboard covers the panel.
  onMount(() => {
    if (!isModality('touch')) inputRef?.focus();
  });
  const [choosingZone, setChoosingZone] = createSignal(false);
  let zoneButton: HTMLButtonElement | undefined;
  const [words, setWords] = createSignal('');
  const parsed = () => parseRecurringSchedule(words());
  const [timeText, setTimeText] = createSignal(clockTime(props.trigger.time));
  const describe = (text: string) => {
    setWords(text);
    const parts = parseRecurringSchedule(text);
    if (!parts) return;
    props.onChange(parts);
    setTimeText(clockTime(parts.time));
  };
  const hasTime = () =>
    props.trigger.frequency !== 'hour' && props.trigger.frequency !== 'custom';
  return (
    <Show
      when={choosingZone()}
      fallback={
        <div class="grid gap-3.5">
          <Field label={t('routineEditor.describeIt')}>
            <div class="relative">
              <Input
                ref={inputRef}
                aria-label={t('routineEditor.describeSchedule')}
                placeholder={t('routineEditor.schedulePlaceholder')}
                value={words()}
                onInput={(e) => describe(e.currentTarget.value)}
                class="pr-8"
              />
              <Show when={parsed()}>
                <CheckIcon
                  aria-label={t('routineEditor.understood')}
                  class="pointer-events-none absolute right-3 top-1/2 size-3.5 -translate-y-1/2 text-success"
                />
              </Show>
            </div>
            <Show when={words() && !parsed()}>
              <span class="text-xs text-ink-muted">
                {t('routineEditor.trySchedule')}
              </span>
            </Show>
          </Field>
          <Field label={t('routineEditor.repeat')}>
            <Tabs
              aria-label={t('routineEditor.repeat')}
              size="sm"
              options={triggerFrequencies
                .filter((item) => item.value !== 'once')
                .map((item) => ({
                  value: item.value,
                  label: item.value === 'custom' ? 'Cron' : item.label,
                }))}
              value={props.trigger.frequency}
              onChange={(frequency) => {
                setWords('');
                props.onChange({ frequency });
              }}
            />
          </Field>
          <Show when={props.trigger.frequency === 'week'}>
            <Field label={t('routineEditor.on')}>
              <div
                class="flex gap-1.5"
                role="group"
                aria-label={t('routineEditor.daysOfWeek')}
              >
                <For each={WEEKDAY_OPTIONS}>
                  {(day) => (
                    <Button
                      // A chosen day reads at a glance, as selected pills do.
                      variant={
                        props.trigger.daysOfWeek.includes(day.value)
                          ? 'primary'
                          : 'secondary'
                      }
                      size="icon-sm"
                      class="text-xxs"
                      aria-label={day.fullLabel}
                      aria-pressed={props.trigger.daysOfWeek.includes(
                        day.value
                      )}
                      onClick={() =>
                        props.onChange({
                          daysOfWeek: props.trigger.daysOfWeek.includes(
                            day.value
                          )
                            ? props.trigger.daysOfWeek.filter(
                                (value) => value !== day.value
                              )
                            : [...props.trigger.daysOfWeek, day.value],
                        })
                      }
                    >
                      {day.label[0]}
                    </Button>
                  )}
                </For>
              </div>
            </Field>
          </Show>
          <Show when={props.trigger.frequency === 'custom'}>
            <Field label={t('routineEditor.cronExpression')}>
              <Input
                aria-label={t('routineEditor.cronExpression')}
                value={props.trigger.cron}
                onInput={(e) => props.onChange({ cron: e.currentTarget.value })}
                class="font-mono"
              />
              <span class="text-xs leading-4 text-ink-muted">
                {t('routineEditor.cronHelp')}
              </span>
            </Field>
          </Show>
          <div class="grid grid-cols-2 gap-2.5">
            <Show when={props.trigger.frequency === 'month'}>
              <Field label={t('routineEditor.dayOfMonth')} class="col-span-2">
                <Input
                  type="number"
                  min="1"
                  max="31"
                  aria-label={t('routineEditor.dayOfMonth')}
                  value={props.trigger.dayOfMonth}
                  onInput={(e) =>
                    props.onChange({ dayOfMonth: e.currentTarget.value })
                  }
                />
              </Field>
            </Show>
            <Show when={hasTime()}>
              <Field label={t('routineEditor.at')}>
                <Input
                  aria-label={t('routineEditor.runTime')}
                  placeholder="9:00 AM"
                  value={timeText()}
                  onInput={(e) => {
                    const text = e.currentTarget.value;
                    setTimeText(text);
                    const parsed = parseTime(text);
                    const time =
                      parsed && !parsed.rest
                        ? `${String(parsed.time.hours).padStart(2, '0')}:${String(parsed.time.minutes).padStart(2, '0')}`
                        : text;
                    props.onChange({ time });
                  }}
                />
              </Field>
            </Show>
            <Field
              label={t('routineEditor.timeZone')}
              class={hasTime() ? undefined : 'col-span-2'}
            >
              <Button
                ref={zoneButton}
                variant="outline"
                size="md"
                aria-label={t('routineEditor.timeZoneValue', {
                  zone: zoneLabel(props.trigger.timezone),
                })}
                class="w-full justify-between"
                onClick={() => setChoosingZone(true)}
              >
                <span class="min-w-0 truncate">
                  {zoneLabel(props.trigger.timezone)}
                </span>
                <CaretRightIcon class="size-3 shrink-0" />
              </Button>
            </Field>
          </div>
        </div>
      }
    >
      <TimezoneChoices
        value={props.trigger.timezone}
        onChange={(timezone) => {
          props.onChange({ timezone });
          setChoosingZone(false);
          queueMicrotask(() => zoneButton?.focus());
        }}
        onBack={() => {
          setChoosingZone(false);
          queueMicrotask(() => zoneButton?.focus());
        }}
      />
    </Show>
  );
}

function TimezoneChoices(props: {
  value: string;
  onChange: (value: string) => void;
  onBack: () => void;
}) {
  let inputRef: HTMLInputElement | undefined;
  onMount(() => inputRef?.focus());
  const [search, setSearch] = createSignal('');
  const options = () =>
    [...new Set([props.value, 'UTC', ...timezones])].filter((zone) =>
      zoneLabel(zone).toLowerCase().includes(search().trim().toLowerCase())
    );
  return (
    <div class="grid gap-2">
      <Button
        variant="ghost"
        size="sm"
        class="justify-self-start"
        onClick={props.onBack}
      >
        <CaretLeftIcon class="size-3.5" />
        {t('routineEditor.backToSchedule')}
      </Button>
      <Input
        ref={inputRef}
        aria-label={t('routineEditor.searchZones')}
        placeholder={t('routineEditor.searchZonesPlaceholder')}
        value={search()}
        onInput={(e) => setSearch(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && options()[0]) {
            e.preventDefault();
            props.onChange(options()[0]);
          }
        }}
      />
      <div
        class="-mx-1.5 max-h-56 overflow-y-auto"
        aria-label={t('routineEditor.timeZones')}
      >
        <For each={options()}>
          {(zone) => (
            <button
              type="button"
              aria-pressed={zone === props.value}
              class="flex min-h-8 w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-sm outline-none hover:bg-ink/5 focus-visible:bg-ink/5 touch:min-h-11"
              onClick={() => props.onChange(zone)}
            >
              {zoneLabel(zone)}
              <Show when={zone === props.value}>
                <CheckIcon class="size-3.5 shrink-0 text-ink-muted" />
              </Show>
            </button>
          )}
        </For>
        <Show when={!options().length}>
          <p class="p-2 text-xs text-ink-muted">{t('routineEditor.noZones')}</p>
        </Show>
      </div>
    </div>
  );
}

export function RoutineScheduleSettings(props: {
  trigger: ScheduleTriggerDraft;
  onChange: (patch: Partial<ScheduleTriggerDraft>) => void;
}) {
  return (
    <Show
      when={props.trigger.frequency === 'once'}
      fallback={<RecurringSettings {...props} />}
    >
      <RunOnceSettings {...props} />
    </Show>
  );
}
