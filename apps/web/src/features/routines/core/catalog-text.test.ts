import { setInterfaceLanguage } from '@app/lib/i18n';
import { afterEach, expect, it, vi } from 'vitest';
import { TEST_CATALOG } from '../tests/catalog';
import { translatedTemplate } from './catalog-text';
import { describeTrigger, newScheduleTrigger } from './routine-triggers';

const inbox = TEST_CATALOG.find((entry) => entry.key === 'inbox');
if (!inbox) throw new Error('The test catalog has no inbox routine');

afterEach(() => setInterfaceLanguage('en'));

it('leaves the catalog as the server sends it in English', () => {
  expect(translatedTemplate(inbox)).toEqual(inbox);
});

it('translates what people read and keeps what AI reads', async () => {
  setInterfaceLanguage('vi');
  await vi.waitFor(() =>
    expect(translatedTemplate(inbox)).toMatchObject({
      title: 'Sắp xếp hộp thư đến của tôi',
      action: 'Gắn nhãn bằng AI',
      code: { title: 'Gắn nhãn theo chủ đề' },
      instructions: inbox.instructions,
    })
  );
  // A routine added later keeps its own text until it's translated.
  const added = { ...inbox, title: 'A routine added later' };
  expect(translatedTemplate(added).title).toBe('A routine added later');
});

it('translates the writing style a sentence shows', async () => {
  setInterfaceLanguage('vi');
  const value =
    'Keep it as short as a reply I would write myself, friendly and direct.';
  const drafts = {
    ...inbox,
    code: {
      ...inbox.code,
      type: 'code' as const,
      code: '',
      knobs: [{ type: 'text' as const, name: 'style', label: '', value }],
    },
  };
  await vi.waitFor(() =>
    expect(translatedTemplate(drafts).code).toMatchObject({
      knobs: [{ value: expect.stringContaining('Viết ngắn gọn') }],
    })
  );
});

it('says when a routine runs in the interface language', async () => {
  setInterfaceLanguage('vi');
  const weekly = { ...newScheduleTrigger('week'), daysOfWeek: ['2', '4', '6'] };
  await vi.waitFor(() =>
    expect(describeTrigger(weekly)).toBe('T2, T4 và T6 lúc 9:00')
  );
  expect(describeTrigger({ ...newScheduleTrigger('month') })).toBe(
    'Ngày 1 hằng tháng lúc 9:00'
  );
});
