import { t } from '@app/lib/i18n';
import { propertyPillClasses } from '@property/extractors/property-pill-classes';
import { Badge } from '@ui';
import { bookingAbandoned, bookingIsPast } from '../core/booking-list';
import type { Booking } from '../core/types';

export function BookingStatus(props: { booking: Booking; class?: string }) {
  const label = () => {
    if (props.booking.status === 'pending')
      return t('bookingsList.unconfirmed');
    if (bookingAbandoned(props.booking)) return t('bookingsList.notOnCalendar');
    if (props.booking.status === 'failed') return t('bookingsList.syncFailed');
    if (props.booking.status === 'processing') return t('bookingsList.syncing');
    if (props.booking.status === 'cancelled')
      return t('bookingsList.cancelled');
    if (props.booking.attendance === 'guestNoShow')
      return t('bookingsList.guestNoShow');
    if (props.booking.attendance === 'hostNoShow')
      return t('bookingsList.hostNoShow');
    if (props.booking.attendance === 'attended')
      return t('bookingsList.attended');
    return bookingIsPast(props.booking, Date.now())
      ? t('bookingsList.ended')
      : t('bookingsList.confirmed');
  };
  return (
    <Badge
      variant="outline"
      size="md"
      class={propertyPillClasses({
        variant: 'outline',
        size: 'md',
        readOnly: true,
        class: props.class,
      })}
      classList={{
        'text-success':
          props.booking.status === 'confirmed' &&
          (props.booking.attendance === 'attended' ||
            !bookingIsPast(props.booking, Date.now())),
        'text-warning':
          props.booking.status === 'pending' ||
          props.booking.status === 'processing',
        'text-failure':
          props.booking.status !== 'cancelled' &&
          (props.booking.status === 'failed' ||
            props.booking.attendance === 'guestNoShow' ||
            props.booking.attendance === 'hostNoShow'),
      }}
    >
      <span
        aria-hidden="true"
        class="size-1.5 shrink-0 rounded-full bg-current"
      />
      <span class="min-w-0 break-words">{label()}</span>
    </Badge>
  );
}
