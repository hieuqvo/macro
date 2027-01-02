import { t } from '@app/lib/i18n';
import { isTouchDevice } from '@core/mobile/isTouchDevice';
import { Tabs } from '@ui';
import type { CodeBlockMode } from './CodeContent';

export function CodeModeControl(props: {
  mode: CodeBlockMode;
  onModeChange: (mode: CodeBlockMode) => void;
}) {
  return (
    <Tabs
      aria-label="HTML views"
      size={isTouchDevice() ? 'md' : 'sm'}
      touch="inset"
      class="shrink-0"
      options={[
        { value: 'render', label: t('sharedParts.render') },
        { value: 'code', label: t('routineEditor.code') },
      ]}
      value={props.mode}
      onChange={props.onModeChange}
    />
  );
}
