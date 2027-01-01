import { RichMessage } from '@app/components/RichMessage';
import { t } from '@app/lib/i18n';
import { toast } from '@core/component/Toast/Toast';
import {
  getLinkShareScope,
  LINK_SHARE_SCOPE_OPTIONS,
  type LinkShareScope,
  NO_LINK_SHARE,
} from '@core/component/TopBar/linkShare';
import { getWebOrigin } from '@core/util/webOrigin';
import CheckIcon from '@icon/system/regular/check.svg';
import CopyIcon from '@icon/system/regular/copy.svg';
import TrashIcon from '@icon/system/regular/trash.svg';
import XIcon from '@icon/system/regular/x.svg';
import {
  useDeleteTeamMutation,
  usePatchTeamMutation,
} from '@queries/team/teams';
import type { Team as TeamSummary } from '@service-auth/generated/schemas/team';
import { Button, CopyButton, Dialog, Panel, Tabs, Tooltip } from '@ui';
import { Spinner } from '@ui/components/Spinner';
import { createSignal, Show } from 'solid-js';
import { match } from 'ts-pattern';
import { SettingsSelect } from './components/settings-select';
import {
  SettingsCard,
  SettingsPage,
  SettingsRow,
  SettingsSection,
} from './primitives';
import { teamNameSchema, useTeamViewer } from './Team';
import { TeamAccountManagers } from './TeamAccountManagers';
import {
  buildTeamTaskAutolinkTargetUrl,
  getTeamSlugError,
  normalizeTeamSlugInput,
} from './teamSlug';

/** Disabled field shown to non-owners, with a tooltip explaining why it's locked.
 *  The muted look comes from `settings-input`'s `:disabled` styling. */
function ReadOnlyField(props: { value: string; tooltip: string }) {
  return (
    <Tooltip label={props.tooltip} placement="top">
      <input
        type="text"
        value={props.value}
        disabled
        class="settings-input w-56 mobile:w-32"
      />
    </Tooltip>
  );
}

/** The Save / Cancel cluster shown while an inline field has unsaved changes. */
function SaveCancelButtons(props: {
  onSave: () => void;
  onCancel: () => void;
  saveDisabled?: boolean;
  pending?: boolean;
}) {
  return (
    <div class="flex items-center gap-1 shrink-0">
      <Tooltip label={t('settingsTeam.save')}>
        <Button
          variant="primary"
          size="icon-sm"
          disabled={props.saveDisabled}
          onClick={props.onSave}
        >
          <Show when={props.pending} fallback={<CheckIcon class="size-4" />}>
            <Spinner size="sm" decorative />
          </Show>
        </Button>
      </Tooltip>
      <Tooltip label={t('settingsTeam.cancel')}>
        <Button
          variant="ghost"
          size="icon-sm"
          disabled={props.pending}
          onClick={props.onCancel}
        >
          <XIcon class="size-4" />
        </Button>
      </Tooltip>
    </div>
  );
}

const linkShareScopeLabel = (scope: LinkShareScope): string =>
  match(scope)
    .with('NONE', () => t('settingsTeam.linkNone'))
    .with('PUBLIC', () => t('settingsTeam.linkPublic'))
    .with('TEAM', () => t('settingsTeam.linkTeam'))
    .exhaustive();

/** Team › General: name, slug, link sharing, and deletion. */
export function TeamGeneral(props: { team: TeamSummary }) {
  const { teamQuery, isOwner, isAdminOrOwner } = useTeamViewer(
    () => props.team
  );

  const patchTeamMutation = usePatchTeamMutation();
  const deleteTeamMutation = useDeleteTeamMutation();

  const [showDeleteTeamModal, setShowDeleteTeamModal] = createSignal(false);
  const [deleteConfirmation, setDeleteConfirmation] = createSignal('');
  const [editingTeamName, setEditingTeamName] = createSignal<
    string | undefined
  >(undefined);
  const [editingTeamSlug, setEditingTeamSlug] = createSignal<
    string | undefined
  >(undefined);
  const [teamSlugError, setTeamSlugError] = createSignal<string | undefined>(
    undefined
  );

  const deleteConfirmationPhrase = () =>
    t('settingsTeam.deletePhrase', { team: props.team.name });
  const canDeleteTeam = () =>
    deleteConfirmation() === deleteConfirmationPhrase();

  const teamNameValue = () => editingTeamName() ?? props.team.name;
  const hasTeamNameChanged = () => {
    const editing = editingTeamName();
    return editing !== undefined && editing.trim() !== props.team.name;
  };

  const teamSlugValue = () => editingTeamSlug() ?? props.team.slug;
  const hasTeamSlugInputChanged = () => {
    const editing = editingTeamSlug();
    return editing !== undefined && editing !== props.team.slug;
  };
  const hasTeamSlugChanged = () => {
    const editing = editingTeamSlug();
    return (
      editing !== undefined &&
      normalizeTeamSlugInput(editing) !== props.team.slug
    );
  };
  const normalizedTeamSlugPreview = () => {
    const editing = editingTeamSlug();
    if (editing === undefined || !hasTeamSlugChanged()) return undefined;
    if (getTeamSlugError(editing)) return undefined;

    const normalized = normalizeTeamSlugInput(editing);
    return normalized === editing ? undefined : normalized;
  };
  const canSaveTeamSlug = () => {
    const editing = editingTeamSlug();
    return (
      editing !== undefined &&
      hasTeamSlugChanged() &&
      !patchTeamMutation.isPending &&
      getTeamSlugError(editing) === undefined
    );
  };

  // The team-wide default link-share scope for newly shared items. NONE
  // (stored as null) means link sharing starts off.
  const defaultLinkShare = () =>
    getLinkShareScope(teamQuery.data?.team.default_link_share);

  const handleChangeDefaultLinkShare = (scope: LinkShareScope) => {
    if (!props.team.id || patchTeamMutation.isPending) return;
    if (scope === defaultLinkShare()) return;
    patchTeamMutation.mutate({
      teamId: props.team.id,
      request: { default_link_share: scope === NO_LINK_SHARE ? null : scope },
    });
  };

  const handleSelectDefaultLinkShare = (id: string) => {
    const option = LINK_SHARE_SCOPE_OPTIONS.find((scope) => scope.value === id);
    if (option) handleChangeDefaultLinkShare(option.value);
  };

  const linkShareDisabled = () =>
    patchTeamMutation.isPending || teamQuery.isLoading;

  const handleSaveTeamName = () => {
    const newName = editingTeamName()?.trim();
    if (!props.team.id || !newName) return;

    // Validate against the same schema as the create flow (e.g. max length)
    // so rename can't push a name the create path would reject.
    const parsed = teamNameSchema.safeParse(newName);
    if (!parsed.success) return;

    patchTeamMutation.mutate(
      { teamId: props.team.id, request: { name: parsed.data } },
      { onSuccess: () => setEditingTeamName(undefined) }
    );
  };

  const handleCancelTeamNameEdit = () => {
    setEditingTeamName(undefined);
  };

  const validateTeamSlug = (slug: string) => {
    const error = getTeamSlugError(slug);
    setTeamSlugError(error);
    return error === undefined;
  };

  const handleTeamSlugChange = (slug: string) => {
    setEditingTeamSlug(slug);
    validateTeamSlug(slug);
  };

  const handleSaveTeamSlug = () => {
    const editedSlug = editingTeamSlug();
    if (!props.team.id || editedSlug === undefined) return;
    if (!validateTeamSlug(editedSlug) || !hasTeamSlugChanged()) return;

    // Persist the normalized slug so the saved value matches the "Will save as"
    // preview (and the backend's UPPERCASE_UNDERSCORE format).
    patchTeamMutation.mutate(
      {
        teamId: props.team.id,
        request: { slug: normalizeTeamSlugInput(editedSlug) },
      },
      {
        onSuccess: () => {
          setEditingTeamSlug(undefined);
          setTeamSlugError(undefined);
        },
      }
    );
  };

  const handleCancelTeamSlugEdit = () => {
    setEditingTeamSlug(undefined);
    setTeamSlugError(undefined);
  };

  const handleCopyGithubAutolinkUrl = async () => {
    const targetUrl = buildTeamTaskAutolinkTargetUrl(
      props.team.slug,
      getWebOrigin()
    );
    try {
      await navigator.clipboard.writeText(targetUrl);
      return true;
    } catch (error) {
      console.error('Failed to copy GitHub autolink URL', error);
      toast.failure(t('settingsTeam.autolinkCopyFailed'));
      return false;
    }
  };

  const handleDeleteTeam = () => {
    if (!props.team.id) return;

    deleteTeamMutation.mutate(
      { teamId: props.team.id },
      {
        onSuccess: () => {
          setDeleteConfirmation('');
          setShowDeleteTeamModal(false);
        },
      }
    );
  };

  const handleDeleteTeamModalClose = (open: boolean) => {
    if (!open) {
      setDeleteConfirmation('');
      setShowDeleteTeamModal(false);
    }
  };

  return (
    <>
      <SettingsPage
        title={t('settingsTeam.team')}
        actions={
          <Show when={isOwner()}>
            <Button
              variant="danger"
              size="sm"
              onClick={() => setShowDeleteTeamModal(true)}
            >
              <TrashIcon class="size-4" />
              {t('settingsTeam.deleteTeam')}
            </Button>
          </Show>
        }
      >
        <SettingsSection title={t('settingsTeam.general')} target="General">
          <SettingsCard>
            <SettingsRow
              label={t('settingsTeam.name')}
              target="Name"
              description={t('settingsTeam.nameDescription')}
              hideDescriptionOnMobile
            >
              <Show
                when={isOwner()}
                fallback={
                  <ReadOnlyField
                    value={props.team.name}
                    tooltip={t('settingsTeam.nameOwnerOnly')}
                  />
                }
              >
                <div class="flex items-center gap-2">
                  <input
                    type="text"
                    value={teamNameValue()}
                    onInput={(e) => setEditingTeamName(e.currentTarget.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        if (hasTeamNameChanged() && editingTeamName()?.trim()) {
                          handleSaveTeamName();
                        }
                      } else if (e.key === 'Escape') {
                        handleCancelTeamNameEdit();
                        e.currentTarget.blur();
                      }
                    }}
                    placeholder={t('settingsTeam.enterTeamName')}
                    class="settings-input w-56 mobile:w-32"
                  />
                  <Show when={hasTeamNameChanged()}>
                    <SaveCancelButtons
                      onSave={handleSaveTeamName}
                      onCancel={handleCancelTeamNameEdit}
                      saveDisabled={
                        patchTeamMutation.isPending ||
                        !editingTeamName()?.trim()
                      }
                      pending={patchTeamMutation.isPending}
                    />
                  </Show>
                </div>
              </Show>
            </SettingsRow>

            <SettingsRow
              label={t('settingsTeam.slug')}
              target="Slug"
              description={t('settingsTeam.slugDescription')}
              hideDescriptionOnMobile
            >
              <Show
                when={isOwner()}
                fallback={
                  <ReadOnlyField
                    value={props.team.slug}
                    tooltip={t('settingsTeam.slugOwnerOnly')}
                  />
                }
              >
                <div class="flex items-center gap-2">
                  <div class="flex flex-col items-end gap-1 min-w-0">
                    <input
                      type="text"
                      value={teamSlugValue()}
                      onInput={(e) =>
                        handleTeamSlugChange(e.currentTarget.value)
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          if (canSaveTeamSlug()) handleSaveTeamSlug();
                        } else if (e.key === 'Escape') {
                          handleCancelTeamSlugEdit();
                          e.currentTarget.blur();
                        }
                      }}
                      placeholder={t('settingsTeam.enterSlug')}
                      class="settings-input w-56 mobile:w-32"
                      aria-invalid={!!teamSlugError()}
                    />
                    <Show when={teamSlugError()}>
                      <p class="text-xs text-failure-ink text-right">
                        {teamSlugError()}
                      </p>
                    </Show>
                    <Show when={normalizedTeamSlugPreview()}>
                      <p class="text-xs text-ink-muted text-right">
                        {t('settingsTeam.willSaveAs', {
                          slug: normalizedTeamSlugPreview() ?? '',
                        })}
                      </p>
                    </Show>
                  </div>
                  <Show when={hasTeamSlugInputChanged()}>
                    <SaveCancelButtons
                      onSave={handleSaveTeamSlug}
                      onCancel={handleCancelTeamSlugEdit}
                      saveDisabled={!canSaveTeamSlug()}
                      pending={patchTeamMutation.isPending}
                    />
                  </Show>
                </div>
              </Show>
            </SettingsRow>

            <SettingsRow
              label={t('settingsTeam.autolink')}
              target="GitHub autolink"
              description={
                <RichMessage
                  message={t('settingsTeam.autolinkDescription', {
                    prefix: `${props.team.slug}-`,
                  })}
                  tags={{ code: (text) => <code>{text}</code> }}
                />
              }
              hideDescriptionOnMobile
            >
              <CopyButton
                variant="secondary"
                size="sm"
                onClick={handleCopyGithubAutolinkUrl}
                icon={<CopyIcon class="size-4" />}
              >
                {t('settingsTeam.copyTarget')}
              </CopyButton>
            </SettingsRow>

            <Show when={isAdminOrOwner()}>
              <SettingsRow
                label={t('settingsTeam.defaultLinkSharing')}
                target="Default link sharing"
                description={t('settingsTeam.defaultLinkDescription')}
                hideDescriptionOnMobile
              >
                {/* The three options need about 550px side by side, which a
                    720px page leaves inside its padding and the row's; a
                    narrower page picks the same scope from a dropdown. */}
                <Tabs
                  touch="segmented"
                  aria-label={t('settingsTeam.defaultLinkScope')}
                  size="sm"
                  class="@max-[720px]/settings-page:hidden"
                  value={defaultLinkShare()}
                  options={LINK_SHARE_SCOPE_OPTIONS.map((option) => ({
                    value: option.value,
                    label: linkShareScopeLabel(option.value),
                    disabled: linkShareDisabled(),
                  }))}
                  onChange={handleChangeDefaultLinkShare}
                />
                <SettingsSelect
                  label={t('settingsTeam.defaultLinkScope')}
                  class="w-60 @[720px]/settings-page:hidden"
                  options={LINK_SHARE_SCOPE_OPTIONS.map((option) => ({
                    id: option.value,
                    name: linkShareScopeLabel(option.value),
                  }))}
                  value={defaultLinkShare()}
                  onChange={handleSelectDefaultLinkShare}
                  disabled={linkShareDisabled()}
                />
              </SettingsRow>
            </Show>
          </SettingsCard>
        </SettingsSection>

        <Show when={isAdminOrOwner()}>
          <TeamAccountManagers />
        </Show>
      </SettingsPage>

      <Dialog
        open={showDeleteTeamModal()}
        onOpenChange={handleDeleteTeamModalClose}
      >
        <Panel depth={2} class="max-h-[75vh] text-ink rounded-xl">
          <Panel.Header class="px-2 gap-1">
            <Dialog.CloseButton as={Button} variant="ghost" size="icon-sm">
              <XIcon class="size-3.5 touch:size-6 shrink-0 pointer-events-none" />
            </Dialog.CloseButton>
            <Dialog.Title as="span" class="text-sm font-medium p-0 m-0">
              {t('settingsTeam.deleteTeam')}
            </Dialog.Title>
          </Panel.Header>
          <Panel.Body class="p-3 flex flex-col gap-3">
            <p>
              <RichMessage
                message={t('settingsTeam.deleteBody', {
                  team: props.team.name,
                })}
                tags={{
                  team: (text) => <span class="font-medium">{text}</span>,
                }}
              />
            </p>
            <p class="text-sm text-ink-muted">
              <RichMessage
                message={t('settingsTeam.typeToConfirm', {
                  phrase: deleteConfirmationPhrase(),
                })}
                tags={{
                  phrase: (text) => (
                    <span class="font-medium text-ink">{text}</span>
                  ),
                }}
              />
            </p>
            <input
              type="text"
              value={deleteConfirmation()}
              onInput={(e) => setDeleteConfirmation(e.currentTarget.value)}
              placeholder={deleteConfirmationPhrase()}
              class="settings-input w-full"
            />
            <div class="flex justify-end gap-1 pt-2">
              <Button
                variant="ghost"
                disabled={deleteTeamMutation.isPending}
                onClick={() => handleDeleteTeamModalClose(false)}
              >
                {t('settingsTeam.cancel')}
              </Button>
              <Button
                variant="secondary"
                disabled={!canDeleteTeam() || deleteTeamMutation.isPending}
                onClick={handleDeleteTeam}
              >
                <Show
                  when={deleteTeamMutation.isPending}
                  fallback={t('settingsTeam.deleteTeam')}
                >
                  <Spinner size="sm" decorative />
                </Show>
              </Button>
            </div>
          </Panel.Body>
        </Panel>
      </Dialog>
    </>
  );
}
