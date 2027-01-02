import { t } from '@app/lib/i18n';
import { McpSetupCards } from '@core/component/AI/component/McpSetupCards';
import { SettingsPage, SettingsSection } from './primitives';

/**
 * The "MCP server" tab: setup instructions for pointing other agents and MCP
 * clients (Claude Code, Codex, IDEs, ...) at Macro's own MCP server. Managing
 * Macro's outbound connectors lives on the Integrations tab (see
 * `Integrations.tsx`).
 */
export function Agent() {
  return (
    <SettingsPage
      title={t('settingsMcp.title')}
      description={t('settingsMcp.description')}
    >
      <SettingsSection
        title={t('settingsMcp.connectClient')}
        target="Connect a client"
      >
        <McpSetupCards class="max-w-none" />
      </SettingsSection>
    </SettingsPage>
  );
}
