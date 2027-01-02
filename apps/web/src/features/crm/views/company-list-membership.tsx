import { t } from '@app/lib/i18n';
import { SidePanel } from '@components/app/side-panel';
import { fireAndForget } from '@core/util/fireAndForget';
import ListIcon from '@icon/system/regular/list-bullets.svg';
import { Button, TruncatedText } from '@ui';
import { Skeleton } from '@ui/components/Skeleton';
import { createSignal, For, Show } from 'solid-js';
import { RECORD_PANEL_ORDER } from '../core/record';
import { useCrmLists, useCurrentTeamQuery } from './use-crm';

export function CompanyListsSection(props: { companyId: string }) {
  const team = useCurrentTeamQuery();
  const teamId = () => (team.isSuccess ? team.data?.team.id : undefined);
  const lists = useCrmLists(teamId);
  const [editing, setEditing] = createSignal(false);
  const [search, setSearch] = createSignal('');
  const [error, setError] = createSignal('');
  const memberships = () =>
    lists
      .lists()
      .filter((list) => list.config.companyIds.includes(props.companyId));
  const filtered = () =>
    lists
      .lists()
      .filter((list) =>
        list.name.toLowerCase().includes(search().trim().toLowerCase())
      );
  async function setMembership(listId: string, included: boolean) {
    if (lists.setMembership.isPending) return;
    setError('');
    try {
      await lists.setMembership.mutateAsync({
        listId,
        companyId: props.companyId,
        included,
      });
    } catch {
      setError(t('crmViews.membershipFailed'));
    }
  }
  return (
    <SidePanel.Section
      id="company-lists"
      title={t('crm.lists')}
      order={RECORD_PANEL_ORDER.lists}
      defaultOpen
    >
      <div class="flex flex-col gap-3">
        <Show when={team.isError || lists.query.isError}>
          <div
            role="alert"
            class="flex items-center justify-between gap-2 text-xs text-ink-muted"
          >
            <span>{t('crmViews.listsFailed')}</span>
            <Button
              variant="ghost"
              size="xs"
              onClick={() => {
                fireAndForget(team.refetch(), 'crm');
                fireAndForget(lists.query.refetch(), 'crm');
              }}
            >
              {t('crm.retryContact')}
            </Button>
          </div>
        </Show>
        <Show when={team.isLoading || (!!teamId() && lists.query.isLoading)}>
          <Skeleton.Root
            label={t('crmViews.loadingLists')}
            class="flex gap-1.5"
          >
            <Skeleton.Box radius="full" class="h-6 w-20" />
            <Skeleton.Box radius="full" class="h-6 w-16" />
          </Skeleton.Root>
        </Show>
        <Show when={lists.query.isSuccess && teamId()}>
          <Show
            when={memberships().length}
            fallback={
              <p class="text-xs text-ink-muted">{t('crmViews.notInLists')}</p>
            }
          >
            <div
              class="flex flex-wrap gap-1.5"
              aria-label={t('crmViews.memberships')}
            >
              <For each={memberships()}>
                {(list) => (
                  <span class="inline-flex max-w-full items-center gap-1.5 rounded-lg bg-active px-2 py-1 text-xs">
                    <ListIcon class="size-3.5 shrink-0" />
                    <TruncatedText text={list.name} />
                  </span>
                )}
              </For>
            </div>
          </Show>
          <Button
            variant="ghost"
            size="sm"
            class="self-start"
            aria-expanded={editing()}
            onClick={() => setEditing(!editing())}
          >
            {editing() ? t('crmViews.done') : t('crmViews.manageLists')}
          </Button>
          <Show when={editing()}>
            <p class="text-xs text-ink-muted">{t('crmViews.personalLists')}</p>
            <Show
              when={lists.lists().length}
              fallback={
                <p class="text-xs text-ink-muted">
                  {t('crmViews.createListHelp')}
                </p>
              }
            >
              <input
                aria-label={t('crmViews.findLists')}
                placeholder={t('crmViews.findList')}
                value={search()}
                onInput={(event) => setSearch(event.currentTarget.value)}
                class="w-full rounded-lg border border-edge-muted bg-input px-2.5 py-1.5 text-sm outline-none focus:border-accent"
              />
              <div
                class="max-h-56 overflow-y-auto"
                aria-busy={lists.setMembership.isPending}
              >
                <For each={filtered()}>
                  {(list) => (
                    <label class="flex items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-hover">
                      <input
                        type="checkbox"
                        checked={list.config.companyIds.includes(
                          props.companyId
                        )}
                        disabled={lists.setMembership.isPending}
                        onChange={(event) => {
                          const included = event.currentTarget.checked;
                          event.currentTarget.checked =
                            list.config.companyIds.includes(props.companyId);
                          fireAndForget(
                            setMembership(list.id, included),
                            'crm'
                          );
                        }}
                      />
                      <TruncatedText class="min-w-0" text={list.name} />
                    </label>
                  )}
                </For>
                <Show when={!filtered().length}>
                  <p class="px-2 py-2 text-xs text-ink-muted">
                    {t('crmViews.noMatchingLists')}
                  </p>
                </Show>
              </div>
            </Show>
          </Show>
        </Show>
        <Show when={lists.setMembership.isPending}>
          <p role="status" class="text-xs text-ink-muted">
            {t('crm.savingContact')}
          </p>
        </Show>
        <Show when={error()}>
          <p role="alert" class="text-xs text-failure">
            {error()}
          </p>
        </Show>
        <Show when={team.isSuccess && !teamId()}>
          <p class="text-xs text-ink-muted">{t('crmViews.joinForLists')}</p>
        </Show>
      </div>
    </SidePanel.Section>
  );
}
