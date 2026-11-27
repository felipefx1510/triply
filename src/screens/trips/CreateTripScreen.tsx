import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useMemo } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenContainer, TripForm } from '@/components';
import { useTripReminder, useTrips } from '@/hooks';
import { AppStackScreenProps } from '@/navigation/types';
import { TripFormValues } from '@/schemas';
import { colors, radii, spacing, typography } from '@/theme';
import { addDays, parseCurrencyInput, startOfToday, toISODate } from '@/utils';

export function CreateTripScreen({
  navigation,
  route,
}: AppStackScreenProps<'CreateTrip'>) {
  const { createTrip } = useTrips();
  const { scheduleForTrip } = useTripReminder();
  const initialDestinationId = route.params?.destinationId ?? '';

  const defaultValues = useMemo<TripFormValues>(() => {
    const today = startOfToday();
    return {
      name: '',
      destinationId: initialDestinationId,
      startDate: toISODate(addDays(today, 7)),
      endDate: toISODate(addDays(today, 11)),
      travelers: 2,
      budget: '',
      description: '',
    };
  }, [initialDestinationId]);

  const handleCreate = async (values: TripFormValues) => {
    try {
      const created = await createTrip({
        name: values.name,
        destinationId: values.destinationId,
        startDate: values.startDate,
        endDate: values.endDate,
        travelers: values.travelers,
        budget: parseCurrencyInput(values.budget),
        description: values.description,
      });

      await scheduleForTrip(created).catch(() => {});
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.replace('TripDetails', { tripId: created.id });
    } catch (error) {
      Alert.alert(
        'Erro ao criar viagem',
        error instanceof Error
          ? error.message
          : 'Não foi possível salvar sua viagem. Tente novamente.',
      );
    }
  };

  return (
    <ScreenContainer
      scroll
      keyboardAvoiding
      padded
      edges={['top', 'bottom']}
      contentContainerStyle={styles.content}
    >
      <View style={styles.topBar}>
        <View style={styles.topBarText}>
          <Text style={styles.title}>Nova viagem</Text>
          <Text style={styles.subtitle}>
            Preencha os dados para montar seu roteiro
          </Text>
        </View>

        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Fechar"
          style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
        >
          <Feather name="x" size={20} color={colors.primary} />
        </Pressable>
      </View>

      <TripForm
        mode="create"
        defaultValues={defaultValues}
        submitLabel="Criar viagem"
        onSubmit={handleCreate}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  topBarText: {
    flex: 1,
  },
  title: {
    ...typography.h1,
    color: colors.text,
  },
  subtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  closeButton: {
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
    opacity: 0.75,
  },
});
