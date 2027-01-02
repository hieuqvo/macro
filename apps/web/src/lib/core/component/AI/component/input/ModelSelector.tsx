import { t } from '@app/lib/i18n';
import {
  DEFAULT_MODEL,
  MODEL_PRETTYNAME,
  Model,
  PAID_MODELS,
} from '@core/component/AI/constant';
import type { TModel } from '@core/component/AI/types';
import { isMobile } from '@core/mobile/isMobile';
import { virtualKeyboardVisible } from '@core/mobile/virtualKeyboard';
import { cn } from '@ui';
import { ModelCatalogPicker } from './ModelCatalogPicker';

/** A model and whether the current user may select it. */
export type ModelOption = { id: TModel; available: boolean };

type ModelSelectorProps = {
  selectedModel?: TModel;
  /** Per-model availability. Defaults to all models available. */
  models?: ModelOption[];
  onSelect: (model: TModel) => void;
  /** Called when an unavailable model is clicked (e.g. to open the paywall). */
  onLocked?: (model: TModel) => void;
  /** Collapse the trigger to just the provider icon (narrow inputs). */
  compact?: boolean;
};

const ALL_AVAILABLE: ModelOption[] = PAID_MODELS.map((id) => ({
  id,
  available: true,
}));

const MODEL_DESCRIPTION: Record<TModel, string> = {
  get [Model.sonnet55]() {
    return t('aiChat.modelSonnet');
  },
  get [Model.opus55]() {
    return t('aiChat.modelOpus');
  },
  get [Model.haiku55]() {
    return t('aiChat.modelHaiku');
  },
  get [Model.gpt63Astra]() {
    return t('aiChat.modelAstra');
  },
  get [Model.gpt62Sol]() {
    return t('aiChat.modelSol');
  },
  get [Model.gpt61Terra]() {
    return t('aiChat.modelTerra');
  },
  get [Model.gpt6Luna]() {
    return t('aiChat.modelLuna');
  },
  get [Model.gemini4Hydrogen]() {
    return t('aiChat.modelGemini');
  },
};

const isModel = (id: string): id is TModel =>
  PAID_MODELS.some((model) => model === id);

/** Chat's model selector: the shared catalog over the chat-routable models. */
export function ModelSelector(props: ModelSelectorProps) {
  const model = () => props.selectedModel ?? DEFAULT_MODEL;
  const options = () =>
    (props.models && props.models.length > 0
      ? props.models
      : ALL_AVAILABLE
    ).map((option) => ({
      id: option.id,
      label: MODEL_PRETTYNAME[option.id],
      description: MODEL_DESCRIPTION[option.id],
      locked: !option.available,
    }));

  return (
    <ModelCatalogPicker
      value={model()}
      options={options()}
      onSelect={(id) => {
        if (isModel(id)) props.onSelect(id);
      }}
      onLocked={(id) => {
        if (isModel(id)) props.onLocked?.(id);
      }}
      compact={props.compact || isMobile()}
      ariaLabel={t('aiChat.chooseModelCurrent', {
        model: MODEL_PRETTYNAME[model()],
      })}
      placement="top-end"
      triggerClass={cn(
        'h-8 w-auto gap-1.5 border-0 px-2 text-sm text-ink-subtle hover:bg-hover',
        'not-touch:h-[33.75px] not-touch:text-base not-touch:gap-[5.625px] not-touch:px-[7.5px] not-touch:light-mode:text-composer-placeholder not-touch:light-mode:font-normal',
        props.compact && 'not-touch:p-[3.75px]',
        isMobile() &&
          'touch:min-h-11 touch:min-w-11 justify-center rounded-full',
        isMobile() && !virtualKeyboardVisible() && 'hidden'
      )}
    />
  );
}
