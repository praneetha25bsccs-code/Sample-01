import React, { useRef, useState } from 'react';
import {
  LayoutAnimation,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import AppTextInput from '../components/AppTextInput';
import EmptyState from '../components/EmptyState';
import { useConfirm } from '../context/ConfirmContext';
import { useMovingPlan } from '../context/MovingPlanContext';
import { colors, fontSizes, radius, shadows, spacing } from '../theme/theme';
import { formatDisplayDate, formatDueLabel, getTomorrow, startOfDay } from '../utils/dateUtils';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function AddressUtilitiesScreen() {
  const { confirm, showAck } = useConfirm();
  const {
    addressReminders,
    utilityTransfers,
    addAddressReminder,
    toggleAddressReminder,
    deleteAddressReminder,
    toggleUtilityStep,
    updateUtilityMeta,
  } = useMovingPlan();

  const [tab, setTab] = useState('address');
  const [organisation, setOrganisation] = useState('');
  const [notes, setNotes] = useState('');
  const [reminderDate, setReminderDate] = useState(() => getTomorrow());
  const [showAddrDatePicker, setShowAddrDatePicker] = useState(false);
  const [addrError, setAddrError] = useState(null);

  const [editingUtilityId, setEditingUtilityId] = useState(null);
  const [providerDraft, setProviderDraft] = useState('');
  const [utilDateTarget, setUtilDateTarget] = useState(null);
  const submittingReminderRef = useRef(false);

  function handleAddReminder() {
    if (submittingReminderRef.current) return;
    submittingReminderRef.current = true;
    try {
      const res = addAddressReminder({
        organisation,
        notes,
        reminderDate: startOfDay(reminderDate).toISOString(),
      });
      if (!res.ok) {
        setAddrError(res.error);
        showAck({
          title: 'Could not add reminder',
          message: res.error,
          type: 'warning',
        });
        return;
      }
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      const savedOrg = organisation.trim();
      setOrganisation('');
      setNotes('');
      setReminderDate(getTomorrow());
      setAddrError(null);
      showAck({
        title: 'Reminder added',
        message: `Address update saved for ${savedOrg}.`,
        type: 'success',
      });
    } finally {
      submittingReminderRef.current = false;
    }
  }

  function handleDeleteReminder(item) {
    confirm({
      title: 'Delete reminder',
      message: `Remove address update reminder for "${item.organisation}"?`,
      confirmText: 'Delete',
      destructive: true,
      onConfirm: () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        deleteAddressReminder(item.id);
        showAck({
          title: 'Reminder deleted',
          message: `Removed reminder for "${item.organisation}".`,
          type: 'danger',
        });
      },
    });
  }

  return (
    <View style={styles.container}>
      <View style={styles.segmented}>
        <TouchableOpacity
          onPress={() => setTab('address')}
          style={[styles.segmentBtn, tab === 'address' && styles.segmentBtnActive]}
        >
          <Text
            style={[
              styles.segmentText,
              tab === 'address' && styles.segmentTextActive,
            ]}
          >
            Address Change
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setTab('utilities')}
          style={[styles.segmentBtn, tab === 'utilities' && styles.segmentBtnActive]}
        >
          <Text
            style={[
              styles.segmentText,
              tab === 'utilities' && styles.segmentTextActive,
            ]}
          >
            Utilities
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {tab === 'address' ? (
          <View>
            <View style={styles.card}>
              <Text style={styles.cardHeading}>Add Address Update Reminder</Text>
              <AppTextInput
                label="Organisation / Service Provider"
                value={organisation}
                onChangeText={(text) => {
                  setOrganisation(text);
                  setAddrError(null);
                }}
                placeholder="e.g. Bank, Post Office, School, Employer"
                error={addrError}
              />

              <TouchableOpacity
                onPress={() => setShowAddrDatePicker((prev) => !prev)}
                style={styles.dateButton}
              >
                <Ionicons name="calendar-outline" size={18} color={colors.primaryDark} />
                <Text style={styles.dateButtonText}>
                  Reminder: {formatDisplayDate(reminderDate)}
                </Text>
              </TouchableOpacity>

              {showAddrDatePicker ? (
                <DateTimePicker
                  value={reminderDate}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'inline' : 'default'}
                  minimumDate={startOfDay(new Date())}
                  onChange={(event, date) => {
                    if (Platform.OS === 'android') setShowAddrDatePicker(false);
                    if (date) setReminderDate(startOfDay(date));
                  }}
                />
              ) : null}

              <AppTextInput
                label="Notes (optional)"
                value={notes}
                onChangeText={setNotes}
                placeholder="Account ID, portal link, or document required"
                style={styles.compactInput}
              />

              <AppButton title="Add Reminder" onPress={handleAddReminder} />
            </View>

            {addressReminders.length === 0 ? (
              <EmptyState
                icon="📬"
                title="No address reminders yet"
                message="Track banks, schools, subscriptions, and government IDs so no mail gets missed."
              />
            ) : (
              addressReminders.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.reminderRowCard,
                    item.done && styles.completedCard,
                  ]}
                >
                  <TouchableOpacity
                    onPress={() => {
                      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                      const willComplete = !item.done;
                      toggleAddressReminder(item.id);
                      showAck({
                        title: willComplete ? 'Address updated' : 'Reminder reopened',
                        message: item.organisation,
                        type: willComplete ? 'success' : 'info',
                      });
                    }}
                    style={styles.checkArea}
                  >
                    <Ionicons
                      name={item.done ? 'checkbox' : 'square-outline'}
                      size={24}
                      color={item.done ? colors.success : colors.primary}
                    />
                  </TouchableOpacity>
                  <View style={styles.reminderInfo}>
                    <Text
                      style={[
                        styles.reminderOrg,
                        item.done && styles.completedText,
                      ]}
                    >
                      {item.organisation}
                    </Text>
                    {item.reminderDate ? (
                      <Text style={styles.reminderMeta}>
                        {formatDisplayDate(item.reminderDate)} •{' '}
                        {formatDueLabel(item.reminderDate, item.done)}
                      </Text>
                    ) : null}
                    {item.notes ? (
                      <Text style={styles.reminderNotes}>{item.notes}</Text>
                    ) : null}
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDeleteReminder(item)}
                    style={styles.deleteBtn}
                  >
                    <Ionicons name="trash-outline" size={18} color={colors.mutedText} />
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        ) : (
          <View>
            {utilityTransfers.map((util) => {
              const doneSteps = util.steps.filter((s) => s.done).length;
              const isEditingProvider = editingUtilityId === util.id;
              return (
                <View key={util.id} style={styles.card}>
                  <View style={styles.utilHeader}>
                    <View style={styles.utilTitleRow}>
                      <View style={styles.utilIconWrap}>
                        <Ionicons name={util.icon} size={20} color={colors.primaryDark} />
                      </View>
                      <View>
                        <Text style={styles.utilName}>{util.name}</Text>
                        <Text style={styles.utilProgress}>
                          {doneSteps} of {util.steps.length} steps completed
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      onPress={() => {
                        setEditingUtilityId(isEditingProvider ? null : util.id);
                        setProviderDraft(util.provider || '');
                      }}
                    >
                      <Text style={styles.editLink}>
                        {isEditingProvider ? 'Close' : 'Details'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {util.provider || util.reminderDate ? (
                    <Text style={styles.utilMeta}>
                      {util.provider ? `Provider: ${util.provider}` : ''}
                      {util.provider && util.reminderDate ? '  •  ' : ''}
                      {util.reminderDate
                        ? `Reminder: ${formatDisplayDate(util.reminderDate)}`
                        : ''}
                    </Text>
                  ) : null}

                  {isEditingProvider ? (
                    <View style={styles.providerBox}>
                      <AppTextInput
                        label="Provider Name"
                        value={providerDraft}
                        onChangeText={setProviderDraft}
                        placeholder={`e.g. Local ${util.name} provider`}
                        style={styles.compactInput}
                      />
                      <View style={styles.providerActions}>
                        <AppButton
                          title="Set Reminder Date"
                          variant="secondary"
                          onPress={() => setUtilDateTarget(util)}
                          style={styles.providerBtn}
                        />
                        <AppButton
                          title="Save Provider"
                          onPress={() => {
                            const saved = providerDraft.trim();
                            updateUtilityMeta(util.id, {
                              provider: saved,
                            });
                            setEditingUtilityId(null);
                            showAck({
                              title: 'Provider saved',
                              message: saved
                                ? `${util.name}: ${saved}`
                                : `${util.name} provider cleared.`,
                              type: 'success',
                            });
                          }}
                          style={styles.providerBtn}
                        />
                      </View>
                    </View>
                  ) : null}

                  <View style={styles.stepList}>
                    {util.steps.map((step) => (
                      <TouchableOpacity
                        key={step.id}
                        style={styles.stepRow}
                        onPress={() => {
                          const willComplete = !step.done;
                          toggleUtilityStep(util.id, step.id);
                          showAck({
                            title: willComplete ? 'Step completed' : 'Step marked pending',
                            message: `${util.name}: ${step.label}`,
                            type: willComplete ? 'success' : 'info',
                          });
                        }}
                      >
                        <Ionicons
                          name={step.done ? 'checkmark-circle' : 'ellipse-outline'}
                          size={22}
                          color={step.done ? colors.success : colors.subtleText}
                        />
                        <Text
                          style={[
                            styles.stepLabel,
                            step.done && styles.completedText,
                          ]}
                        >
                          {step.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              );
            })}

            {utilDateTarget ? (
              <DateTimePicker
                value={
                  utilDateTarget.reminderDate
                    ? startOfDay(utilDateTarget.reminderDate)
                    : getTomorrow()
                }
                mode="date"
                display={Platform.OS === 'ios' ? 'inline' : 'default'}
                minimumDate={startOfDay(new Date())}
                onChange={(event, date) => {
                  const targetId = utilDateTarget.id;
                  const targetName = utilDateTarget.name;
                  if (Platform.OS === 'android') setUtilDateTarget(null);
                  if (date) {
                    const normalizedDate = startOfDay(date);
                    updateUtilityMeta(targetId, {
                      reminderDate: normalizedDate.toISOString(),
                    });
                    if (Platform.OS === 'ios') setUtilDateTarget(null);
                    showAck({
                      title: 'Reminder date set',
                      message: `${targetName}: ${formatDisplayDate(normalizedDate)}`,
                      type: 'success',
                    });
                  }
                }}
              />
            ) : null}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.border,
    borderRadius: radius.md,
    margin: spacing.lg,
    padding: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.sm + 2,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: colors.card,
    ...shadows.card,
  },
  segmentText: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    color: colors.mutedText,
  },
  segmentTextActive: {
    color: colors.primaryDark,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  cardHeading: {
    fontSize: fontSizes.md,
    fontWeight: '800',
    color: colors.text,
    marginBottom: spacing.md,
  },
  compactInput: {
    marginBottom: spacing.md,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  dateButtonText: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.text,
  },
  reminderRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  completedCard: {
    opacity: 0.72,
  },
  checkArea: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderInfo: {
    flex: 1,
  },
  reminderOrg: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    color: colors.text,
  },
  reminderMeta: {
    fontSize: fontSizes.xs,
    color: colors.primaryDark,
    fontWeight: '600',
    marginTop: 2,
  },
  reminderNotes: {
    fontSize: fontSizes.xs,
    color: colors.mutedText,
    marginTop: 2,
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: colors.mutedText,
  },
  deleteBtn: {
    padding: spacing.sm,
  },
  utilHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  utilTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  utilIconWrap: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  utilName: {
    fontSize: fontSizes.md,
    fontWeight: '800',
    color: colors.text,
  },
  utilProgress: {
    fontSize: fontSizes.xs,
    color: colors.mutedText,
  },
  editLink: {
    fontSize: fontSizes.sm,
    fontWeight: '700',
    color: colors.primaryDark,
  },
  utilMeta: {
    fontSize: fontSizes.xs,
    color: colors.primaryDark,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  providerBox: {
    backgroundColor: colors.inputBg,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  providerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  providerBtn: {
    flex: 1,
    minHeight: 42,
    paddingHorizontal: spacing.sm,
  },
  stepList: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
    gap: spacing.xs,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs + 2,
    gap: spacing.sm,
  },
  stepLabel: {
    flex: 1,
    fontSize: fontSizes.sm,
    color: colors.text,
  },
});
