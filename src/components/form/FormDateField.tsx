import { Feather } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import React, { useState } from 'react';
import { Control, Controller, FieldPath, FieldValues } from 'react-hook-form';
import {
  Modal,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import { Button, TextField } from '@/components/ui';
import { colors, radii, spacing, typography } from '@/theme';
import { formatDateFull, parseISODate, toISODate } from '@/utils';

export interface FormDateFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  placeholder?: string;
  mode?: 'date' | 'time';
  minimumDate?: Date;
  maximumDate?: Date;
  containerStyle?: StyleProp<ViewStyle>;
}

function parseTimeString(value: string): Date {
  const [hours, minutes] = value.split(':').map(Number);
  const date = new Date();
  date.setHours(Number.isNaN(hours) ? 9 : hours, Number.isNaN(minutes) ? 0 : minutes, 0, 0);
  return date;
}

function formatTimeString(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function FormDateField<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  mode = 'date',
  minimumDate,
  maximumDate,
  containerStyle,
}: FormDateFieldProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftDate, setDraftDate] = useState<Date>(new Date());
  const [webDraft, setWebDraft] = useState('');

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value }, fieldState: { error } }) => {
        const stringValue = typeof value === 'string' ? value : '';

        const currentDate =
          mode === 'time'
            ? stringValue
              ? parseTimeString(stringValue)
              : parseTimeString('09:00')
            : stringValue
              ? parseISODate(stringValue)
              : minimumDate ?? new Date();

        const displayValue = stringValue
          ? mode === 'time'
            ? stringValue
            : formatDateFull(stringValue)
          : '';

        const handleOpen = () => {
          setDraftDate(currentDate);
          setWebDraft(
            mode === 'time'
              ? stringValue || '09:00'
              : stringValue || toISODate(currentDate),
          );
          setIsOpen(true);
        };

        const commitDate = (selected: Date) => {
          onChange(mode === 'time' ? formatTimeString(selected) : toISODate(selected));
        };

        const handleNativeChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
          if (Platform.OS === 'android') {
            setIsOpen(false);
            if (event.type === 'set' && selectedDate) {
              commitDate(selectedDate);
            }
            return;
          }

          if (selectedDate) {
            setDraftDate(selectedDate);
          }
        };

        return (
          <View style={[styles.container, containerStyle]}>
            <Text style={styles.label}>{label}</Text>

            <Pressable
              onPress={handleOpen}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.trigger,
                error ? styles.triggerError : null,
                pressed && styles.pressed,
              ]}
            >
              <Feather
                name={mode === 'time' ? 'clock' : 'calendar'}
                size={18}
                color={error ? colors.danger : colors.textSecondary}
              />
              <Text
                style={[styles.valueText, !displayValue && styles.placeholderText]}
                numberOfLines={1}
              >
                {displayValue ||
                  placeholder ||
                  (mode === 'time' ? 'Selecionar horário' : 'Selecionar data')}
              </Text>
              <Feather name="chevron-down" size={16} color={colors.textSecondary} />
            </Pressable>

            {error?.message ? (
              <View style={styles.errorRow}>
                <Feather name="alert-circle" size={13} color={colors.danger} />
                <Text style={styles.errorText}>{error.message}</Text>
              </View>
            ) : null}

            {isOpen && Platform.OS === 'android' ? (
              <DateTimePicker
                value={currentDate}
                mode={mode}
                is24Hour
                display="default"
                minimumDate={mode === 'date' ? minimumDate : undefined}
                maximumDate={mode === 'date' ? maximumDate : undefined}
                onChange={handleNativeChange}
              />
            ) : null}

            {isOpen && Platform.OS === 'ios' ? (
              <Modal
                visible={isOpen}
                transparent
                animationType="fade"
                onRequestClose={() => setIsOpen(false)}
              >
                <View style={styles.modalBackdrop}>
                  <Pressable
                    style={StyleSheet.absoluteFill}
                    onPress={() => setIsOpen(false)}
                  />
                  <View style={styles.modalCard}>
                    <Text style={styles.modalTitle}>{label}</Text>
                    <DateTimePicker
                      value={draftDate}
                      mode={mode}
                      is24Hour
                      display="spinner"
                      locale="pt-BR"
                      minimumDate={mode === 'date' ? minimumDate : undefined}
                      maximumDate={mode === 'date' ? maximumDate : undefined}
                      onChange={handleNativeChange}
                    />
                    <View style={styles.modalActions}>
                      <Button
                        title="Cancelar"
                        variant="outline"
                        size="sm"
                        onPress={() => setIsOpen(false)}
                        style={styles.modalButton}
                      />
                      <Button
                        title="Confirmar"
                        size="sm"
                        onPress={() => {
                          commitDate(draftDate);
                          setIsOpen(false);
                        }}
                        style={styles.modalButton}
                      />
                    </View>
                  </View>
                </View>
              </Modal>
            ) : null}

            {isOpen && Platform.OS === 'web' ? (
              <Modal
                visible={isOpen}
                transparent
                animationType="fade"
                onRequestClose={() => setIsOpen(false)}
              >
                <View style={styles.modalBackdrop}>
                  <Pressable
                    style={StyleSheet.absoluteFill}
                    onPress={() => setIsOpen(false)}
                  />
                  <View style={styles.modalCard}>
                    <Text style={styles.modalTitle}>{label}</Text>
                    <TextField
                      value={webDraft}
                      onChangeText={setWebDraft}
                      placeholder={mode === 'time' ? 'HH:mm (ex.: 09:00)' : 'AAAA-MM-DD'}
                      helperText={
                        mode === 'time'
                          ? 'Formato 24h: HH:mm'
                          : 'Formato ISO: AAAA-MM-DD'
                      }
                    />
                    <View style={styles.modalActions}>
                      <Button
                        title="Cancelar"
                        variant="outline"
                        size="sm"
                        onPress={() => setIsOpen(false)}
                        style={styles.modalButton}
                      />
                      <Button
                        title="Confirmar"
                        size="sm"
                        onPress={() => {
                          onChange(webDraft.trim());
                          setIsOpen(false);
                        }}
                        style={styles.modalButton}
                      />
                    </View>
                  </View>
                </View>
              </Modal>
            ) : null}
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
    height: 50,
    gap: spacing.sm + 2,
  },
  triggerError: {
    borderColor: colors.danger,
  },
  pressed: {
    opacity: 0.9,
  },
  valueText: {
    flex: 1,
    ...typography.body,
    color: colors.text,
  },
  placeholderText: {
    color: colors.textSecondary,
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
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xxl,
    borderTopRightRadius: radii.xxl,
    padding: spacing.xl,
  },
  modalTitle: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.md,
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  modalButton: {
    flex: 1,
  },
});
