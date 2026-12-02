import type { ComponentType } from 'react';
import { HotUpdater, insights } from '@hot-updater/react-native';
import { config } from '@/shared/config';

// Checks for an OTA bundle on launch. New bundles download in the background and apply on the
// next launch; bundles deployed with --force-update reload the app as soon as they arrive.
export const withOtaUpdates = <P extends object>(App: ComponentType<P>): ComponentType<P> => {
  if (!config.otaUrl) {
    return App;
  }

  const hotUpdater = HotUpdater.init({
    baseURL: config.otaUrl,
    requestHeaders: { 'x-api-key': config.otaApiKey },
    // Reports installs, crashes and failed downloads to the OTA console
    plugins: [insights()],
    onError: error => console.warn('[OTA]', error),
  });

  return hotUpdater.wrap({ updateStrategy: 'appVersion' })(App);
};
