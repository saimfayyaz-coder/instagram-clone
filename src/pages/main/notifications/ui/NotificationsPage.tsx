import React, { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Header, Screen } from '@/shared/ui';
import {
  AppNotification,
  toNotificationTarget,
  useMarkNotificationsSeen,
} from '@/entities/notification';
import { openNotificationTarget } from '@/features/push-notifications';
import { NotificationsWidget } from '@/widgets/notifications';
import { MAIN_ROUTES } from '@/shared/constants';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { MainStackParamList } from '@/shared/types';

export const NotificationsPage: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  useMarkNotificationsSeen();

  const handleGoBack = useCallback(() => navigation.goBack(), [navigation]);

  const handlePressNotification = useCallback((notification: AppNotification) => {
    const target = toNotificationTarget(notification);
    if (target) openNotificationTarget(target);
  }, []);

  const handlePressSender = useCallback(
    ({ sender }: AppNotification) => {
      navigation.navigate(MAIN_ROUTES.USER_PROFILE, { userId: sender.id, username: sender.username });
    },
    [navigation],
  );

  return (
    <Screen header={<Header title={t(TRANSLATION_KEYS.NOTIFICATIONS_TITLE)} onBack={handleGoBack} />}>
      <NotificationsWidget
        onPressNotification={handlePressNotification}
        onPressSender={handlePressSender}
      />
    </Screen>
  );
};
