import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  categoryColors,
  colors,
  fontSizes,
  radius,
  shadows,
  spacing,
} from '../theme/theme';
import { formatDueLabel, getStatusColor } from '../utils/dateUtils';

export default function TaskCard({
  task,
  onToggleComplete,
  onPress,
  onDelete,
  now,
}) {
  const status = getStatusColor(task, now);
  const categoryStyle = categoryColors[task.category] || {
    bg: colors.accentSoft,
    text: colors.accent,
  };
  const dueLabel = formatDueLabel(task.dueDate, task.completed, now);
  const showLeftBorder =
    status.key === 'overdue' || status.key === 'today' || status.key === 'completed';

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onPress?.(task)}
      onLongPress={() => onDelete?.(task)}
      style={[
        styles.card,
        showLeftBorder && { borderLeftWidth: 4, borderLeftColor: status.color },
        task.completed && styles.completedCard,
      ]}
    >
      <TouchableOpacity
        accessibilityRole="checkbox"
        accessibilityState={{ checked: Boolean(task.completed) }}
        accessibilityLabel={`Mark ${task.title} as ${task.completed ? 'incomplete' : 'complete'}`}
        onPress={() => onToggleComplete?.(task.id)}
        style={styles.checkboxHitArea}
        hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
      >
        <View
          style={[
            styles.checkboxCircle,
            {
              borderColor: task.completed
                ? colors.success
                : status.key === 'overdue'
                ? colors.danger
                : status.key === 'today'
                ? colors.warning
                : colors.border,
            },
            task.completed && styles.checkboxChecked,
          ]}
        >
          {task.completed ? (
            <Ionicons name="checkmark" size={16} color={colors.white} />
          ) : null}
        </View>
      </TouchableOpacity>

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text
            numberOfLines={2}
            ellipsizeMode="tail"
            style={[styles.title, task.completed && styles.completedTitle]}
          >
            {task.title}
          </Text>
          {status.key === 'overdue' ? (
            <View style={[styles.statusBadge, { backgroundColor: status.softColor }]}>
              <Text style={[styles.statusBadgeText, { color: status.color }]}>
                OVERDUE
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.metaRow}>
          <View style={[styles.categoryBadge, { backgroundColor: categoryStyle.bg }]}>
            <Text style={[styles.categoryText, { color: categoryStyle.text }]}>
              {task.category}
            </Text>
          </View>

          <View style={styles.dueRow}>
            <Ionicons
              name={task.completed ? 'checkmark-circle-outline' : 'calendar-outline'}
              size={13}
              color={status.color}
              style={styles.dueIcon}
            />
            <Text style={[styles.dueText, { color: status.color }]}>
              {dueLabel}
            </Text>
          </View>
        </View>
      </View>

      {onDelete ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={`Delete ${task.title}`}
          onPress={() => onDelete(task)}
          style={styles.deleteButton}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <Ionicons name="trash-outline" size={18} color={colors.mutedText} />
        </TouchableOpacity>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingRight: spacing.md,
    paddingLeft: spacing.xs,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  completedCard: {
    opacity: 0.72,
    backgroundColor: '#F8FAFC',
  },
  checkboxHitArea: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  checkboxChecked: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  content: {
    flex: 1,
    paddingRight: spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.xs + 2,
  },
  title: {
    flex: 1,
    fontSize: fontSizes.md,
    fontWeight: '600',
    color: colors.text,
    lineHeight: 20,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    color: colors.mutedText,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  categoryBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  categoryText: {
    fontSize: fontSizes.xs - 1,
    fontWeight: '700',
  },
  dueRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dueIcon: {
    marginRight: 3,
  },
  dueText: {
    fontSize: fontSizes.xs,
    fontWeight: '600',
  },
  deleteButton: {
    minWidth: 36,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
