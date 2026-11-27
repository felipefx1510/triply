import { Feather } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useCallback, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  Button,
  Card,
  CHECKLIST_ITEM_HEIGHT,
  ChecklistItemRow,
  EmptyState,
  ProgressBar,
} from '@/components';
import { getDestinationById, getSuggestedChecklistForCategory } from '@/data';
import { useTrips } from '@/hooks';
import { TripTopTabScreenProps } from '@/navigation/types';
import { ChecklistItemFormValues, checklistItemSchema } from '@/schemas';
import { colors, radii, spacing, typography } from '@/theme';
import { ChecklistItem } from '@/types';
import { haptics } from '@/utils';

const ITEM_GAP = spacing.sm;

function ChecklistSeparator() {
  return <View style={styles.separator} />;
}

export function TripChecklistScreen({
  route,
}: TripTopTabScreenProps<'ChecklistTab'>) {
  const {
    getTripById,
    addChecklistItem,
    addChecklistItemsBulk,
    toggleChecklistItem,
    removeChecklistItem,
  } = useTrips();
  const trip = getTripById(route.params.tripId);
  const [isApplyingSuggestions, setIsApplyingSuggestions] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChecklistItemFormValues>({
    resolver: zodResolver(checklistItemSchema),
    defaultValues: { label: '' },
  });

  const destination = trip ? getDestinationById(trip.destinationId) : undefined;
  const items = useMemo(() => trip?.checklist ?? [], [trip?.checklist]);
  const checkedCount = useMemo(
    () => items.filter((item) => item.checked).length,
    [items],
  );
  const progress = items.length > 0 ? checkedCount / items.length : 0;

  const handleAddItem = async (values: ChecklistItemFormValues) => {
    if (!trip) {
      return;
    }
    try {
      await addChecklistItem(trip.id, { label: values.label });
      reset({ label: '' });
      await haptics.light();
    } catch (error) {
      Alert.alert(
        'Erro ao adicionar item',
        error instanceof Error ? error.message : 'Tente novamente.',
      );
    }
  };

  const handleApplySuggestions = async () => {
    if (!trip || isApplyingSuggestions) {
      return;
    }
    setIsApplyingSuggestions(true);
    try {
      const suggestions = getSuggestedChecklistForCategory(destination?.category);
      const beforeCount = trip.checklist.length;
      const updated = await addChecklistItemsBulk(trip.id, suggestions);
      const addedCount = updated.checklist.length - beforeCount;

      await haptics.success();
      if (addedCount === 0) {
        Alert.alert(
          'Lista completa',
          'Todas as sugestões para este destino já estão na sua mala.',
        );
      }
    } catch (error) {
      Alert.alert(
        'Erro ao adicionar sugestões',
        error instanceof Error ? error.message : 'Tente novamente.',
      );
    } finally {
      setIsApplyingSuggestions(false);
    }
  };

  const handleToggle = useCallback(
    async (itemId: string) => {
      if (!trip) {
        return;
      }
      try {
        await haptics.selection();
        await toggleChecklistItem(trip.id, itemId);
      } catch (error) {
        Alert.alert(
          'Erro ao atualizar item',
          error instanceof Error ? error.message : 'Tente novamente.',
        );
      }
    },
    [toggleChecklistItem, trip],
  );

  const handleRemove = useCallback(
    async (itemId: string) => {
      if (!trip) {
        return;
      }
      try {
        await haptics.light();
        await removeChecklistItem(trip.id, itemId);
      } catch (error) {
        Alert.alert(
          'Erro ao remover item',
          error instanceof Error ? error.message : 'Tente novamente.',
        );
      }
    },
    [removeChecklistItem, trip],
  );

  const renderItem = useCallback(
    ({ item }: { item: ChecklistItem }) => (
      <ChecklistItemRow
        item={item}
        onToggle={handleToggle}
        onRemove={handleRemove}
      />
    ),
    [handleToggle, handleRemove],
  );

  const keyExtractor = useCallback((item: ChecklistItem) => item.id, []);

  const getItemLayout = useCallback(
    (_: ArrayLike<ChecklistItem> | null | undefined, index: number) => ({
      length: CHECKLIST_ITEM_HEIGHT,
      offset: (CHECKLIST_ITEM_HEIGHT + ITEM_GAP) * index,
      index,
    }),
    [],
  );

  if (!trip) {
    return (
      <View style={styles.notFound}>
        <EmptyState
          icon="alert-circle"
          title="Checklist indisponível"
          description="Não foi possível encontrar os dados desta viagem."
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={7}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={ChecklistSeparator}
        ListHeaderComponent={
          <View style={styles.header}>
            <Card style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <View>
                  <Text style={styles.progressTitle}>Mala de viagem</Text>
                  <Text style={styles.progressSubtitle}>
                    {checkedCount} de {items.length}{' '}
                    {items.length === 1 ? 'item separado' : 'itens separados'}
                  </Text>
                </View>
                <View style={styles.percentPill}>
                  <Text style={styles.percentText}>
                    {Math.round(progress * 100)}%
                  </Text>
                </View>
              </View>

              <ProgressBar
                progress={progress}
                color={progress === 1 ? colors.success : colors.primary}
                height={9}
              />
            </Card>

            <View style={styles.addBlock}>
              <View style={styles.addRow}>
                <Controller
                  control={control}
                  name="label"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      onSubmitEditing={() => {
                        handleSubmit(handleAddItem)();
                      }}
                      placeholder="Adicionar item à bagagem..."
                      placeholderTextColor={colors.textSecondary}
                      returnKeyType="done"
                      maxLength={80}
                      style={styles.input}
                    />
                  )}
                />

                <Pressable
                  onPress={() => {
                    handleSubmit(handleAddItem)();
                  }}
                  disabled={isSubmitting}
                  accessibilityRole="button"
                  accessibilityLabel="Adicionar item"
                  style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
                >
                  <Feather name="plus" size={20} color={colors.white} />
                </Pressable>
              </View>

              {errors.label?.message ? (
                <Text style={styles.errorText}>{errors.label.message}</Text>
              ) : null}
            </View>

            <Button
              title={
                destination
                  ? `Sugerir itens para ${destination.name}`
                  : 'Adicionar sugestões de bagagem'
              }
              variant="secondary"
              size="sm"
              leftIcon="zap"
              onPress={handleApplySuggestions}
              loading={isApplyingSuggestions}
              fullWidth
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="check-square"
            title="Sua mala ainda está vazia"
            description="Adicione itens acima ou use as sugestões inteligentes para o perfil deste destino."
            actionLabel="Usar sugestões"
            onActionPress={handleApplySuggestions}
          />
        }
      />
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
    flexGrow: 1,
  },
  header: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  progressCard: {
    gap: spacing.sm + 2,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressTitle: {
    ...typography.h3,
    color: colors.text,
  },
  progressSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  percentPill: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radii.full,
  },
  percentText: {
    ...typography.caption,
    color: colors.primary,
  },
  addBlock: {
    gap: 4,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    height: 48,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    ...typography.body,
    color: colors.text,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
  },
  separator: {
    height: ITEM_GAP,
  },
});
