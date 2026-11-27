import { Feather } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';

import { Button, Card, ScreenContainer } from '@/components';
import { TERMS_VERSION } from '@/data';
import { useAuth, useLocation, useNetworkStatus, useTrips } from '@/hooks';
import { isSupabaseConfigured, supabase, SUPABASE_PROJECT_URL } from '@/lib/supabase';
import { AppStackScreenProps } from '@/navigation/types';
import { notificationService, settingsService } from '@/services';
import { colors, radii, spacing, typography } from '@/theme';
import { haptics, mapSupabaseError } from '@/utils';

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}

function getProjectHost(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return 'Não configurado';
  }
}

export function SettingsScreen({ navigation }: AppStackScreenProps<'Settings'>) {
  const { user } = useAuth();
  const network = useNetworkStatus();
  const location = useLocation(false);
  const { trips, refreshTrips } = useTrips();

  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [isTestingNotification, setIsTestingNotification] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'online' | 'error'>('idle');
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [isTestingSync, setIsTestingSync] = useState(false);

  useEffect(() => {
    settingsService.getSettings().then((settings) => {
      setRemindersEnabled(settings.remindersEnabled);
    });
  }, []);

  const handleTestBackendSync = async () => {
    if (!isSupabaseConfigured) {
      setSyncStatus('error');
      setSyncMessage('Configure o arquivo .env com a URL e a chave do Supabase.');
      await haptics.warning();
      return;
    }

    setIsTestingSync(true);
    setSyncMessage(null);
    try {
      const { error } = await supabase
        .from('profiles')
        .select('id')
        .limit(1);

      if (error) {
        throw error;
      }

      await refreshTrips();
      setSyncStatus('online');
      setSyncMessage('Sincronizado com o PostgreSQL do Supabase.');
      await haptics.success();
    } catch (error) {
      setSyncStatus('error');
      setSyncMessage(
        mapSupabaseError(error, 'Não foi possível conectar ao servidor Supabase.'),
      );
      await haptics.warning();
    } finally {
      setIsTestingSync(false);
    }
  };

  const handleToggleReminders = async (enabled: boolean) => {
    setRemindersEnabled(enabled);
    await haptics.selection();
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
        await haptics.success();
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

  const backendOnline = isSupabaseConfigured && !network.isOffline && syncStatus !== 'error';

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
              <Feather name="cloud" size={18} color={colors.primary} />
            </View>
            <View style={styles.flexOne}>
              <Text style={styles.cardTitle}>Back-end em nuvem</Text>
              <Text style={styles.cardSubtitle}>
                Supabase (PostgreSQL, Auth e Storage)
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.statusPill,
              backendOnline ? styles.statusOnline : styles.statusOffline,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                backendOnline ? styles.statusTextOnline : styles.statusTextOffline,
              ]}
            >
              {backendOnline ? 'Conectado' : 'Indisponível'}
            </Text>
          </View>
        </View>

        <View style={styles.infoList}>
          <InfoRow label="Conta ativa" value={user?.email ?? 'Não autenticado'} />
          <InfoRow label="Projeto" value={getProjectHost(SUPABASE_PROJECT_URL)} />
          <InfoRow
            label="Viagens sincronizadas"
            value={`${trips.length} ${trips.length === 1 ? 'viagem' : 'viagens'}`}
          />
        </View>

        {syncMessage ? (
          <Text
            style={[
              styles.syncMessage,
              syncStatus === 'error' && styles.syncMessageError,
            ]}
          >
            {syncMessage}
          </Text>
        ) : null}

        <Button
          title="Testar conexão e sincronizar"
          variant="secondary"
          size="sm"
          leftIcon="refresh-cw"
          onPress={handleTestBackendSync}
          loading={isTestingSync}
          fullWidth
        />
      </Card>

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
        <View style={styles.cardTitleRow}>
          <View style={styles.iconCircle}>
            <Feather name="shield" size={18} color={colors.primary} />
          </View>
          <View style={styles.flexOne}>
            <Text style={styles.cardTitle}>Privacidade e LGPD</Text>
            <Text style={styles.cardSubtitle}>
              Transparência sobre armazenamento no Supabase
            </Text>
          </View>
        </View>

        <View style={styles.infoList}>
          <InfoRow label="Versão aceita" value={`v${user?.termsVersion ?? TERMS_VERSION}`} />
          <InfoRow
            label="Armazenamento"
            value="Supabase (PostgreSQL + Storage)"
          />
        </View>

        <Button
          title="Ler Termos de Uso e Privacidade"
          variant="outline"
          size="sm"
          leftIcon="file-text"
          onPress={() => navigation.navigate('Terms')}
          fullWidth
        />
      </Card>

      <Card style={[styles.card, styles.dangerCard]}>
        <View style={styles.cardTitleRow}>
          <View style={[styles.iconCircle, styles.dangerIconCircle]}>
            <Feather name="trash-2" size={18} color={colors.danger} />
          </View>
          <View style={styles.flexOne}>
            <Text style={[styles.cardTitle, styles.dangerTitle]}>Zona de perigo</Text>
            <Text style={styles.cardSubtitle}>
              Eliminação definitiva da conta e dos seus dados (LGPD)
            </Text>
          </View>
        </View>

        <Button
          title="Excluir minha conta"
          variant="danger"
          size="sm"
          leftIcon="user-x"
          onPress={() => navigation.navigate('DeleteAccount')}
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
    flexShrink: 1,
    textAlign: 'right',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  syncMessage: {
    ...typography.caption,
    color: colors.success,
  },
  syncMessageError: {
    color: colors.danger,
  },
  dangerCard: {
    borderColor: colors.dangerSoft,
  },
  dangerIconCircle: {
    backgroundColor: colors.dangerSoft,
  },
  dangerTitle: {
    color: colors.danger,
  },
  version: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
