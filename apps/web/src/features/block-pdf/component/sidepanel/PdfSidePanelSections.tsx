import { AskMacroButton } from '@app/features/chat/ChatWithAgentButton';
import { t } from '@app/lib/i18n';
import { HeaderActionGroup } from '@components/app/HeaderActionGroup';
import {
  FileDetailsSection,
  FilePropertiesSection,
  SidePanel,
} from '@components/app/side-panel';
import { useBlockId } from '@core/block';
import { blockMetadataSignal } from '@core/signal/load';
import { useBlockDocumentName } from '@core/util/currentBlockDocumentName';

export function PdfSidePanelSections() {
  return (
    <>
      <SidePanel.HeaderActions>
        <PdfHeaderActions />
      </SidePanel.HeaderActions>
      <FileDetailsSection order={20} />
      <FilePropertiesSection order={30} />
    </>
  );
}

function PdfHeaderActions() {
  const documentId = useBlockId();
  const name = useBlockDocumentName(t('pdfView.unknownName'));
  const fileType = () => blockMetadataSignal()?.fileType;

  return (
    <HeaderActionGroup label={t('pdfView.actions')}>
      <AskMacroButton
        grouped
        entity={{
          type: 'document',
          id: documentId,
          name: name(),
          fileType: fileType(),
        }}
      />
    </HeaderActionGroup>
  );
}
