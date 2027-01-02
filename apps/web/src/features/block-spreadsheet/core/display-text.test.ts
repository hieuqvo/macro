import { setInterfaceLanguage } from '@app/lib/i18n';
import { afterEach, expect, it, vi } from 'vitest';
import { sheetLabel, sheetMessageText } from './display-text';

afterEach(() => setInterfaceLanguage('en'));

it('translates shared labels and messages, with the names in them', async () => {
  setInterfaceLanguage('vi');
  await vi.waitFor(() =>
    expect(sheetLabel('Stacked column')).toBe('Cột chồng')
  );
  expect(sheetMessageText('This CSV is empty.')).toBe('Tệp CSV này trống.');
  expect(sheetMessageText('A sheet named “Costs” already exists.')).toBe(
    'Đã có trang tính tên “Costs”.'
  );
});

it('keeps text it does not know', () => {
  expect(sheetLabel('Added later')).toBe('Added later');
  expect(sheetMessageText('A message added later.')).toBe(
    'A message added later.'
  );
});
