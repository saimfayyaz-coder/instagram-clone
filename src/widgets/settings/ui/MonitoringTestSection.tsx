import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ListItem, ListSection } from '@/shared/ui';
import { APP_ICONS, TOAST_TYPES } from '@/shared/constants';
import { config } from '@/shared/config';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { showToast } from '@/shared/lib/toast';
import { monitoring } from '@/shared/lib/monitoring';
import { triggerNativeCrash } from '@/shared/lib/monitoring/setup';

const TEST_SOURCE = 'settings-monitoring-test';

// Throws while rendering, so the app error boundary shows its fallback screen
const RenderCrash: React.FC = () => {
  throw new Error('Monitoring test: render error');
};

// Staging-only buttons that send each kind of error, to check reports arrive in Sentry
export const MonitoringTestSection: React.FC = () => {
  const { t } = useTranslation();
  const [shouldBreak, setShouldBreak] = useState(false);

  const handleHandledError = useCallback(() => {
    monitoring.captureError(new Error('Monitoring test: handled error'), { source: TEST_SOURCE });
    showToast({
      message: t(TRANSLATION_KEYS.SETTINGS_TEST_HANDLED_ERROR_SENT),
      type: TOAST_TYPES.SUCCESS,
    });
  }, [t]);

  const handleRenderError = useCallback(() => setShouldBreak(true), []);

  const handleJsCrash = useCallback(() => {
    // Thrown outside React, so it reaches the global handler and closes the app
    setTimeout(() => {
      throw new Error('Monitoring test: JS crash');
    });
  }, []);

  if (!config.isStage) {
    return null;
  }

  return (
    <ListSection title={t(TRANSLATION_KEYS.SETTINGS_SECTION_MONITORING_TEST)}>
      {shouldBreak && <RenderCrash />}
      <ListItem
        icon={APP_ICONS.ALERT}
        title={t(TRANSLATION_KEYS.SETTINGS_TEST_HANDLED_ERROR)}
        onPress={handleHandledError}
      />
      <ListItem
        icon={APP_ICONS.ALERT}
        title={t(TRANSLATION_KEYS.SETTINGS_TEST_RENDER_ERROR)}
        onPress={handleRenderError}
        destructive
      />
      <ListItem
        icon={APP_ICONS.ALERT}
        title={t(TRANSLATION_KEYS.SETTINGS_TEST_JS_CRASH)}
        onPress={handleJsCrash}
        destructive
      />
      <ListItem
        icon={APP_ICONS.ALERT}
        title={t(TRANSLATION_KEYS.SETTINGS_TEST_NATIVE_CRASH)}
        onPress={triggerNativeCrash}
        destructive
      />
    </ListSection>
  );
};
