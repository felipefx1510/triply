import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Button, Card, ScreenContainer } from '@/components';
import { useLocation, useNetworkStatus, useTrips } from '@/hooks';
import { AppStackScreenProps } from '@/navigation/types';
import { apiClient, notificationService, settingsService } from '@/services';
import { colors, radii, spacing, typography } from '@/theme';

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

export function SettingsScreen({ navigation }: AppStackScreenProps<'Settings'>) {
  const network = useNetworkStatus();
  const location = useLocation(false);
  const { resetTripsToSeed, refreshTrips } = useTrips();

  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [isTestingNotification, setIsTestingNotification] = useState(false);
  const [apiBaseUrl, setApiBaseUrl] = useState('');
  const [apiStatus, setApiStatus] = useState<'idle' | 'online' | 'error'>('idle');
  const [apiStatusMessage, setApiStatusMessage] = useState<string | null>(null);
  const [isTestingApi, setIsTestingApi] = useState(false);

  useEffect(() => {
    settingsService.getSettings().then((settings) => {
      setRemindersEnabled(settings.remindersEnabled);
      setApiBaseUrl(settings.apiBaseUrl);
    });
  }, []);

  const handleSaveAndTestApi = async () => {
    const trimmed = apiBaseUrl.trim();
    await settingsService.updateSettings({ apiBaseUrl: trimmed });

    if (!trimmed) {
      setApiStatus('idle');
      setApiStatusMessage('Modo 100% local ativado (AsyncStorage).');
      await Haptics.selectionAsync();
      return;
    }

    setIsTestingApi(true);
    setApiStatusMessage(null);
    try {
      const health = await apiClient.checkHealth(trimmed);
      setApiStatus('online');
      setApiStatusMessage(`Conectado a ${health.service} v${health.version}`);
      await refreshTrips();
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (error) {
      setApiStatus('error');
      setApiStatusMessage(
        error instanceof Error
          ? error.message
          : 'Servidor inacessível. O app continuará funcionando offline.',
      );
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } finally {
      setIsTestingApi(false);
    }
  };

  const handleToggleReminders = async (enabled: boolean) => {
    setRemindersEnabled(enabled);
    await Haptics.selectionAsync();
    await settingsService.updateSettings({ remindersEnabled: enabled });

    if (enabled) {
      const granted = await notificationService.requestPermission();
      if (!granted) {
        Alert.alert(
          'Permissão de notificações',
          'Ative as notificações nas configurações do aparelho para receber lembretes antes das viagens.',
        );
      }
    } else {
      await notificationService.cancelAllReminders();
    }
  };

  const handleTestNotification = async () => {
    setIsTestingNotification(true);
    try {
      const scheduled = await notificationService.scheduleTestReminder();
      if (scheduled) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        Alert.alert(
          'Lembrete agendado',
          'Uma notificação de teste chegará em 2 segundos.',
        );
      } else {
        Alert.alert(
          'Notificações bloqueadas',
          'Permita notificações para o Expo Go / Triply nas configurações do dispositivo.',
        );
      }
    } finally {
      setIsTestingNotification(false);
    }
  };

  const handleResetDemoData = () => {
    Alert.alert(
      'Restaurar dados iniciais',
      'Isso substituirá suas viagens atuais pelas viagens de demonstração do Triply. Deseja continuar?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Restaurar',
          style: 'destructive',
          onPress: async () => {
            await resetTripsToSeed();
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Alert.alert('Pronto', 'Viagens de demonstração restauradas.');
          },
        },
      ],
    );
  };

  return (
    <ScreenContainer
      scroll
      padded
      edges={['top', 'bottom']}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <Feather name="arrow-left" size={20} color={colors.primary} />
        </Pressable>
        <Text style={styles.title}>Configurações</Text>
      </View>

      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <View style={styles.iconCircle}>
              <Feather
                name={network.isOffline ? 'wifi-off' : 'wifi'}
                size={18}
                color={network.isOffline ? colors.danger : colors.primary}
              />
            </View>
            <View>
              <Text style={styles.cardTitle}>Rede e Wi-Fi</Text>
              <Text style={styles.cardSubtitle}>Status em tempo real do dispositivo</Text>
            </View>
          </View>

          <View
            style={[
              styles.statusPill,
              network.isOffline ? styles.statusOffline : styles.statusOnline,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                network.isOffline ? styles.statusTextOffline : styles.statusTextOnline,
              ]}
            >
              {network.isOffline ? 'Offline' : 'Online'}
            </Text>
          </View>
        </View>

        <View style={styles.infoList}>
          <InfoRow label="Tipo de rede" value={network.typeLabel} />
          <InfoRow
            label="Acesso à internet"
            value={network.isInternetReachable ? 'Disponível' : 'Indisponível'}
          />
          <InfoRow
            label="Endereço IP local"
            value={network.ipAddress ?? 'Não identificado'}
          />
          {network.isAirplaneMode !== null ? (
            <InfoRow
              label="Modo avião"
              value={network.isAirplaneMode ? 'Ativado' : 'Desativado'}
            />
          ) : null}
        </View>

        <Button
          title="Atualizar diagnóstico de rede"
          variant="outline"
          size="sm"
          leftIcon="refresh-cw"
          onPress={network.refresh}
          loading={network.isLoading}
          fullWidth
        />
      </Card>

      <Card style={styles.card}>
        <View style={styles.cardTitleRow}>
          <View style={styles.iconCircle}>
            <Feather name="map-pin" size={18} color={colors.primary} />
          </View>
          <View style={styles.flexOne}>
            <Text style={styles.cardTitle}>Localização (GPS)</Text>
            <Text style={styles.cardSubtitle}>
              {location.cityLabel
                ? `Atual: ${location.cityLabel}`
                : location.coords
                  ? `${location.coords.latitude.toFixed(4)}, ${location.coords.longitude.toFixed(4)}`
                  : 'Usada para destinos próximos e geotag de fotos'}
            </Text>
          </View>
        </View>

        <Button
          title={location.coords ? 'Atualizar localização GPS' : 'Ativar localização GPS'}
          variant="secondary"
          size="sm"
          leftIcon="navigation"
          onPress={async () => {
            const result = await location.requestLocation();
            if (!result && !location.canAskAgain) {
              Alert.alert(
                'Permissão de GPS',
                'A permissão de localização foi negada. Abra as configurações do aparelho para ativar.',
                [
                  { text: 'Cancelar', style: 'cancel' },
                  {
                    text: 'Abrir configurações',
                    onPress: () => {
                      Linking.openSettings().catch(() => {});
                    },
                  },
                ],
              );
            }
          }}
          loading={location.isLoading}
          fullWidth
        />
      </Card>

      <Card style={styles.card}>
        <View style={styles.switchRow}>
          <View style={styles.cardTitleRow}>
            <View style={styles.iconCircle}>
              <Feather name="bell" size={18} color={colors.primary} />
            </View>
            <View style={styles.flexOne}>
              <Text style={styles.cardTitle}>Lembretes de viagem</Text>
              <Text style={styles.cardSubtitle}>
                Avisar 1 dia antes da partida (09:00)
              </Text>
            </View>
          </View>

          <Switch
            value={remindersEnabled}
            onValueChange={handleToggleReminders}
            trackColor={{ false: colors.border, true: colors.primarySoft }}
            thumbColor={remindersEnabled ? colors.primary : colors.textSecondary}
          />
        </View>

        <Button
          title="Testar notificação local"
          variant="outline"
          size="sm"
          leftIcon="send"
          onPress={handleTestNotification}
          loading={isTestingNotification}
          fullWidth
        />
      </Card>

      <Card style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <View style={styles.iconCircle}>
              <Feather name="server" size={18} color={colors.primary} />
            </View>
            <View style={styles.flexOne}>
              <Text style={styles.cardTitle}>Servidor Back-end (REST)</Text>
              <Text style={styles.cardSubtitle}>
                Opcional — sincroniza viagens com fallback offline
              </Text>
            </View>
          </View>

          {apiStatus !== 'idle' ? (
            <View
              style={[
                styles.statusPill,
                apiStatus === 'online' ? styles.statusOnline : styles.statusOffline,
              ]}
            >
              <Text
                style={[
                  styles.statusText,
                  apiStatus === 'online'
                    ? styles.statusTextOnline
                    : styles.statusTextOffline,
                ]}
              >
                {apiStatus === 'online' ? 'Conectado' : 'Offline'}
              </Text>
            </View>
          ) : null}
        </View>

        <TextInput
          value={apiBaseUrl}
          onChangeText={setApiBaseUrl}
          placeholder="Ex.: http://192.168.0.10:3333"
          placeholderTextColor={colors.textSecondary}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          style={styles.urlInput}
        />

        {apiStatusMessage ? (
          <Text
            style={[
              styles.apiMessage,
              apiStatus === 'error' && styles.apiMessageError,
            ]}
          >
            {apiStatusMessage}
          </Text>
        ) : null}

        <Button
          title={apiBaseUrl.trim() ? 'Salvar e testar conexão' : 'Usar modo local'}
          variant="secondary"
          size="sm"
          leftIcon="cloud"
          onPress={handleSaveAndTestApi}
          loading={isTestingApi}
          fullWidth
        />
      </Card>

      <Card style={styles.card}>
        <View style={styles.cardTitleRow}>
          <View style={styles.iconCircle}>
            <Feather name="database" size={18} color={colors.primary} />
          </View>
          <View style={styles.flexOne}>
            <Text style={styles.cardTitle}>Dados locais</Text>
            <Text style={styles.cardSubtitle}>
              Armazenamento offline via AsyncStorage e FileSystem
            </Text>
          </View>
        </View>

        <Button
          title="Restaurar viagens de demonstração"
          variant="danger"
          size="sm"
          leftIcon="rotate-ccw"
          onPress={handleResetDemoData}
          fullWidth
        />
      </Card>

      <Text style={styles.version}>
        Triply v1.0.0 • Expo SDK 58 • Explore. Plan. Experience.
      </Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.78,
  },
  title: {
    ...typography.h1,
    color: colors.text,
  },
  card: {
    gap: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  flexOne: {
    flex: 1,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    ...typography.h3,
    color: colors.text,
  },
  cardSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 1,
  },
  statusPill: {
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.full,
  },
  statusOnline: {
    backgroundColor: colors.successSoft,
  },
  statusOffline: {
    backgroundColor: colors.dangerSoft,
  },
  statusText: {
    ...typography.caption,
  },
  statusTextOnline: {
    color: colors.success,
  },
  statusTextOffline: {
    color: colors.danger,
  },
  infoList: {
    backgroundColor: colors.background,
    borderRadius: radii.md,
    padding: spacing.md,
    gap: spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  infoLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  infoValue: {
    ...typography.caption,
    color: colors.text,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  urlInput: {
    height: 46,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    ...typography.bodySmall,
    color: colors.text,
  },
  apiMessage: {
    ...typography.caption,
    color: colors.success,
  },
  apiMessageError: {
    color: colors.danger,
  },
  version: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
