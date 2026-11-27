import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useCallback, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  SectionList,
  SectionListData,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  ActivityItem,
  Button,
  EmptyState,
  FormDateField,
  FormTextField,
} from '@/components';
import { useTrips } from '@/hooks';
import { TripTopTabScreenProps } from '@/navigation/types';
import { ActivityFormValues, activitySchema } from '@/schemas';
import { colors, radii, spacing, typography } from '@/theme';
import { Activity, ItineraryDay } from '@/types';
import { formatDateShort, haptics } from '@/utils';

interface ItinerarySection extends ItineraryDay {
  data: Activity[];
}

const keyExtractor = (item: Activity) => item.id;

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

  const sections = useMemo<ItinerarySection[]>(
    () =>
      (trip?.itinerary ?? []).map((day) => ({
        ...day,
        data: day.activities,
      })),
    [trip?.itinerary],
  );

  const totalActivities = useMemo(
    () => sections.reduce((sum, day) => sum + day.data.length, 0),
    [sections],
  );

  const openAddModal = useCallback(
    (dayNumber: number) => {
      reset({
        time: '09:00',
        title: '',
        location: '',
        description: '',
      });
      setSelectedDayNumber(dayNumber);
    },
    [reset],
  );

  const closeAddModal = useCallback(() => {
    setSelectedDayNumber(null);
  }, []);

  const onSubmitActivity = async (values: ActivityFormValues) => {
    if (!trip || selectedDayNumber === null) {
      return;
    }

    try {
      await addActivity(trip.id, selectedDayNumber, {
        time: values.time,
        title: values.title,
        location: values.location,
        description: values.description,
      });
      await haptics.success();
      closeAddModal();
    } catch (error) {
      Alert.alert(
        'Erro ao adicionar atividade',
        error instanceof Error ? error.message : 'Tente novamente.',
      );
    }
  };

  const handleRemoveActivity = useCallback(
    (dayNumber: number, activityId: string, activityTitle: string) => {
      if (!trip) {
        return;
      }
      Alert.alert(
        'Remover atividade',
        `Deseja remover "${activityTitle}" do Dia ${dayNumber}?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Remover',
            style: 'destructive',
            onPress: async () => {
              try {
                await removeActivity(trip.id, dayNumber, activityId);
                await haptics.light();
              } catch (error) {
                Alert.alert(
                  'Erro ao remover atividade',
                  error instanceof Error ? error.message : 'Tente novamente.',
                );
              }
            },
          },
        ],
      );
    },
    [removeActivity, trip],
  );

  const renderSectionHeader = useCallback(
    ({ section }: { section: SectionListData<Activity, ItinerarySection> }) => (
      <View style={styles.sectionHeader}>
        <View style={styles.dayBadge}>
          <Text style={styles.dayBadgeText}>Dia {section.dayNumber}</Text>
        </View>

        <View style={styles.sectionHeaderText}>
          <Text style={styles.dayTitle} numberOfLines={1}>
            {section.title}
          </Text>
          <Text style={styles.dayDate}>{formatDateShort(section.date)}</Text>
        </View>

        <Pressable
          onPress={() => openAddModal(section.dayNumber)}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Adicionar atividade no Dia ${section.dayNumber}`}
          style={({ pressed }) => [styles.addPill, pressed && styles.pressed]}
        >
          <Feather name="plus" size={14} color={colors.primary} />
          <Text style={styles.addPillText}>Atividade</Text>
        </Pressable>
      </View>
    ),
    [openAddModal],
  );

  const renderItem = useCallback(
    ({
      item,
      index,
      section,
    }: {
      item: Activity;
      index: number;
      section: SectionListData<Activity, ItinerarySection>;
    }) => (
      <ActivityItem
        activity={item}
        isLast={index === section.data.length - 1}
        onRemove={() =>
          handleRemoveActivity(section.dayNumber, item.id, item.title)
        }
      />
    ),
    [handleRemoveActivity],
  );

  const renderSectionFooter = useCallback(
    ({ section }: { section: SectionListData<Activity, ItinerarySection> }) => {
      if (section.data.length > 0) {
        return <View style={styles.sectionSpacer} />;
      }

      return (
        <Pressable
          onPress={() => openAddModal(section.dayNumber)}
          style={({ pressed }) => [styles.emptyDayBox, pressed && styles.pressed]}
        >
          <Feather name="plus-circle" size={16} color={colors.primary} />
          <Text style={styles.emptyDayText}>
            Nenhuma atividade neste dia. Toque para adicionar.
          </Text>
        </Pressable>
      );
    },
    [openAddModal],
  );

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

  return (
    <View style={styles.container}>
      <SectionList
        sections={sections}
        keyExtractor={keyExtractor}
        renderSectionHeader={renderSectionHeader}
        renderItem={renderItem}
        renderSectionFooter={renderSectionFooter}
        stickySectionHeadersEnabled
        initialNumToRender={12}
        maxToRenderPerBatch={10}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.summaryRow}>
            <Text style={styles.summaryText}>
              {trip.itinerary.length} {trip.itinerary.length === 1 ? 'dia' : 'dias'} •{' '}
              {totalActivities}{' '}
              {totalActivities === 1 ? 'atividade planejada' : 'atividades planejadas'}
            </Text>
          </View>
        }
      />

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
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  summaryRow: {
    marginBottom: spacing.sm,
  },
  summaryText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    paddingVertical: spacing.sm + 2,
    backgroundColor: colors.background,
  },
  dayBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.full,
  },
  dayBadgeText: {
    ...typography.caption,
    color: colors.white,
  },
  sectionHeaderText: {
    flex: 1,
  },
  dayTitle: {
    ...typography.h3,
    color: colors.text,
  },
  dayDate: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  addPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: 7,
    borderRadius: radii.full,
  },
  addPillText: {
    ...typography.caption,
    color: colors.primary,
  },
  emptyDayBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  emptyDayText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    flex: 1,
  },
  sectionSpacer: {
    height: spacing.sm,
  },
  pressed: {
    opacity: 0.78,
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
