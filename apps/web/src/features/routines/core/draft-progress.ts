import { type TranslationKey, t } from '@app/lib/i18n';
import type { DraftJobProgress } from '@service-scheduled-action/generated/schemas';
import { match } from 'ts-pattern';

/** Where a milestone is: passed, under way, or still to come. */
type MilestoneState = 'done' | 'now' | 'next';

/** The three things drafting does, in order. */
type MilestoneStep = 'find' | 'write' | 'check';

export type DraftMilestone = {
  step: MilestoneStep;
  state: MilestoneState;
  /** What it did, does, or will do. */
  label: string;
  /** More about it, under its label. */
  detail?: string;
};

/** What the check milestone is doing: checking, fixing what failed, or done. */
type CheckActivity = 'checking' | 'fixing' | 'finishing';

/** What a draft is doing now, for a status in a word or two. */
export type DraftActivity = 'finding' | 'writing' | CheckActivity;

type FoundNames = NonNullable<DraftJobProgress['names']>;
type FoundName = FoundNames['found'][number];
type LeftName = FoundNames['left'][number];
type ItemKind = FoundName['kind'];

type KindWords = { one: TranslationKey; many: TranslationKey };

/** How a person calls each kind of item, as the app names them. */
const KIND_WORDS: Record<ItemKind, KindWords> = {
  channel: { one: 'routineProgress.channel', many: 'routineProgress.channels' },
  person: { one: 'routineProgress.person', many: 'routineProgress.people' },
  project: { one: 'routineProgress.folder', many: 'routineProgress.folders' },
  initiative: {
    one: 'routineProgress.project',
    many: 'routineProgress.projects',
  },
  document: {
    one: 'routineProgress.document',
    many: 'routineProgress.documents',
  },
  task: { one: 'routineProgress.task', many: 'routineProgress.tasks' },
  database: {
    one: 'routineProgress.database',
    many: 'routineProgress.databases',
  },
  agent: { one: 'routineProgress.agent', many: 'routineProgress.agents' },
  label: { one: 'routineProgress.label', many: 'routineProgress.labels' },
  tag: { one: 'routineProgress.tag', many: 'routineProgress.tags' },
  channel_label: {
    one: 'routineProgress.channelLabel',
    many: 'routineProgress.channelLabels',
  },
};

const ITEM: KindWords = {
  one: 'routineProgress.item',
  many: 'routineProgress.items',
};

/** A kind's words; a kind a newer server reports reads as an item. */
function kindWords(kind: ItemKind | null | undefined): KindWords {
  if (!kind) return ITEM;
  return (KIND_WORDS as Partial<Record<string, KindWords>>)[kind] ?? ITEM;
}

/** A name as the app shows it: a channel with its #. */
function shownName(kind: ItemKind | null | undefined, name: string) {
  return kind === 'channel' ? `#${name.replace(/^#/, '')}` : name;
}

/** An item found, as the person would say it: "your Finance label". */
function foundPhrase(item: FoundName): string {
  if (item.kind === 'channel' || item.kind === 'person') {
    return shownName(item.kind, item.name);
  }
  return t('routineProgress.yours', {
    name: item.name,
    kind: t(kindWords(item.kind).one),
  });
}

/** Why a name was left for the person: none or several items have it. */
function leftPhrase(left: LeftName): string {
  const words = kindWords(left.kind);
  const name = shownName(left.kind, left.name);
  return left.matches > 1
    ? t('routineProgress.manyCalled', {
        count: left.matches,
        kind: t(words.many),
        name,
      })
    : t('routineProgress.noneCalled', { kind: t(words.one), name });
}

function capitalized(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** What the person picks themselves, before saving. */
function leftDetail(left: LeftName[]): string | undefined {
  const [first, ...rest] = left;
  if (!first) return undefined;
  if (rest.length === 0) {
    return t(
      first.matches > 1
        ? 'routineProgress.pickWhich'
        : 'routineProgress.pickOne',
      { reason: capitalized(leftPhrase(first)) }
    );
  }
  return t('routineProgress.pickCount', {
    count: left.length,
    items: left.map(leftPhrase).join('; '),
  });
}

const ORDER: MilestoneStep[] = ['find', 'write', 'check'];

/** The milestone under way at each stage. */
function current(progress: DraftJobProgress): MilestoneStep {
  return (
    match(progress.stage)
      .with('started', () => 'find' as const)
      .with('found', 'writing', () => 'write' as const)
      .with('checked', 'fixing', () => 'check' as const)
      // A stage a newer server reports: the first milestone stays under way.
      .exhaustive(() => 'find' as const)
  );
}

/** What was found, by name: a server that reports only a count says that. */
function foundMilestone(
  progress: DraftJobProgress
): Pick<DraftMilestone, 'label' | 'detail'> {
  const names = progress.names;
  if (!names) {
    const found = progress.found;
    if (!found) return { label: t('routineProgress.readRequest') };
    return {
      label:
        found === 1
          ? t('routineProgress.foundNames')
          : t('routineProgress.foundCount', { count: found }),
    };
  }
  const phrases = names.found.map(foundPhrase);
  const [first, second, ...rest] = phrases;
  const detail = leftDetail(names.left);
  if (!first) {
    return {
      label: names.left.length
        ? t('routineProgress.lookedUp')
        : t('routineProgress.readRequest'),
      detail,
    };
  }
  if (!second)
    return { label: t('routineProgress.foundOne', { first }), detail };
  if (rest.length === 0)
    return { label: t('routineProgress.foundTwo', { first, second }), detail };
  return {
    label: t('routineProgress.foundMore', {
      first,
      second,
      count: rest.length,
    }),
    detail: detail ?? t('routineProgress.also', { items: rest.join(', ') }),
  };
}

function findMilestone(
  state: MilestoneState,
  progress: DraftJobProgress
): Pick<DraftMilestone, 'label' | 'detail'> {
  return match(state)
    .with('next', () => ({ label: t('routineProgress.lookUp') }))
    .with('now', () => ({
      label: t('routineProgress.lookingUp'),
      detail: t('routineProgress.lookingUpHelp'),
    }))
    .with('done', () => foundMilestone(progress))
    .exhaustive();
}

function writeMilestone(
  state: MilestoneState,
  progress: DraftJobProgress
): Pick<DraftMilestone, 'label' | 'detail'> {
  const steps = progress.check?.steps ?? [];
  return match(state)
    .with('next', () => ({ label: t('routineProgress.writeSteps') }))
    .with('now', () => ({
      label: t('routineProgress.writingSteps'),
      detail: t('routineProgress.writingHelp'),
    }))
    .with('done', () => {
      if (steps.length === 0) return { label: t('routineProgress.wroteSteps') };
      const titles = steps.map((step) => step.title).filter(Boolean);
      return {
        label: t('routineProgress.wroteCount', { count: steps.length }),
        detail: titles.length ? titles.join(' · ') : undefined,
      };
    })
    .exhaustive();
}

/** What the last milestone is doing once the drafter has reached it. */
function checking(progress: DraftJobProgress): CheckActivity {
  const check = progress.check;
  if (progress.stage === 'fixing' || (check && !check.ok)) return 'fixing';
  // A check that passed: the draft is done but for saving it.
  if (check?.ok) return 'finishing';
  return 'checking';
}

function checkMilestone(
  state: MilestoneState,
  progress: DraftJobProgress
): Pick<DraftMilestone, 'label' | 'detail'> {
  if (state === 'next') return { label: t('routineProgress.checkRuns') };
  const problems = progress.check?.problems ?? 0;
  return match(checking(progress))
    .with('fixing', () => ({
      label:
        problems > 1
          ? t('routineProgress.fixingProblems')
          : t('routineProgress.fixingProblem'),
      detail:
        problems > 1
          ? t('routineProgress.problemCount', { count: problems })
          : undefined,
    }))
    .with('finishing', () => ({
      label: t('routineProgress.finishing'),
      detail: progress.check?.name || undefined,
    }))
    .with('checking', () => ({
      label: t('routineProgress.checkingRuns'),
      detail: t('routineProgress.checkingHelp'),
    }))
    .exhaustive();
}

/**
 * The milestones of a draft still drafting. Each moves on when the drafter
 * reports it, never on a timer, so a draft that takes 10 seconds and one
 * that takes a minute read the same.
 */
export function draftMilestones(progress: DraftJobProgress): DraftMilestone[] {
  const at = ORDER.indexOf(current(progress));
  const stateOf = (step: MilestoneStep): MilestoneState => {
    const index = ORDER.indexOf(step);
    if (index < at) return 'done';
    return index === at ? 'now' : 'next';
  };
  const find = stateOf('find');
  const write = stateOf('write');
  const check = stateOf('check');
  return [
    { step: 'find', state: find, ...findMilestone(find, progress) },
    { step: 'write', state: write, ...writeMilestone(write, progress) },
    { step: 'check', state: check, ...checkMilestone(check, progress) },
  ];
}

/** What a draft still drafting is doing now. */
export function draftActivity(progress: DraftJobProgress): DraftActivity {
  return match(current(progress))
    .with('find', () => 'finding' as const)
    .with('write', () => 'writing' as const)
    .with('check', () => checking(progress))
    .exhaustive();
}
