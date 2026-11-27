import { Feather } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Card, ProgressBar } from '@/components/ui';
import { colors, radii, spacing, typography } from '@/theme';
import { formatCurrency } from '@/utils';

export interface BudgetProgressProps {
  spent: number;
  budget: number;
}

export function BudgetProgress({ spent, budget }: BudgetProgressProps) {
  const ratio = budget > 0 ? spent / budget : 0;
  const percent = budget > 0 ? Math.round(ratio * 100) : 0;
  const remaining = budget - spent;
  const isOverBudget = budget > 0 && spent > budget;
  const isWarning = budget > 0 && ratio >= 0.8 && !isOverBudget;

  const barColor = isOverBudget
    ? colors.danger
    : isWarning
      ? colors.warning
      : colors.primary;

  const badgeBg = isOverBudget
    ? colors.dangerSoft
    : isWarning
      ? colors.warningSoft
      : colors.primarySoft;

  return (
    <Card style={styles.card}>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.label}>Total gasto</Text>
          <Text style={styles.spentValue}>{formatCurrency(spent)}</Text>
        </View>

        <View style={[styles.percentBadge, { backgroundColor: badgeBg }]}>
          <Feather
            name={isOverBudget ? 'alert-triangle' : 'trending-up'}
            size={13}
            color={barColor}
          />
          <Text style={[styles.percentText, { color: barColor }]}>
            {budget > 0 ? `${percent}% do orçamento` : 'Sem orçamento'}
          </Text>
        </View>
      </View>

      <ProgressBar progress={ratio} color={barColor} height={10} />

      <View style={styles.footerRow}>
        <Text style={styles.footerText}>
          Orçamento: <Text style={styles.footerStrong}>{formatCurrency(budget)}</Text>
        </Text>
        <Text
          style={[
            styles.footerText,
            isOverBudget && styles.overText,
          ]}
        >
          {isOverBudget
            ? `Excedido em ${formatCurrency(Math.abs(remaining))}`
            : `Disponível: ${formatCurrency(Math.max(0, remaining))}`}
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  spentValue: {
    ...typography.h1,
    color: colors.text,
    marginTop: 2,
  },
  percentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: radii.full,
  },
  percentText: {
    ...typography.caption,
    fontSize: 11,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  footerText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  footerStrong: {
    color: colors.text,
  },
  overText: {
    color: colors.danger,
  },
});
