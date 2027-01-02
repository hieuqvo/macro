import { t } from '@app/lib/i18n';
import Newspaper from '@icon/system/regular/newspaper.svg';
import { BaseTool } from './BaseTool';
import { createToolRenderer } from './ToolRenderer';

const handler = createToolRenderer({
  name: 'ReadCallRecord',
  render: (ctx) => (
    <BaseTool type="call" icon={Newspaper} renderContext={ctx.renderContext}>
      {t('aiTools.read')}{' '}
      <span class="text-ink">{t('aiTools.callTranscript')}</span>
    </BaseTool>
  ),
});

export const readCallRecordHandler = handler;
