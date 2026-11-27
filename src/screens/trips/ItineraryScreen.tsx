import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  Button,
  DaySection,
  EmptyState,
  FormDateField,
  FormTextField,
  ScreenContainer,
} from '@/components';
import { useTrips } from '@/hooks';
import { AppStackScreenProps } from '@/navigation/types';
import { ActivityFormValues, activitySchema } from '@/schemas';
import { colors, radii, spacing, typography } from '@/theme';

export function ItineraryScreen({
  navigation,
  route,
}: AppStackScreenProps<'Itinerary'>) {
  const { getTripById, addActivity, removeActivity } = useTrips();
  const trip = getTripById(route.params.tripId);

  const [selectedDayNumber, setSelectedDayNumber] = useState<number | null>(null);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<ActivityFormValues>({
    resolver: zodResolver(activitySchema),
    defaultValues: {
      time: '09:00',
      title: '',
      location: '',
      description: '',
    },
  });

  if (!trip) {
    return (
      <ScreenContainer padded edges={['top', 'bottom']}>
        <EmptyState
          icon="alert-circle"
          title="Roteiro indisponível"
          description="Não foi possível encontrar os dados desta viagem."
          actionLabel="Voltar"
          onActionPress={() => navigation.goBack()}
          style={styles.notFound}
        />
      </ScreenContainer>
    );
  }

  const totalActivities = trip.itinerary.reduce(
    (sum, day) => sum + day.activities.length,
    0,
  );

  const openAddModal = (dayNumber: number) => {
    reset({
      time: '09:00',
      title: '',
      location: '',
      description: '',
    });
    setSelectedDayNumber(dayNumber);
  };

  const closeAddModal = () => {
    setSelectedDayNumber(null);
  };

  const onSubmitActivity = async (values: ActivityFormValues) => {
    if (selectedDayNumber === null) {
      return;
    }

    try {
      await addActivity(trip.id, selectedDayNumber, {
        time: values.time,
        title: values.title,
        location: values.location,
        description: values.description,
      });
      closeAddModal();
    } catch (error) {
      Alert.alert(
        'Erro ao adicionar atividade',
        error instanceof Error ? error.message : 'Tente novamente.',
      );
    }
  };

  const handleRemoveActivity = (
    dayNumber: number,
    activityId: string,
    activityTitle: string,
  ) => {
    Alert.alert(
      'Remover atividade',
      `Deseja remover "${activityTitle}" do Dia ${dayNumber}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => {
            removeActivity(trip.id, dayNumber, activityId);
          },
        },
      ],
    );
  };

  return (
    <ScreenContainer edges={['top', 'bottom']}>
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

        <View style={styles.headerText}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            Roteiro — {trip.name}
          </Text>
          <Text style={styles.headerSubtitle}>
            {trip.itinerary.length} {trip.itinerary.length === 1 ? 'dia' : 'dias'} •{' '}
            {totalActivities}{' '}
            {totalActivities === 1 ? 'atividade' : 'atividades'}
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {trip.itinerary.map((day) => (
          <DaySection
            key={day.dayNumber}
            day={day}
            onAddActivity={() => openAddModal(day.dayNumber)}
            onRemoveActivity={(activityId, activityTitle) =>
              handleRemoveActivity(day.dayNumber, activityId, activityTitle)
            }
          />
        ))}
      </ScrollView>

      <Modal
        visible={selectedDayNumber !== null}
        transparent
        animationType="slide"
        onRequestClose={closeAddModal}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={closeAddModal} />

          <View style={styles.modalSheet}>
            <View style={styles.sheetHandle} />

            <View style={styles.sheetHeader}>
              <View>
                <Text style={styles.sheetTitle}>Nova atividade</Text>
                <Text style={styles.sheetSubtitle}>
                  Dia {selectedDayNumber} do roteiro
                </Text>
              </View>
              <Pressable
                onPress={closeAddModal}
                hitSlop={10}
                style={styles.closeButton}
              >
                <Feather name="x" size={18} color={colors.text} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <View style={styles.modalForm}>
                <FormDateField
                  control={control}
                  name="time"
                  mode="time"
                  label="Horário"
                  placeholder="09:00"
                />

                <FormTextField
                  control={control}
                  name="title"
                  label="Nome da atividade"
                  placeholder="Ex.: Check-in no hotel"
                  leftIcon="check-square"
                />

                <FormTextField
                  control={control}
                  name="location"
                  label="Localização"
                  placeholder="Ex.: Centro histórico"
                  leftIcon="map-pin"
                />

                <FormTextField
                  control={control}
                  name="description"
                  label="Descrição (opcional)"
                  placeholder="Detalhes úteis, ingressos ou dicas..."
                  multiline
                  maxLength={200}
                />

                <View style={styles.modalActions}>
                  <Button
                    title="Cancelar"
                    variant="outline"
                    onPress={closeAddModal}
                    style={styles.actionBtn}
                  />
                  <Button
                    title="Adicionar"
                    leftIcon="plus"
                    onPress={handleSubmit(onSubmitActivity)}
                    loading={isSubmitting}
                    style={styles.actionBtn}
                  />
                </View>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  notFound: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  backButton: {
    width: 42,
    height: 42,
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
  headerText: {
    flex: 1,
  },
  headerTitle: {
    ...typography.h2,
    color: colors.text,
  },
  headerSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xxl,
    borderTopRightRadius: radii.xxl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm + 2,
    paddingBottom: spacing.xl,
    maxHeight: '85%',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    borderRadius: radii.full,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: spacing.md,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  sheetTitle: {
    ...typography.h1,
    color: colors.text,
  },
  sheetSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalForm: {
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  actionBtn: {
    flex: 1,
  },
});
