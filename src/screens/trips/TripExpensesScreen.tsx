import { Feather } from '@expo/vector-icons';
import React, { ComponentProps, useCallback, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  BudgetProgress,
  Button,
  Chip,
  EmptyState,
  EXPENSE_ITEM_HEIGHT,
  ExpenseItem,
} from '@/components';
import { EXPENSE_CATEGORIES } from '@/data';
import { useTrips } from '@/hooks';
import { TripTopTabScreenProps } from '@/navigation/types';
import { colors, spacing, typography } from '@/theme';
import { Expense, ExpenseCategory } from '@/types';
import { haptics } from '@/utils';

type FeatherIconName = ComponentProps<typeof Feather>['name'];
type ExpenseFilter = 'todos' | ExpenseCategory;

const ITEM_GAP = spacing.sm + 2;

function ExpenseSeparator() {
  return <View style={styles.separator} />;
}

export function TripExpensesScreen({
  navigation,
  route,
}: TripTopTabScreenProps<'ExpensesTab'>) {
  const { getTripById, removeExpense } = useTrips();
  const trip = getTripById(route.params.tripId);
  const [selectedCategory, setSelectedCategory] = useState<ExpenseFilter>('todos');

  const expenses = useMemo(() => trip?.expenses ?? [], [trip?.expenses]);

  const totalSpent = useMemo(
    () => expenses.reduce((sum, item) => sum + item.amount, 0),
    [expenses],
  );

  const filteredExpenses = useMemo(() => {
    if (selectedCategory === 'todos') {
      return expenses;
    }
    return expenses.filter((expense) => expense.category === selectedCategory);
  }, [expenses, selectedCategory]);

  const handleRemoveExpense = useCallback(
    (expenseId: string, description: string) => {
      if (!trip) {
        return;
      }
      Alert.alert(
        'Remover gasto',
        `Deseja remover "${description}" da lista de gastos?`,
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Remover',
            style: 'destructive',
            onPress: async () => {
              try {
                await removeExpense(trip.id, expenseId);
                await haptics.light();
              } catch (error) {
                Alert.alert(
                  'Erro ao remover gasto',
                  error instanceof Error ? error.message : 'Tente novamente.',
                );
              }
            },
          },
        ],
      );
    },
    [removeExpense, trip],
  );

  const handleEditExpense = useCallback(
    (expense: Expense) => {
      if (!trip) {
        return;
      }
      navigation.navigate('AddExpense', {
        tripId: trip.id,
        expenseId: expense.id,
      });
    },
    [navigation, trip],
  );

  const renderItem = useCallback(
    ({ item }: { item: Expense }) => (
      <ExpenseItem
        expense={item}
        onEdit={handleEditExpense}
        onRemove={handleRemoveExpense}
      />
    ),
    [handleEditExpense, handleRemoveExpense],
  );

  const keyExtractor = useCallback((item: Expense) => item.id, []);

  const getItemLayout = useCallback(
    (_: ArrayLike<Expense> | null | undefined, index: number) => ({
      length: EXPENSE_ITEM_HEIGHT,
      offset: (EXPENSE_ITEM_HEIGHT + ITEM_GAP) * index,
      index,
    }),
    [],
  );

  if (!trip) {
    return (
      <View style={styles.notFound}>
        <EmptyState
          icon="alert-circle"
          title="Gastos indisponíveis"
          description="Não foi possível encontrar os dados desta viagem."
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredExpenses}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        getItemLayout={getItemLayout}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={7}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={ExpenseSeparator}
        ListHeaderComponent={
          <View style={styles.header}>
            <BudgetProgress spent={totalSpent} budget={trip.budget} />

            <Button
              title="Registrar novo gasto"
              leftIcon="plus"
              onPress={() => navigation.navigate('AddExpense', { tripId: trip.id })}
              fullWidth
            />

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}
            >
              <Chip
                label={`Todos (${expenses.length})`}
                icon="layers"
                selected={selectedCategory === 'todos'}
                onPress={() => setSelectedCategory('todos')}
              />
              {EXPENSE_CATEGORIES.map((category) => (
                <Chip
                  key={category.id}
                  label={category.label}
                  icon={category.icon as FeatherIconName}
                  selected={selectedCategory === category.id}
                  onPress={() => setSelectedCategory(category.id)}
                />
              ))}
            </ScrollView>

            <Text style={styles.listLabel}>
              {filteredExpenses.length}{' '}
              {filteredExpenses.length === 1 ? 'despesa lançada' : 'despesas lançadas'}
            </Text>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon="credit-card"
            title={
              selectedCategory === 'todos'
                ? 'Nenhum gasto registrado'
                : 'Nenhum gasto nesta categoria'
            }
            description={
              selectedCategory === 'todos'
                ? 'Lance hospedagem, passagens, alimentação e passeios para acompanhar o orçamento.'
                : 'Limpe o filtro ou adicione uma nova despesa nessa categoria.'
            }
            actionLabel={
              selectedCategory === 'todos' ? 'Registrar gasto' : 'Mostrar todos'
            }
            onActionPress={() => {
              if (selectedCategory === 'todos') {
                navigation.navigate('AddExpense', { tripId: trip.id });
              } else {
                setSelectedCategory('todos');
              }
            }}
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
  chipsRow: {
    gap: spacing.sm,
    paddingVertical: 2,
  },
  listLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  separator: {
    height: ITEM_GAP,
  },
});
