import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { Trip } from '@/types';
import { addDays, parseISODate } from '@/utils';

import { settingsService } from './settingsService';

const ANDROID_CHANNEL_ID = 'triply-reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') {
    return;
  }
  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
    name: 'Lembretes de viagem',
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 200, 150, 200],
    lightColor: '#102B35',
  });
}

export const notificationService = {
  async requestPermission(): Promise<boolean> {
    if (Platform.OS === 'web') {
      return false;
    }

    try {
      await ensureAndroidChannel();
      const current = await Notifications.getPermissionsAsync();
      if (current.granted) {
        return true;
      }

      const requested = await Notifications.requestPermissionsAsync();
      return requested.granted;
    } catch {
      return false;
    }
  },

  async scheduleTripReminder(
    trip: Pick<Trip, 'id' | 'name' | 'startDate'>,
  ): Promise<string | undefined> {
    if (Platform.OS === 'web') {
      return undefined;
    }

    try {
      const settings = await settingsService.getSettings();
      if (!settings.remindersEnabled) {
        return undefined;
      }

      const granted = await this.requestPermission();
      if (!granted) {
        return undefined;
      }

      const reminderDate = addDays(parseISODate(trip.startDate), -1);
      reminderDate.setHours(9, 0, 0, 0);

      if (reminderDate.getTime() <= Date.now()) {
        return undefined;
      }

      return await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Sua viagem começa amanhã!',
          body: `Prepare as malas para "${trip.name}" e confira seu checklist no Triply.`,
          data: { tripId: trip.id },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: reminderDate,
          channelId: Platform.OS === 'android' ? ANDROID_CHANNEL_ID : undefined,
        },
      });
    } catch {
      return undefined;
    }
  },

  async scheduleTestReminder(): Promise<boolean> {
    if (Platform.OS === 'web') {
      return false;
    }

    const granted = await this.requestPermission();
    if (!granted) {
      return false;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Lembrete Triply ativado',
        body: 'Você receberá avisos um dia antes das suas próximas viagens.',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 2,
        channelId: Platform.OS === 'android' ? ANDROID_CHANNEL_ID : undefined,
      },
    });
    return true;
  },

  async cancelReminder(notificationId?: string): Promise<void> {
    if (Platform.OS === 'web' || !notificationId) {
      return;
    }
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch {
      // Ignora caso a notificação já tenha sido disparada ou cancelada
    }
  },

  async cancelAllReminders(): Promise<void> {
    if (Platform.OS === 'web') {
      return;
    }
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch {
      // Ignora erro em ambientes sem suporte
    }
  },
};
