import { t } from '@app/lib/i18n';
import { Tabs } from '@ui';
import type { AvailabilityChange } from '../core/availability';

export function AvailabilityTypePicker(props: {
  mode: AvailabilityChange['mode'];
  label?: string;
  disabled?: boolean;
  onChange: (mode: AvailabilityChange['mode']) => void;
}) {
  return (
    <Tabs
      touch="pills"
      aria-label={props.label ?? t('scheduleHours.type')}
      size="sm"
      disabled={props.disabled}
      options={[
        { value: 'available', label: t('scheduleHours.available') },
        { value: 'unavailable', label: t('scheduleHours.unavailable') },
      ]}
      value={props.mode}
      onChange={props.onChange}
    />
  );
}
