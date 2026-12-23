import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import { colors, fontSizes, radius, shadows, spacing } from '../theme/theme';

export default function WelcomeScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.heroSection}>
          <View style={styles.illustrationCard}>
            <Text style={styles.illustrationEmoji}>🏡📦🚚</Text>
            <View style={styles.pillRow}>
              <View style={[styles.pill, { backgroundColor: colors.primarySoft }]}>
                <Text style={[styles.pillText, { color: colors.primaryDark }]}>
                  Checklists
                </Text>
              </View>
              <View style={[styles.pill, { backgroundColor: colors.secondarySoft }]}>
                <Text style={[styles.pillText, { color: '#B45309' }]}>
                  Box Labels
                </Text>
              </View>
              <View style={[styles.pill, { backgroundColor: colors.accentSoft }]}>
                <Text style={[styles.pillText, { color: colors.accent }]}>
                  Reminders
                </Text>
              </View>
            </View>
          </View>

          <Text style={styles.appName}>MovingMate</Text>
          <Text style={styles.tagline}>
            Make your move simple and stress-free
          </Text>
          <Text style={styles.subtitle}>
            Organise timelines, packing boxes, address changes, utility transfers,
            and moving-day tasks in one place for your whole family.
          </Text>
        </View>

        <View style={styles.actions}>
          <AppButton
            title="Login"
            onPress={() => navigation.navigate('Login')}
            style={styles.primaryButton}
          />
          <AppButton
            title="Register"
            variant="outline"
            onPress={() => navigation.navigate('Register')}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.xxl,
  },
  heroSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  illustrationCard: {
    width: '100%',
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    paddingVertical: spacing.xxxl,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.xxl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  illustrationEmoji: {
    fontSize: 52,
    marginBottom: spacing.lg,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  pill: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
  },
  pillText: {
    fontSize: fontSizes.xs,
    fontWeight: '700',
  },
  appName: {
    fontSize: fontSizes.hero + 4,
    fontWeight: '800',
    color: colors.primaryDark,
    letterSpacing: -0.5,
    marginBottom: spacing.sm,
  },
  tagline: {
    fontSize: fontSizes.lg,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  subtitle: {
    fontSize: fontSizes.sm,
    color: colors.mutedText,
    textAlign: 'center',
    lineHeight: 21,
    paddingHorizontal: spacing.sm,
  },
  actions: {
    gap: spacing.md,
    paddingBottom: spacing.sm,
  },
  primaryButton: {
    width: '100%',
  },
});
