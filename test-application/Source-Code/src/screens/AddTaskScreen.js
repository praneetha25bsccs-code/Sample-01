import React, { useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import AppTextInput from '../components/AppTextInput';
import { useConfirm } from '../context/ConfirmContext';
import { TASK_CATEGORIES, useTasks } from '../context/TasksContext';
import { categoryColors, colors, fontSizes, radius, shadows, spacing } from '../theme/theme';
import {
  formatDisplayDate,
  getTomorrow,
  parseLocalDate,
  startOfDay,
} from '../utils/dateUtils';
import { validateTaskForm } from '../utils/validation';

export default function AddTaskScreen({ navigation, route }) {
  const editingTask = route.params?.task ?? null;
  const isEditing = Boolean(editingTask);
  const { showAck } = useConfirm();
  const { addTask, updateTask } = useTasks();

  const [title, setTitle] = useState(editingTask?.title ?? '');
  const [category, setCategory] = useState(editingTask?.category ?? 'Packing');
  const [notes, setNotes] = useState(editingTask?.notes ?? '');
  const [dueDate, setDueDate] = useState(() =>
    editingTask?.dueDate ? parseLocalDate(editingTask.dueDate) : getTomorrow()
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [touched, setTouched] = useState({ title: false, category: false });
  const [saving, setSaving] = useState(false);
  const submittingRef = useRef(false);

  const minimumDate = useMemo(() => startOfDay(new Date()), []);
  const validation = useMemo(
    () => validateTaskForm({ title, category }),
    [title, category]
  );

  function handleDateChange(event, selectedDate) {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (event?.type === 'dismissed' || !selectedDate) {
      return;
    }
    const picked = startOfDay(selectedDate);
    if (picked < minimumDate && !isEditing) {
      setDueDate(minimumDate);
    } else {
      setDueDate(picked);
    }
  }

  function handleSave() {
    if (submittingRef.current) return;
    setTouched({ title: true, category: true });
    if (!validation.isValid) {
      showAck({
        title: 'Cannot save task',
        message: Object.values(validation.errors)[0],
        type: 'warning',
      });
      return;
    }

    submittingRef.current = true;
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        category,
        notes: notes.trim(),
        dueDate: startOfDay(dueDate).toISOString(),
      };
      if (isEditing) {
        updateTask({ id: editingTask.id, ...payload });
        showAck({
          title: 'Task updated',
          message: `"${payload.title}" has been updated.`,
          type: 'success',
        });
      } else {
        addTask(payload);
        showAck({
          title: 'Task added',
          message: `"${payload.title}" added to ${payload.category}.`,
          type: 'success',
        });
      }
      navigation.goBack();
    } finally {
      submittingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <AppTextInput
            label="Task Title"
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (!touched.title) setTouched((t) => ({ ...t, title: true }));
            }}
            placeholder="e.g. Book moving truck for Saturday"
            error={touched.title ? validation.errors.title : null}
          />

          <Text style={styles.fieldLabel}>Category</Text>
          <View style={styles.categoryWrap}>
            {TASK_CATEGORIES.map((cat) => {
              const selected = category === cat;
              const palette = categoryColors[cat] || {
                bg: colors.primarySoft,
                text: colors.primaryDark,
              };
              return (
                <TouchableOpacity
                  key={cat}
                  activeOpacity={0.8}
                  onPress={() => {
                    setCategory(cat);
                    setTouched((t) => ({ ...t, category: true }));
                  }}
                  style={[
                    styles.categoryChip,
                    {
                      backgroundColor: selected ? palette.text : palette.bg,
                      borderColor: selected ? palette.text : 'transparent',
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.categoryChipText,
                      { color: selected ? colors.white : palette.text },
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          {touched.category && validation.errors.category ? (
            <Text style={styles.errorText}>{validation.errors.category}</Text>
          ) : null}

          <Text style={styles.fieldLabel}>Due Date</Text>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.dateButton}
            onPress={() => setShowDatePicker((prev) => !prev)}
          >
            <Ionicons name="calendar-outline" size={20} color={colors.primaryDark} />
            <Text style={styles.dateButtonText}>{formatDisplayDate(dueDate)}</Text>
            <Ionicons
              name={showDatePicker ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={colors.mutedText}
            />
          </TouchableOpacity>

          {showDatePicker ? (
            <View style={styles.pickerContainer}>
              <DateTimePicker
                value={dueDate}
                mode="date"
                display={Platform.OS === 'ios' ? 'inline' : 'default'}
                minimumDate={isEditing ? undefined : minimumDate}
                onChange={handleDateChange}
              />
              {Platform.OS === 'ios' ? (
                <AppButton
                  title="Done"
                  variant="secondary"
                  onPress={() => setShowDatePicker(false)}
                  style={styles.iosDoneButton}
                />
              ) : null}
            </View>
          ) : null}

          <AppTextInput
            label="Notes (optional)"
            value={notes}
            onChangeText={setNotes}
            placeholder="Add phone numbers, reminders, or checklist details..."
            multiline
            numberOfLines={4}
            style={styles.notesField}
          />
        </View>

        <View style={styles.buttonRow}>
          <AppButton
            title="Cancel"
            variant="outline"
            onPress={() => navigation.goBack()}
            style={styles.halfButton}
          />
          <AppButton
            title={isEditing ? 'Update Task' : 'Save Task'}
            onPress={handleSave}
            loading={saving}
            style={styles.halfButton}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
    ...shadows.card,
  },
  fieldLabel: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.sm,
  },
  categoryWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  categoryChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  categoryChipText: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
  },
  errorText: {
    marginTop: -spacing.md,
    marginBottom: spacing.md,
    fontSize: fontSizes.xs,
    color: colors.danger,
    fontWeight: '500',
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBg,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 50,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  dateButtonText: {
    flex: 1,
    fontSize: fontSizes.md,
    color: colors.text,
    fontWeight: '600',
  },
  pickerContainer: {
    marginBottom: spacing.lg,
    backgroundColor: colors.inputBg,
    borderRadius: radius.md,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iosDoneButton: {
    marginTop: spacing.sm,
    minHeight: 40,
  },
  notesField: {
    marginBottom: 0,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  halfButton: {
    flex: 1,
  },
});
