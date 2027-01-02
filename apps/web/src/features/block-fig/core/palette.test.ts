import { interfaceLanguageReady, setInterfaceLanguage } from '@app/lib/i18n';
import { afterEach, describe, expect, it } from 'vitest';
import { paletteActions } from './palette';

describe('paletteActions', () => {
  afterEach(() => setInterfaceLanguage('en'));

  it('names and finds actions in the interface language', async () => {
    expect(paletteActions('undo').map((action) => action.id)).toContain('undo');
    setInterfaceLanguage('vi');
    await interfaceLanguageReady(5000);
    const undo = paletteActions('').find((action) => action.id === 'undo');
    expect(undo?.label).toBe('Hoàn tác');
    expect(paletteActions('hoàn').map((action) => action.id)).toContain('undo');
  });
});
