import { t } from '@app/lib/i18n';
import Trash from '@icon/system/regular/trash.svg';
import { BaseTool } from './BaseTool';
import { createToolRenderer } from './ToolRenderer';

const handler = createToolRenderer({
  name: 'DeleteTag',
  render: (ctx) => (
    <BaseTool icon={Trash} renderContext={ctx.renderContext} type="call">
      {ctx.response ? t('aiTools.deletedTag') : t('aiTools.deleteTag')}
    </BaseTool>
  ),
});

export const deleteTagHandler = handler;
