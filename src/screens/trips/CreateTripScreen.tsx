import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useMemo } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  Button,
  Card,
  FormDateField,
  FormSelectField,
  FormTextField,
  ScreenContainer,
  SelectOption,
} from '@/components';
import { DESTINATIONS, getDestinationById } from '@/data';
import { useTrips } from '@/hooks';
import { AppStackScreenProps } from '@/navigation/types';
import { TripFormValues, tripSchema } from '@/schemas';
import { colors, radii, spacing, typography } from '@/theme';
import {
  addDays,
  formatCurrencyCompact,
  getTripDurationDays,
  parseCurrencyInput,
  parseISODate,
  startOfToday,
  toISODate,
} from '@/utils';

export function CreateTripScreen({
  navigation,
  route,
}: AppStackScreenProps<'CreateTrip'>) {
  const { createTrip } = useTrips();
  const initialDestinationId = route.params?.destinationId ?? '';

  const today = useMemo(() => startOfToday(), []);
  const defaultStart = useMemo(() => toISODate(addDays(today, 7)), [today]);
  const defaultEnd = useMemo(() => toISODate(addDays(today, 11)), [today]);

  const destinationOptions = useMemo<SelectOption[]>(
    () =>
      DESTINATIONS.map((destination) => ({
        value: destination.id,
        label: destination.name,
        subtitle: destination.location,
        image: destination.image,
      })),
    [],
  );

  const {
    control,
    handleSubmit,
    watch,
    formState: { isSubmitting },
  } = useForm<TripFormValues>({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      name: '',
      destinationId: initialDestinationId,
      startDate: defaultStart,
      endDate: defaultEnd,
      travelers: 2,
      budget: '',
      description: '',
    },
  });

  const selectedDestinationId = watch('destinationId');
  const startDateValue = watch('startDate');
  const endDateValue = watch('endDate');
  const travelersValue = watch('travelers');
  const descriptionValue = watch('description') ?? '';

  const selectedDestination = getDestinationById(selectedDestinationId);

  const durationDays = useMemo(() => {
    if (!startDateValue || !endDateValue) {
      return null;
    }
    const start = parseISODate(startDateValue);
    const end = parseISODate(endDateValue);
    if (end.getTime() <= start.getTime()) {
      return null;
    }
    return getTripDurationDays(startDateValue, endDateValue);
  }, [startDateValue, endDateValue]);

  const suggestedBudget = useMemo(() => {
    if (!selectedDestination || !durationDays) {
      return null;
    }
    return selectedDestination.averageDailyCost * durationDays * (travelersValue || 1);
  }, [selectedDestination, durationDays, travelersValue]);

  const minReturnDate = useMemo(() => {
    if (!startDateValue) {
      return addDays(today, 1);
    }
    return addDays(parseISODate(startDateValue), 1);
  }, [startDateValue, today]);

  const onSubmit = async (values: TripFormValues) => {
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
        <Pressable
          onPress={() => navigation.goBack()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
        >
          <Feather name="arrow-left" size={20} color={colors.primary} />
        </Pressable>

        <View style={styles.topBarText}>
          <Text style={styles.title}>Nova viagem</Text>
          <Text style={styles.subtitle}>Preencha os dados para montar seu roteiro</Text>
        </View>
      </View>

      <Card style={styles.formCard}>
        <View style={styles.form}>
          <FormTextField
            control={control}
            name="name"
            label="Nome da viagem"
            placeholder="Ex.: Férias de verão em Noronha"
            leftIcon="edit-3"
          />

          <FormSelectField
            control={control}
            name="destinationId"
            label="Destino"
            modalTitle="Escolha o destino"
            placeholder="Selecione um destino"
            options={destinationOptions}
          />

          <View style={styles.dateRow}>
            <View style={styles.dateCol}>
              <FormDateField
                control={control}
                name="startDate"
                label="Partida"
                minimumDate={today}
              />
            </View>
            <View style={styles.dateCol}>
              <FormDateField
                control={control}
                name="endDate"
                label="Retorno"
                minimumDate={minReturnDate}
              />
            </View>
          </View>

          {durationDays ? (
            <View style={styles.durationBanner}>
              <Feather name="calendar" size={15} color={colors.primary} />
              <Text style={styles.durationBannerText}>
                Duração calculada:{' '}
                <Text style={styles.durationStrong}>
                  {durationDays} {durationDays === 1 ? 'dia' : 'dias'}
                </Text>{' '}
                de roteiro automático
              </Text>
            </View>
          ) : null}

          <Controller
            control={control}
            name="travelers"
            render={({ field: { onChange, value }, fieldState: { error } }) => (
              <View style={styles.stepperBlock}>
                <Text style={styles.fieldLabel}>Quantidade de viajantes</Text>
                <View style={styles.stepperRow}>
                  <View style={styles.stepperInfo}>
                    <Feather name="users" size={18} color={colors.primary} />
                    <Text style={styles.stepperText}>
                      {value} {value === 1 ? 'viajante' : 'viajantes'}
                    </Text>
                  </View>

                  <View style={styles.stepperControls}>
                    <Pressable
                      onPress={() => onChange(Math.max(1, value - 1))}
                      disabled={value <= 1}
                      accessibilityRole="button"
                      accessibilityLabel="Diminuir viajantes"
                      style={({ pressed }) => [
                        styles.stepperButton,
                        value <= 1 && styles.stepperDisabled,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Feather name="minus" size={16} color={colors.primary} />
                    </Pressable>

                    <Text style={styles.stepperCount}>{value}</Text>

                    <Pressable
                      onPress={() => onChange(Math.min(20, value + 1))}
                      disabled={value >= 20}
                      accessibilityRole="button"
                      accessibilityLabel="Aumentar viajantes"
                      style={({ pressed }) => [
                        styles.stepperButton,
                        value >= 20 && styles.stepperDisabled,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Feather name="plus" size={16} color={colors.primary} />
                    </Pressable>
                  </View>
                </View>

                {error?.message ? (
                  <Text style={styles.errorText}>{error.message}</Text>
                ) : null}
              </View>
            )}
          />

          <FormTextField
            control={control}
            name="budget"
            label="Orçamento estimado (R$)"
            placeholder="Ex.: 4500"
            leftIcon="credit-card"
            keyboardType="decimal-pad"
            helperText={
              suggestedBudget
                ? `Estimativa média para este destino: ${formatCurrencyCompact(suggestedBudget)}`
                : 'Informe o valor total planejado para a viagem'
            }
          />

          <FormTextField
            control={control}
            name="description"
            label="Descrição (opcional)"
            placeholder="Anote objetivos, passeios desejados ou observações..."
            multiline
            maxLength={300}
            helperText={`${descriptionValue.length}/300 caracteres`}
          />
        </View>
      </Card>

      <Button
        title="Criar viagem"
        leftIcon="check"
        onPress={handleSubmit(onSubmit)}
        loading={isSubmitting}
        fullWidth
        size="lg"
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
    gap: spacing.md,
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
  formCard: {
    padding: spacing.lg,
  },
  form: {
    gap: spacing.md + 2,
  },
  dateRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  dateCol: {
    flex: 1,
  },
  durationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: radii.md,
  },
  durationBannerText: {
    ...typography.caption,
    color: colors.primary,
    flex: 1,
  },
  durationStrong: {
    ...typography.button,
    fontSize: 12,
    color: colors.primary,
  },
  stepperBlock: {
    gap: spacing.xs + 2,
  },
  fieldLabel: {
    ...typography.caption,
    color: colors.text,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 54,
  },
  stepperInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
  },
  stepperText: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  stepperButton: {
    width: 34,
    height: 34,
    borderRadius: radii.full,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperDisabled: {
    opacity: 0.4,
  },
  stepperCount: {
    ...typography.h3,
    color: colors.primary,
    minWidth: 20,
    textAlign: 'center',
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
  },
  pressed: {
    opacity: 0.75,
  },
});
