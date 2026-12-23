import React, { useMemo, useState } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import AppTextInput from '../components/AppTextInput';
import { useConfirm } from '../context/ConfirmContext';
import { useMovingPlan } from '../context/MovingPlanContext';
import { colors, fontSizes, radius, shadows, spacing } from '../theme/theme';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function MovingDayScreen() {
  const { confirm, showAck } = useConfirm();
  const {
    movingDayChecklist,
    addMovingDayItem,
    toggleMovingDayItem,
    deleteMovingDayItem,
  } = useMovingPlan();

  const [newItemText, setNewItemText] = useState('');
  const [error, setError] = useState(null);

  const progress = useMemo(() => {
    const done = movingDayChecklist.filter((i) => i.done).length;
    const total = movingDayChecklist.length;
    return {
      done,
      total,
      percent: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  }, [movingDayChecklist]);

  function handleAdd() {
    const res = addMovingDayItem(newItemText);
    if (!res.ok) {
      setError(res.error);
      showAck({
        title: 'Could not add task',
        message: res.error,
        type: 'warning',
      });
      return;
    }
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    const added = newItemText.trim();
    setNewItemText('');
    setError(null);
    showAck({
      title: 'Moving-day task added',
      message: added,
      type: 'success',
    });
  }

  function handleDelete(item) {
    confirm({
      title: 'Remove item',
      message: `Remove "${item.title}" from Moving Day checklist?`,
      confirmText: 'Remove',
      destructive: true,
      onConfirm: () => {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        deleteMovingDayItem(item.id);
        showAck({
          title: 'Moving-day task removed',
          message: `"${item.title}" was removed.`,
          type: 'danger',
        });
      },
    });
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.banner}>
        <Text style={styles.bannerEmoji}>🚚</Text>
        <View style={styles.bannerTextWrap}>
          <Text style={styles.bannerTitle}>Moving Day Readiness</Text>
          <Text style={styles.bannerSubtitle}>
            {progress.done} of {progress.total} critical steps done ({progress.percent}%)
          </Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress.percent}%` }]} />
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <AppTextInput
          label="Add Shared Moving-Day Task"
          value={newItemText}
          onChangeText={(text) => {
            setNewItemText(text);
            setError(null);
          }}
          placeholder="e.g. Confirm elevator booking & parking spot"
          error={error}
          style={styles.input}
        />
        <AppButton title="Add to Checklist" onPress={handleAdd} />
      </View>

      {movingDayChecklist.map((item) => (
        <View
          key={item.id}
          style={[styles.itemCard, item.done && styles.itemCardDone]}
        >
          <TouchableOpacity
            accessibilityRole="checkbox"
            accessibilityState={{ checked: Boolean(item.done) }}
            onPress={() => {
              const willComplete = !item.done;
              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
              toggleMovingDayItem(item.id);
              showAck({
                title: willComplete ? 'Step completed' : 'Step marked pending',
                message: item.title,
                type: willComplete ? 'success' : 'info',
              });
            }}
            style={styles.checkArea}
          >
            <View style={[styles.circle, item.done && styles.circleChecked]}>
              {item.done ? (
                <Ionicons name="checkmark" size={16} color={colors.white} />
              ) : null}
            </View>
          </TouchableOpacity>

          <Text style={[styles.itemTitle, item.done && styles.itemTitleDone]}>
            {item.title}
          </Text>

          <TouchableOpacity
            onPress={() => handleDelete(item)}
            style={styles.deleteBtn}
          >
            <Ionicons name="trash-outline" size={18} color={colors.mutedText} />
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryDark,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.md,
    ...shadows.card,
  },
  bannerEmoji: {
    fontSize: 36,
  },
  bannerTextWrap: {
    flex: 1,
  },
  bannerTitle: {
    fontSize: fontSizes.lg,
    fontWeight: '800',
    color: colors.white,
  },
  bannerSubtitle: {
    fontSize: fontSizes.xs,
    color: '#CCFBF1',
    marginTop: 2,
    marginBottom: spacing.sm,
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
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  input: {
    marginBottom: spacing.md,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    paddingVertical: spacing.sm,
    paddingRight: spacing.sm,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  itemCardDone: {
    opacity: 0.72,
    backgroundColor: '#F8FAFC',
  },
  checkArea: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  circleChecked: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  itemTitle: {
    flex: 1,
    fontSize: fontSizes.md,
    fontWeight: '600',
    color: colors.text,
  },
  itemTitleDone: {
    textDecorationLine: 'line-through',
    color: colors.mutedText,
  },
  deleteBtn: {
    minWidth: 38,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
