import { t } from '@app/lib/i18n';
import { type RosterAgent, rosterForAgentPicker } from './roster';

/** Keep ready-to-use choices ahead of agents that need setup. */
export function agentPickerGroups(roster: readonly RosterAgent[]) {
  const agents = rosterForAgentPicker(roster);
  return [
    {
      id: 'builtin' as const,
      label: t('agentsView.builtIn'),
      agents: agents.filter(
        (agent) => !agent.unavailableReason && agent.share === 'system'
      ),
    },
    {
      id: 'personal' as const,
      // A powered-off computer's agent is still one of yours, just off.
      label: t('agentsView.yourAgents'),
      agents: agents.filter(
        (agent) =>
          (!agent.unavailableReason || agent.poweredOff) &&
          agent.share !== 'system'
      ),
    },
    {
      id: 'connection' as const,
      label: t('agentsView.needsConnection'),
      agents: agents.filter(
        (agent) => agent.unavailableReason && !agent.poweredOff
      ),
    },
  ].filter((group) => group.agents.length > 0);
}
