import { t } from '@app/lib/i18n';
import { ToggleSwitch } from '@ui';
import { Spinner } from '@ui/components/Spinner';
import { Show } from 'solid-js';
import {
  SettingsCard,
  SettingsRow,
  SettingsSection,
} from '../../settings/primitives';
import { useIsTeamAdmin, useTeamCrmConfig } from './use-crm';

function PersonalEmailsRow() {
  const isTeamAdmin = useIsTeamAdmin();
  const settings = useTeamCrmConfig();
  const excluded = () => settings.config().excludePersonalEmails ?? true;
  return (
    <SettingsRow
      label={t('crm.settingsKeepPersonalOut')}
      target="Keep personal emails out"
      description={
        isTeamAdmin()
          ? t('crm.settingsKeepPersonalOutDescription')
          : t('crm.settingsKeepPersonalOutAdminOnly')
      }
    >
      <Show when={settings.update.isPending}>
        <Spinner
          size="sm"
          label={t('crm.savingSettings')}
          class="text-ink-muted"
        />
      </Show>
      <ToggleSwitch
        size="md"
        label={t('crm.settingsKeepPersonalOut')}
        labelClass="sr-only"
        checked={excluded()}
        disabled={
          !isTeamAdmin() || settings.isLoading() || settings.update.isPending
        }
        onChange={(next) =>
          settings.update.mutate({ excludePersonalEmails: next })
        }
      />
    </SettingsRow>
  );
}

/** Team controls over what email sync brings into the CRM. */
export function EmailSyncSection() {
  return (
    <SettingsSection title={t('crm.settingsEmailSync')} target="Email sync">
      <SettingsCard>
        <PersonalEmailsRow />
      </SettingsCard>
    </SettingsSection>
  );
}
