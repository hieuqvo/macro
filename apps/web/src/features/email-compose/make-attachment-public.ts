import { analytics } from '@app/lib/analytics';
import { t } from '@app/lib/i18n';
import { toast } from '@core/component/Toast/Toast';
import { Telemetry } from '@macro-inc/observability';
import { ensureEmailAttachmentPublic } from '@queries/email/integration';

export const makeAttachmentPublic = async (attachmentId: string) => {
  const result = await ensureEmailAttachmentPublic(attachmentId);
  if (!result) return;
  if (!result.isErr()) {
    toast.success(t('emailCompose.attachmentPublic'), {
      subtext: t('emailCompose.attachmentPublicDetail'),
    });
    analytics.track('share_entity', {
      entityType: 'email_attachment',
      entityId: attachmentId,
      shareMethod: 'attachment_public',
      accessLevel: 'view',
    });
  } else {
    toast.alert(t('emailCompose.attachmentPrivate'), {
      subtext: t('emailCompose.attachmentPrivateDetail'),
    });
    Telemetry.error('Failed to make attachment public', {
      errors: JSON.stringify(result.error),
    });
  }
};
