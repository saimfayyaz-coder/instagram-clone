import React from 'react';
import { useTranslation } from 'react-i18next';
import { Screen } from '@/shared/ui/layout/Screen';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { commonStyles } from '@/shared/theme';
import { APP_ICONS } from '@/shared/constants';
import { EmptyState } from './EmptyState';

export interface ErrorFallbackViewProps {
  onRetry: () => void;
}

// Shown by the app error boundary in place of a screen that crashed while rendering
export const ErrorFallbackView: React.FC<ErrorFallbackViewProps> = ({ onRetry }) => {
  const { t } = useTranslation();

  return (
    <Screen safeAreaEdges={['top', 'bottom']} contentStyle={commonStyles.centerFlex}>
      <EmptyState
        icon={APP_ICONS.ALERT}
        title={t(TRANSLATION_KEYS.COMMON_ERROR)}
        actionLabel={t(TRANSLATION_KEYS.COMMON_TRY_AGAIN)}
        onAction={onRetry}
      />
    </Screen>
  );
};
