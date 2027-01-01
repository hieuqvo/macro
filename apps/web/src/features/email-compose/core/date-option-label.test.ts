import {
  interfaceLanguage,
  interfaceLanguageReady,
  setInterfaceLanguage,
} from '@app/lib/i18n';
import { dateOptionLabel } from '@core/util/dateSearch/date-option-label';
import { expect, it, onTestFinished } from 'vitest';
import { dateOptionDetail } from './date-option-label';

const now = new Date(2027, 0, 1, 7);

it('words when a suggestion falls as date search does in English', () => {
  expect(dateOptionDetail(new Date(2027, 0, 2, 8), now)).toBe(
    'Tomorrow, 8:00 AM'
  );
  expect(dateOptionDetail(new Date(2027, 0, 3, 8), now)).toBe(
    'Sunday, Jan 3 at 8:00 AM'
  );
  expect(dateOptionDetail(new Date(2028, 0, 3, 8), now)).toBe(
    'Jan 3, 2028 at 8:00 AM'
  );
});

it('translates presets and keeps typed text', async () => {
  const language = interfaceLanguage();
  onTestFinished(() => setInterfaceLanguage(language));
  setInterfaceLanguage('vi');
  await interfaceLanguageReady(5000);
  const sunday = new Date(2027, 0, 3, 8);
  expect(dateOptionLabel('Tomorrow', sunday)).toBe('Ngày mai');
  expect(dateOptionLabel('Sunday', sunday)).toBe('Chủ Nhật');
  expect(dateOptionLabel('jan 3 at 9 AM', sunday)).toBe('jan 3 at 9 AM');
});
