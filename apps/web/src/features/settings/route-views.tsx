import { t } from '@app/lib/i18n';
import { useSplitPanelOrThrow } from '@components/app/split-layout/layoutUtils';
import { createEffect } from 'solid-js';
import { SettingsPanelComponentWrapper } from './Settings';

export function SettingsRouteView() {
  const panel = useSplitPanelOrThrow();
  createEffect(() => panel.handle.setDisplayName(t('nav.settings')));
  return <SettingsPanelComponentWrapper />;
}
