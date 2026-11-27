import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { ComponentProps } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  Button,
  Card,
  EmptyState,
  FormDateField,
  FormTextField,
  ScreenContainer,
} from '@/components';
import { EXPENSE_CATEGORIES } from '@/data';
import { useTrips } from '@/hooks';
import { AppStackScreenProps } from '@/navigation/types';
import { ExpenseFormValues, expenseSchema } from '@/schemas';
import { colors, radii, spacing, typography } from '@/theme';
import { haptics, parseCurrencyInput, toISODate } from '@/utils';

type FeatherIconName = ComponentProps<typeof Feather>['name'];

export function AddExpenseScreen({
  navigation,
  route,
}: AppStackScreenProps<'AddExpense'>) {
  const { getTripById, addExpense, updateExpense } = useTrips();
  const trip = getTripById(route.params.tripId);
  const editingExpense = route.params.expenseId
    ? trip?.expenses.find((item) => item.id === route.params.expenseId)
    : undefined;
  const isEditing = Boolean(editingExpense);

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      description: editingExpense?.description ?? '',
      amount: editingExpense
        ? editingExpense.amount.toFixed(2).replace('.', ',')
        : '',
      category: editingExpense?.category ?? 'alimentacao',
      date: editingExpense?.date ?? trip?.startDate ?? toISODate(new Date()),
    },
  });

  if (!trip) {
    return (
      <ScreenContainer padded edges={['top', 'bottom']}>
        <EmptyState
          icon="alert-circle"
          title="Viagem não encontrada"
          description="Não foi possível localizar esta viagem."
          actionLabel="Fechar"
          onActionPress={() => navigation.goBack()}
          style={styles.center}
        />
      </ScreenContainer>
    );
  }

  const onSubmit = async (values: ExpenseFormValues) => {
    try {
      const payload = {
        description: values.description,
        amount: parseCurrencyInput(values.amount),
        category: values.category,
        date: values.date,
      };
      if (editingExpense) {
        await updateExpense(trip.id, editingExpense.id, payload);
      } else {
        await addExpense(trip.id, payload);
      }
      await haptics.success();
      navigation.goBack();
    } catch (error) {
      Alert.alert(
        isEditing ? 'Erro ao atualizar gasto' : 'Erro ao registrar gasto',
        error instanceof Error ? error.message : 'Tente novamente.',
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
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>{isEditing ? 'Editar gasto' : 'Novo gasto'}</Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {trip.name}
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

      <Card style={styles.formCard}>
        <View style={styles.form}>
          <FormTextField
            control={control}
            name="description"
            label="Descrição"
            placeholder="Ex.: Jantar na vila, ingresso ou transfer"
            leftIcon="file-text"
          />

          <FormTextField
            control={control}
            name="amount"
            label="Valor (R$)"
            placeholder="Ex.: 180,00"
            leftIcon="credit-card"
            keyboardType="decimal-pad"
          />

          <Controller
            control={control}
            name="category"
            render={({ field: { value, onChange } }) => (
              <View style={styles.categoryBlock}>
                <Text style={styles.fieldLabel}>Categoria</Text>
                <View style={styles.categoryGrid}>
                  {EXPENSE_CATEGORIES.map((category) => {
                    const selected = value === category.id;
                    return (
                      <Pressable
                        key={category.id}
                        onPress={() => onChange(category.id)}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        style={({ pressed }) => [
                          styles.categoryOption,
                          selected && styles.categoryOptionSelected,
                          pressed && styles.pressed,
                        ]}
                      >
                        <Feather
                          name={category.icon as FeatherIconName}
                          size={16}
                          color={selected ? colors.white : colors.primary}
                        />
                        <Text
                          style={[
                            styles.categoryOptionLabel,
                            selected && styles.categoryOptionLabelSelected,
                          ]}
                        >
                          {category.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}
          />

          <FormDateField
            control={control}
            name="date"
            label="Data da despesa"
          />
        </View>
      </Card>

      <Button
        title={isEditing ? 'Salvar alterações' : 'Salvar gasto'}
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
  center: {
    flex: 1,
  },
  content: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  headerText: {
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
    opacity: 0.78,
  },
  formCard: {
    padding: spacing.lg,
  },
  form: {
    gap: spacing.md + 2,
  },
  categoryBlock: {
    gap: spacing.sm,
  },
  fieldLabel: {
    ...typography.caption,
    color: colors.text,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categoryOption: {
    width: '48%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md - 2,
    borderRadius: radii.md,
    backgroundColor: colors.background,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  categoryOptionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryOptionLabel: {
    ...typography.caption,
    color: colors.text,
  },
  categoryOptionLabelSelected: {
    color: colors.white,
  },
});
