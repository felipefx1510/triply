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
} from '@/components';
import { useTrips } from '@/hooks';
import { TripTopTabScreenProps } from '@/navigation/types';
import { ActivityFormValues, activitySchema } from '@/schemas';
import { colors, radii, spacing, typography } from '@/theme';

export function ItineraryScreen({
  route,
}: TripTopTabScreenProps<'ItineraryTab'>) {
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
      <View style={styles.notFound}>
        <EmptyState
          icon="alert-circle"
          title="Roteiro indisponível"
          description="Não foi possível encontrar os dados desta viagem."
        />
      </View>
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
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.summaryRow}>
          <Text style={styles.summaryText}>
            {trip.itinerary.length} {trip.itinerary.length === 1 ? 'dia' : 'dias'} •{' '}
            {totalActivities}{' '}
            {totalActivities === 1 ? 'atividade planejada' : 'atividades planejadas'}
          </Text>
        </View>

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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  notFound: {
    flex: 1,
    padding: spacing.lg,
  },
  summaryRow: {
    marginBottom: spacing.md,
  },
  summaryText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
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
