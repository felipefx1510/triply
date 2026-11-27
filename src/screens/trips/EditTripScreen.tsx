import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useMemo } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { EmptyState, ScreenContainer, TripForm } from '@/components';
import { useTripReminder, useTrips } from '@/hooks';
import { AppStackScreenProps } from '@/navigation/types';
import { TripFormValues } from '@/schemas';
import { colors, radii, spacing, typography } from '@/theme';
import { parseCurrencyInput } from '@/utils';

export function EditTripScreen({
  navigation,
  route,
}: AppStackScreenProps<'EditTrip'>) {
  const { getTripById, updateTrip } = useTrips();
  const { scheduleForTrip } = useTripReminder();
  const trip = getTripById(route.params.tripId);

  const defaultValues = useMemo<TripFormValues | null>(() => {
    if (!trip) {
      return null;
    }
    return {
      name: trip.name,
      destinationId: trip.destinationId,
      startDate: trip.startDate,
      endDate: trip.endDate,
      travelers: trip.travelers,
      budget: String(trip.budget),
      description: trip.description ?? '',
    };
  }, [trip]);

  if (!trip || !defaultValues) {
    return (
      <ScreenContainer padded edges={['top', 'bottom']}>
        <EmptyState
          icon="alert-circle"
          title="Viagem não encontrada"
          description="Não foi possível carregar os dados desta viagem para edição."
          actionLabel="Voltar"
          onActionPress={() => navigation.goBack()}
          style={styles.center}
        />
      </ScreenContainer>
    );
  }

  const handleUpdate = async (values: TripFormValues) => {
    try {
      const updated = await updateTrip(trip.id, {
        name: values.name,
        destinationId: values.destinationId,
        startDate: values.startDate,
        endDate: values.endDate,
        travelers: values.travelers,
        budget: parseCurrencyInput(values.budget),
        description: values.description,
      });

      await scheduleForTrip(updated).catch(() => {});
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.goBack();
    } catch (error) {
      Alert.alert(
        'Erro ao atualizar viagem',
        error instanceof Error
          ? error.message
          : 'Não foi possível salvar as alterações. Tente novamente.',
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
          <Text style={styles.title}>Editar viagem</Text>
          <Text style={styles.subtitle}>
            Ajuste datas, viajantes ou orçamento sem perder seu roteiro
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
        mode="edit"
        defaultValues={defaultValues}
        submitLabel="Salvar alterações"
        onSubmit={handleUpdate}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
  },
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
