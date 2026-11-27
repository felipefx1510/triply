import { Feather } from '@expo/vector-icons';
import React, { ComponentProps } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Avatar, Button, Card, ScreenContainer } from '@/components';
import { useAuth, useTrips } from '@/hooks';
import { MainTabScreenProps } from '@/navigation/types';
import { colors, radii, spacing, typography } from '@/theme';
import { getTripDurationDays } from '@/utils';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

interface MenuRowProps {
  icon: FeatherIconName;
  label: string;
  subtitle: string;
  onPress: () => void;
}

function MenuRow({ icon, label, subtitle, onPress }: MenuRowProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}
    >
      <View style={styles.menuIcon}>
        <Feather name={icon} size={18} color={colors.primary} />
      </View>
      <View style={styles.menuText}>
        <Text style={styles.menuLabel}>{label}</Text>
        <Text style={styles.menuSubtitle}>{subtitle}</Text>
      </View>
      <Feather name="chevron-right" size={18} color={colors.textSecondary} />
    </Pressable>
  );
}

export function ProfileScreen({ navigation }: MainTabScreenProps<'Profile'>) {
  const { user, signOut } = useAuth();
  const { trips } = useTrips();

  const totalDays = trips.reduce(
    (sum, trip) => sum + getTripDurationDays(trip.startDate, trip.endDate),
    0,
  );
  const uniqueDestinations = new Set(trips.map((trip) => trip.destinationId)).size;

  const handleConfirmLogout = () => {
    Alert.alert(
      'Sair da conta',
      'Tem certeza de que deseja encerrar sua sessão no Triply?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: () => {
            signOut();
          },
        },
      ],
    );
  };

  return (
    <ScreenContainer scroll padded contentContainerStyle={styles.content}>
      <Text style={styles.screenTitle}>Perfil</Text>

      <Card style={styles.profileCard}>
        <Pressable
          onPress={() => navigation.navigate('EditProfile')}
          accessibilityRole="button"
          accessibilityLabel="Editar foto e dados do perfil"
          style={({ pressed }) => [styles.avatarWrapper, pressed && styles.pressed]}
        >
          <Avatar
            name={user?.name ?? 'Viajante'}
            imageUrl={user?.avatarUrl}
            size={82}
          />
          <View style={styles.avatarEditBadge}>
            <Feather name="camera" size={13} color={colors.white} />
          </View>
        </Pressable>
        <Text style={styles.userName}>{user?.name ?? 'Viajante Triply'}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>

        <View style={styles.memberBadge}>
          <Feather name="compass" size={13} color={colors.primary} />
          <Text style={styles.memberBadgeText}>Viajante Triply</Text>
        </View>
      </Card>

      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{trips.length}</Text>
          <Text style={styles.statLabel}>Viagens</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{totalDays}</Text>
          <Text style={styles.statLabel}>Dias</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statValue}>{uniqueDestinations}</Text>
          <Text style={styles.statLabel}>Destinos</Text>
        </Card>
      </View>

      <Card padded={false} style={styles.menuCard}>
        <MenuRow
          icon="edit-3"
          label="Editar perfil"
          subtitle="Altere seu nome, e-mail e foto de perfil"
          onPress={() => navigation.navigate('EditProfile')}
        />
        <View style={styles.divider} />
        <MenuRow
          icon="sliders"
          label="Configurações"
          subtitle="Conectividade, lembretes e armazenamento"
          onPress={() => navigation.navigate('Settings')}
        />
        <View style={styles.divider} />
        <MenuRow
          icon="plus-circle"
          label="Planejar nova viagem"
          subtitle="Crie um novo roteiro personalizado"
          onPress={() => navigation.navigate('CreateTrip')}
        />
        <View style={styles.divider} />
        <MenuRow
          icon="briefcase"
          label="Minhas viagens"
          subtitle="Acesse suas viagens futuras e concluídas"
          onPress={() => navigation.navigate('MyTrips')}
        />
        <View style={styles.divider} />
        <MenuRow
          icon="compass"
          label="Explorar destinos"
          subtitle="Descubra novos lugares para visitar"
          onPress={() => navigation.navigate('Explore')}
        />
      </Card>

      <Button
        title="Sair da conta"
        variant="danger"
        leftIcon="log-out"
        onPress={handleConfirmLogout}
        fullWidth
        size="lg"
      />

      <Text style={styles.versionText}>Triply v1.0.0 • Explore. Plan. Experience.</Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  screenTitle: {
    ...typography.display,
    color: colors.text,
  },
  profileCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.xs + 2,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatarEditBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    ...typography.h1,
    color: colors.text,
    marginTop: spacing.sm,
  },
  userEmail: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  memberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.full,
    marginTop: spacing.xs,
  },
  memberBadgeText: {
    ...typography.caption,
    color: colors.primary,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm + 2,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md + 2,
    paddingHorizontal: spacing.sm,
    gap: 2,
  },
  statValue: {
    ...typography.h1,
    color: colors.primary,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  menuCard: {
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: radii.md,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: {
    flex: 1,
    gap: 2,
  },
  menuLabel: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  menuSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginLeft: spacing.lg + 38 + spacing.md,
  },
  pressed: {
    backgroundColor: colors.background,
  },
  versionText: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});
