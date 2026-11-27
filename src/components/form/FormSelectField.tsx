import { Feather } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { memo, useCallback, useState } from 'react';
import { Control, Controller, FieldPath, FieldValues } from 'react-hook-form';
import {
  FlatList,
  Modal,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { colors, radii, spacing, typography } from '@/theme';
import { AppImageSource } from '@/types';

const OPTION_ROW_HEIGHT = 70;
const OPTION_SEPARATOR_HEIGHT = spacing.sm;

export interface SelectOption {
  value: string;
  label: string;
  subtitle?: string;
  image?: AppImageSource;
}

export interface FormSelectFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  placeholder?: string;
  modalTitle?: string;
  options: SelectOption[];
  containerStyle?: StyleProp<ViewStyle>;
}

function OptionSeparator() {
  return <View style={styles.separator} />;
}

interface SelectOptionRowProps {
  item: SelectOption;
  isSelected: boolean;
  onSelect: (value: string) => void;
}

const SelectOptionRow = memo(function SelectOptionRow({
  item,
  isSelected,
  onSelect,
}: SelectOptionRowProps) {
  return (
    <Pressable
      onPress={() => onSelect(item.value)}
      style={({ pressed }) => [
        styles.optionRow,
        isSelected && styles.optionRowSelected,
        pressed && styles.pressed,
      ]}
    >
      {item.image ? (
        <Image
          source={item.image}
          style={styles.optionThumb}
          contentFit="cover"
        />
      ) : null}
      <View style={styles.optionTextGroup}>
        <Text style={styles.optionLabel} numberOfLines={1}>
          {item.label}
        </Text>
        {item.subtitle ? (
          <Text style={styles.optionSubtitle} numberOfLines={1}>
            {item.subtitle}
          </Text>
        ) : null}
      </View>
      {isSelected ? (
        <View style={styles.checkBadge}>
          <Feather name="check" size={14} color={colors.white} />
        </View>
      ) : null}
    </Pressable>
  );
});

const keyExtractor = (item: SelectOption) => item.value;

const getOptionItemLayout = (
  _: ArrayLike<SelectOption> | null | undefined,
  index: number,
) => ({
  length: OPTION_ROW_HEIGHT,
  offset: (OPTION_ROW_HEIGHT + OPTION_SEPARATOR_HEIGHT) * index,
  index,
});

export function FormSelectField<T extends FieldValues>({
  control,
  name,
  label,
  placeholder = 'Selecionar opção',
  modalTitle,
  options,
  containerStyle,
}: FormSelectFieldProps<T>) {
  const [isOpen, setIsOpen] = useState(false);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const selectedOption = options.find((option) => option.value === value);

        const handleSelect = (nextValue: string) => {
          onChange(nextValue);
          setIsOpen(false);
        };

        return (
          <View style={[styles.container, containerStyle]}>
            <Text style={styles.label}>{label}</Text>

            <Pressable
              onPress={() => setIsOpen(true)}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.trigger,
                error ? styles.triggerError : null,
                pressed && styles.pressed,
              ]}
            >
              {selectedOption?.image ? (
                <Image
                  source={selectedOption.image}
                  style={styles.triggerThumb}
                  contentFit="cover"
                />
              ) : (
                <Feather
                  name="map-pin"
                  size={18}
                  color={error ? colors.danger : colors.textSecondary}
                />
              )}

              <View style={styles.triggerTextGroup}>
                <Text
                  style={[styles.valueText, !selectedOption && styles.placeholderText]}
                  numberOfLines={1}
                >
                  {selectedOption ? selectedOption.label : placeholder}
                </Text>
                {selectedOption?.subtitle ? (
                  <Text style={styles.subtitleText} numberOfLines={1}>
                    {selectedOption.subtitle}
                  </Text>
                ) : null}
              </View>

              <Feather name="chevron-down" size={18} color={colors.textSecondary} />
            </Pressable>

            {error?.message ? (
              <View style={styles.errorRow}>
                <Feather name="alert-circle" size={13} color={colors.danger} />
                <Text style={styles.errorText}>{error.message}</Text>
              </View>
            ) : null}

            <Modal
              visible={isOpen}
              transparent
              animationType="slide"
              onRequestClose={handleClose}
            >
              <View style={styles.modalBackdrop}>
                <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />

                <View style={styles.modalSheet}>
                  <View style={styles.sheetHandle} />

                  <View style={styles.sheetHeader}>
                    <Text style={styles.sheetTitle}>{modalTitle ?? label}</Text>
                    <Pressable
                      onPress={handleClose}
                      hitSlop={10}
                      style={styles.closeButton}
                    >
                      <Feather name="x" size={18} color={colors.text} />
                    </Pressable>
                  </View>

                  <FlatList
                    data={options}
                    keyExtractor={keyExtractor}
                    getItemLayout={getOptionItemLayout}
                    initialNumToRender={10}
                    maxToRenderPerBatch={10}
                    windowSize={7}
                    showsVerticalScrollIndicator={false}
                    ItemSeparatorComponent={OptionSeparator}
                    renderItem={({ item }) => (
                      <SelectOptionRow
                        item={item}
                        isSelected={item.value === value}
                        onSelect={handleSelect}
                      />
                    )}
                  />
                </View>
              </View>
            </Modal>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    ...typography.caption,
    color: colors.text,
    marginBottom: spacing.xs + 2,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    minHeight: 54,
    paddingVertical: spacing.sm,
    gap: spacing.sm + 2,
  },
  triggerError: {
    borderColor: colors.danger,
  },
  triggerThumb: {
    width: 34,
    height: 34,
    borderRadius: radii.sm,
  },
  triggerTextGroup: {
    flex: 1,
  },
  valueText: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  placeholderText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  subtitleText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  pressed: {
    opacity: 0.9,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs + 2,
  },
  errorText: {
    ...typography.caption,
    color: colors.danger,
    flex: 1,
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
    paddingBottom: spacing.xxl,
    maxHeight: '75%',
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
    marginBottom: spacing.md,
  },
  sheetTitle: {
    ...typography.h2,
    color: colors.text,
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  separator: {
    height: OPTION_SEPARATOR_HEIGHT,
  },
  optionRow: {
    height: OPTION_ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm + 2,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
    gap: spacing.md,
  },
  optionRowSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  optionThumb: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
  },
  optionTextGroup: {
    flex: 1,
  },
  optionLabel: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  optionSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  checkBadge: {
    width: 24,
    height: 24,
    borderRadius: radii.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
