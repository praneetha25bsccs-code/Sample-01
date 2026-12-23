import React, { useCallback, useMemo, useState } from 'react';
import {
  LayoutAnimation,
  Platform,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import EmptyState from '../components/EmptyState';
import TaskCard from '../components/TaskCard';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../context/ConfirmContext';
import { useMovingPlan } from '../context/MovingPlanContext';
import { useTasks } from '../context/TasksContext';
import { colors, fontSizes, radius, shadows, spacing } from '../theme/theme';
import {
  formatDisplayDate,
  groupTasks,
  isDueToday,
  isOverdue,
} from '../utils/dateUtils';
import { getPackingStats } from '../utils/packingUtils';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function DashboardScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { confirm, showAck } = useConfirm();
  const { tasks, storageError, toggleComplete, deleteTask, refreshTasks } = useTasks();
  const { boxes, addressReminders, utilityTransfers, movingDayChecklist } = useMovingPlan();

  const [activeFilter, setActiveFilter] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const today = useMemo(() => new Date(), []);

  const counts = useMemo(() => {
    let overdue = 0;
    let dueToday = 0;
    let upcoming = 0;
    let done = 0;

    for (const task of tasks) {
      if (!task) continue;
      if (task.completed) {
        done += 1;
      } else if (isOverdue(task.dueDate, false, today)) {
        overdue += 1;
      } else if (isDueToday(task.dueDate, today)) {
        dueToday += 1;
      } else {
        upcoming += 1;
      }
    }

    return {
      overdue,
      today: dueToday,
      upcoming,
      done,
      total: tasks.length,
    };
  }, [tasks, today]);

  const packingStats = useMemo(() => getPackingStats(boxes), [boxes]);

  const reminderSummary = useMemo(() => {
    const addrDone = addressReminders.filter((r) => r.done).length;
    let utilDone = 0;
    let utilTotal = 0;
    for (const util of utilityTransfers) {
      for (const step of util.steps || []) {
        utilTotal += 1;
        if (step.done) utilDone += 1;
      }
    }
    return {
      done: addrDone + utilDone,
      total: addressReminders.length + utilTotal,
    };
  }, [addressReminders, utilityTransfers]);

  const movingDaySummary = useMemo(() => {
    const done = movingDayChecklist.filter((i) => i.done).length;
    return { done, total: movingDayChecklist.length };
  }, [movingDayChecklist]);

  const sections = useMemo(() => {
    const allSections = groupTasks(tasks, today);
    if (!activeFilter) return allSections;
    return allSections.filter((section) => {
      if (activeFilter === 'done') return section.key === 'completed';
      return section.key === activeFilter;
    });
  }, [tasks, today, activeFilter]);

  const progressRatio = counts.total > 0 ? counts.done / counts.total : 0;

  const handleLogout = useCallback(() => {
    confirm({
      title: 'Log out',
      message: 'Are you sure you want to log out of MovingMate?',
      confirmText: 'Log out',
      destructive: true,
      onConfirm: async () => {
        await logout();
        showAck({
          title: 'Logged out',
          message: 'You have been signed out safely.',
          type: 'info',
        });
      },
    });
  }, [confirm, logout, showAck]);

  const handleToggleComplete = useCallback(
    (taskId) => {
      const target = tasks.find((t) => t.id === taskId);
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      toggleComplete(taskId);
      if (target) {
        const willComplete = !target.completed;
        showAck({
          title: willComplete ? 'Task completed' : 'Task marked pending',
          message: target.title,
          type: willComplete ? 'success' : 'info',
        });
      }
    },
    [showAck, tasks, toggleComplete]
  );

  const handleDeleteTask = useCallback(
    (task) => {
      confirm({
        title: 'Delete task',
        message: `Remove "${task.title}" from your moving checklist?`,
        confirmText: 'Delete',
        destructive: true,
        onConfirm: () => {
          LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
          deleteTask(task.id);
          showAck({
            title: 'Task deleted',
            message: `"${task.title}" was removed.`,
            type: 'danger',
          });
        },
      });
    },
    [confirm, deleteTask, showAck]
  );

  const handleEditTask = useCallback(
    (task) => {
      navigation.navigate('AddTask', { task });
    },
    [navigation]
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const ok = await refreshTasks();
      showAck({
        title: ok ? 'Checklist refreshed' : 'Refresh failed',
        message: ok
          ? 'Your moving tasks are up to date.'
          : 'Could not load your saved tasks. Please try again.',
        type: ok ? 'info' : 'warning',
      });
    } finally {
      setRefreshing(false);
    }
  }, [refreshTasks, showAck]);

  const filterChips = [
    { key: 'overdue', label: 'Overdue', count: counts.overdue, color: colors.danger, soft: colors.dangerSoft },
    { key: 'today', label: 'Today', count: counts.today, color: colors.warning, soft: colors.warningSoft },
    { key: 'upcoming', label: 'Upcoming', count: counts.upcoming, color: colors.primary, soft: colors.primarySoft },
    { key: 'done', label: 'Done', count: counts.done, color: colors.success, soft: colors.successSoft },
  ];

  const listHeader = (
    <View>
      {storageError ? (
        <View style={styles.warningBanner}>
          <Ionicons name="warning-outline" size={18} color={colors.danger} />
          <Text style={styles.warningBannerText}>{storageError}</Text>
        </View>
      ) : null}

      <View style={styles.progressCard}>
        <View style={styles.progressTopRow}>
          <View>
            <Text style={styles.progressTitle}>Moving Progress</Text>
            <Text style={styles.progressSubtext}>
              {counts.done} of {counts.total} tasks completed
            </Text>
          </View>
          <View style={styles.percentPill}>
            <Text style={styles.percentText}>
              {Math.round(progressRatio * 100)}%
            </Text>
          </View>
        </View>
        <View style={styles.progressTrack}>
          <View
            style={[
              styles.progressFill,
              { width: `${Math.min(100, Math.round(progressRatio * 100))}%` },
            ]}
          />
        </View>
      </View>

      <View style={styles.quickGrid}>
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.quickCard}
          onPress={() => navigation.navigate('PackingInventory')}
        >
          <View style={[styles.quickIconWrap, { backgroundColor: colors.accentSoft }]}>
            <Ionicons name="cube-outline" size={20} color={colors.accent} />
          </View>
          <Text style={styles.quickLabel}>Packing</Text>
          <Text style={styles.quickValue}>
            {packingStats.packedBoxes}/{packingStats.totalBoxes} boxes
          </Text>
          <Text style={styles.quickMeta}>{packingStats.totalItems} items</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.quickCard}
          onPress={() => navigation.navigate('AddressUtilities')}
        >
          <View style={[styles.quickIconWrap, { backgroundColor: colors.secondarySoft }]}>
            <Ionicons name="notifications-outline" size={20} color="#B45309" />
          </View>
          <Text style={styles.quickLabel}>Address & Utils</Text>
          <Text style={styles.quickValue}>
            {reminderSummary.done}/{reminderSummary.total} done
          </Text>
          <Text style={styles.quickMeta}>Transfers & updates</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.quickCard}
          onPress={() => navigation.navigate('MovingDay')}
        >
          <View style={[styles.quickIconWrap, { backgroundColor: colors.successSoft }]}>
            <Ionicons name="checkmark-done-outline" size={20} color={colors.success} />
          </View>
          <Text style={styles.quickLabel}>Moving Day</Text>
          <Text style={styles.quickValue}>
            {movingDaySummary.done}/{movingDaySummary.total} steps
          </Text>
          <Text style={styles.quickMeta}>Shared checklist</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filterRow}>
        {filterChips.map((chip) => {
          const isSelected = activeFilter === chip.key;
          return (
            <TouchableOpacity
              key={chip.key}
              activeOpacity={0.8}
              onPress={() =>
                setActiveFilter((prev) => (prev === chip.key ? null : chip.key))
              }
              style={[
                styles.chip,
                {
                  backgroundColor: isSelected ? chip.color : chip.soft,
                  borderColor: isSelected ? chip.color : 'transparent',
                },
              ]}
            >
              <Text
                style={[
                  styles.chipLabel,
                  { color: isSelected ? colors.white : chip.color },
                ]}
              >
                {chip.label}
              </Text>
              <View
                style={[
                  styles.chipBadge,
                  {
                    backgroundColor: isSelected
                      ? 'rgba(255,255,255,0.25)'
                      : colors.white,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.chipCount,
                    { color: isSelected ? colors.white : chip.color },
                  ]}
                >
                  {chip.count}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.sectionHeadingRow}>
        <Text style={styles.timelineHeading}>
          {activeFilter ? 'Filtered Timeline' : 'Relocation Timeline'}
        </Text>
        {activeFilter ? (
          <TouchableOpacity onPress={() => setActiveFilter(null)}>
            <Text style={styles.clearFilterText}>Clear filter</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <View style={styles.headerTextWrap}>
          <Text style={styles.greeting} numberOfLines={1}>
            Hi, {user?.name || 'Mover'}
          </Text>
          <Text style={styles.dateText}>{formatDisplayDate(today)}</Text>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Log out"
          onPress={handleLogout}
          style={styles.logoutButton}
        >
          <Ionicons name="log-out-outline" size={22} color={colors.danger} />
        </TouchableOpacity>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={listHeader}
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <View
              style={[styles.sectionDot, { backgroundColor: section.color }]}
            />
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionCountPill}>
              <Text style={styles.sectionCountText}>{section.data.length}</Text>
            </View>
          </View>
        )}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            now={today}
            onToggleComplete={handleToggleComplete}
            onPress={handleEditTask}
            onDelete={handleDeleteTask}
          />
        )}
        ListEmptyComponent={
          activeFilter ? (
            <EmptyState
              icon="🔍"
              title="No matching tasks"
              message="No relocation tasks fall in this filter right now."
              actionTitle="Show All Tasks"
              onAction={() => setActiveFilter(null)}
            />
          ) : (
            <EmptyState
              icon="🏡"
              title="No tasks yet"
              message="Your moving checklist is empty. Start planning your move!"
              actionTitle="Add First Task"
              onAction={() => navigation.navigate('AddTask')}
            />
          )
        }
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      />

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Add new moving task"
        activeOpacity={0.85}
        style={styles.fab}
        onPress={() => navigation.navigate('AddTask')}
      >
        <Ionicons name="add" size={30} color={colors.white} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    backgroundColor: colors.background,
  },
  headerTextWrap: {
    flex: 1,
    paddingRight: spacing.md,
  },
  greeting: {
    fontSize: fontSizes.xxl,
    fontWeight: '800',
    color: colors.text,
  },
  dateText: {
    fontSize: fontSizes.sm,
    color: colors.mutedText,
    marginTop: 2,
  },
  logoutButton: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: 100,
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  warningBannerText: {
    flex: 1,
    fontSize: fontSizes.xs,
    color: colors.danger,
    fontWeight: '600',
  },
  progressCard: {
    backgroundColor: colors.primaryDark,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.card,
  },
  progressTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  progressTitle: {
    fontSize: fontSizes.lg,
    fontWeight: '700',
    color: colors.white,
  },
  progressSubtext: {
    fontSize: fontSizes.sm,
    color: '#CCFBF1',
    marginTop: 2,
  },
  percentPill: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
  },
  percentText: {
    color: colors.white,
    fontWeight: '800',
    fontSize: fontSizes.md,
  },
  progressTrack: {
    height: 8,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,255,255,0.22)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.full,
    backgroundColor: colors.secondary,
  },
  quickGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  quickCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  quickIconWrap: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  quickLabel: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
    color: colors.text,
  },
  quickValue: {
    fontSize: fontSizes.sm,
    fontWeight: '800',
    color: colors.primaryDark,
    marginTop: 2,
  },
  quickMeta: {
    fontSize: 11,
    color: colors.mutedText,
    marginTop: 2,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    gap: 6,
  },
  chipLabel: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
  },
  chipBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  chipCount: {
    fontSize: 11,
    fontWeight: '800',
  },
  sectionHeadingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  timelineHeading: {
    fontSize: fontSizes.lg,
    fontWeight: '800',
    color: colors.text,
  },
  clearFilterText: {
    fontSize: fontSizes.sm,
    color: colors.primaryDark,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
    gap: spacing.sm,
  },
  sectionDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  sectionTitle: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    color: colors.text,
  },
  sectionCountPill: {
    backgroundColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
    borderRadius: radius.full,
  },
  sectionCountText: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
    color: colors.mutedText,
  },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    bottom: spacing.xl,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.fab,
  },
});
