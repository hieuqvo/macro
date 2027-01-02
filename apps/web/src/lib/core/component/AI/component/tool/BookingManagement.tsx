import { t } from '@app/lib/i18n';
import Calendar from '@icon/system/regular/calendar.svg';
import { createSignal } from 'solid-js';
import { BaseTool } from './BaseTool';
import { Tool } from './Tool';
import { createToolRenderer } from './ToolRenderer';

type BookingManagementTool =
  | 'ReadBookingSettings'
  | 'UpdateBookingSettings'
  | 'ListBookings'
  | 'GetBookingInsights'
  | 'GetBookingRescheduleSlots'
  | 'ChangeBooking';

function bookingManagementHandler(
  name: BookingManagementTool,
  label: () => string
) {
  return createToolRenderer({
    name,
    render: (ctx) => {
      const [expanded, setExpanded] = createSignal(false);
      const result = () => ctx.response?.data;
      const status = () => {
        const data = result();
        if (data === undefined) return undefined;
        if ('bookings' in data)
          return t('aiTools.bookingCount', { count: data.bookings.length });
        if ('slots' in data)
          return t('aiTools.timeCount', { count: data.slots.length });
        if ('current' in data)
          return t('aiToolCounts.anyEvents', {
            count: data.current.counts.total,
          });
        if ('status' in data) return data.status;
        return name === 'UpdateBookingSettings'
          ? t('aiTools.saved')
          : t('aiTools.loaded');
      };
      return (
        <BaseTool
          icon={Calendar}
          type="call"
          renderContext={ctx.renderContext}
          response={
            expanded() && result() !== undefined ? (
              <pre class="max-h-96 overflow-auto whitespace-pre-wrap break-words p-3 text-xs">
                {JSON.stringify(result(), null, 2)}
              </pre>
            ) : undefined
          }
        >
          <span class="min-w-0 flex-1">{label()}</span>
          <Tool.ResultToggle
            expanded={expanded()}
            onToggle={() => setExpanded((value) => !value)}
            showToggle={result() !== undefined}
            status={status()}
          />
        </BaseTool>
      );
    },
  });
}

export const readBookingSettingsHandler = bookingManagementHandler(
  'ReadBookingSettings',
  () => t('aiTools.readBookingSettings')
);
export const updateBookingSettingsHandler = bookingManagementHandler(
  'UpdateBookingSettings',
  () => t('aiTools.updateBookingSettings')
);
export const listBookingsHandler = bookingManagementHandler(
  'ListBookings',
  () => t('aiTools.listBookings')
);
export const getBookingInsightsHandler = bookingManagementHandler(
  'GetBookingInsights',
  () => t('aiTools.bookingInsights')
);
export const getBookingRescheduleSlotsHandler = bookingManagementHandler(
  'GetBookingRescheduleSlots',
  () => t('aiTools.findReplacementTimes')
);
export const changeBookingHandler = bookingManagementHandler(
  'ChangeBooking',
  () => t('aiTools.changeBooking')
);
