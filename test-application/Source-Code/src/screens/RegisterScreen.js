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
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import AppTextInput from '../components/AppTextInput';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../context/ConfirmContext';
import { colors, fontSizes, radius, shadows, spacing } from '../theme/theme';
import { validateRegisterForm } from '../utils/validation';

export default function RegisterScreen({ navigation }) {
  const { register, authError, clearAuthError } = useAuth();
  const { showAck } = useConfirm();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const validation = useMemo(
    () => validateRegisterForm({ name, email, password, confirmPassword }),
    [name, email, password, confirmPassword]
  );

  async function handleRegister() {
    if (submittingRef.current) return;
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    });
    if (!validation.isValid) {
      showAck({
        title: 'Cannot create account',
        message: Object.values(validation.errors)[0],
        type: 'warning',
      });
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const result = await register({ name, email, password });
      if (result?.ok) {
        showAck({
          title: 'Account created',
          message: `Welcome to MovingMate, ${result.user?.name || 'Mover'}!`,
          type: 'success',
        });
      } else {
        showAck({
          title: 'Registration failed',
          message: result?.error || 'Unable to create your account. Please try again.',
          type: 'warning',
        });
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.emoji}>📦</Text>
            <Text style={styles.title}>Create your account</Text>
            <Text style={styles.subtitle}>
              Start planning your family move with checklists, boxes, and reminders.
            </Text>
          </View>

          <View style={styles.card}>
            {authError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{authError}</Text>
              </View>
            ) : null}

            <AppTextInput
              label="Full Name"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (!touched.name) setTouched((t) => ({ ...t, name: true }));
                if (authError) clearAuthError();
              }}
              placeholder="e.g. Sharma Family"
              autoCapitalize="words"
              error={touched.name ? validation.errors.name : null}
            />

            <AppTextInput
              label="Email"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                if (!touched.email) setTouched((t) => ({ ...t, email: true }));
                if (authError) clearAuthError();
              }}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              error={touched.email ? validation.errors.email : null}
            />

            <AppTextInput
              label="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (!touched.password) setTouched((t) => ({ ...t, password: true }));
                if (authError) clearAuthError();
              }}
              placeholder="At least 6 characters"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              error={touched.password ? validation.errors.password : null}
            />

            <AppTextInput
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={(text) => {
                setConfirmPassword(text);
                if (!touched.confirmPassword) {
                  setTouched((t) => ({ ...t, confirmPassword: true }));
                }
                if (authError) clearAuthError();
              }}
              placeholder="Re-enter your password"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              error={touched.confirmPassword ? validation.errors.confirmPassword : null}
            />

            <AppButton
              title="Register"
              onPress={handleRegister}
              disabled={!validation.isValid}
              loading={submitting}
              style={styles.submitButton}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity
              onPress={() => {
                clearAuthError();
                navigation.navigate('Login');
              }}
            >
              <Text style={styles.linkText}>Login</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  emoji: {
    fontSize: 40,
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: fontSizes.xxl,
    fontWeight: '800',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSizes.sm,
    color: colors.mutedText,
    textAlign: 'center',
    lineHeight: 20,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  errorBanner: {
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  errorBannerText: {
    color: colors.danger,
    fontSize: fontSizes.sm,
    fontWeight: '600',
  },
  submitButton: {
    marginTop: spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  footerText: {
    fontSize: fontSizes.md,
    color: colors.mutedText,
  },
  linkText: {
    fontSize: fontSizes.md,
    fontWeight: '700',
    color: colors.primaryDark,
  },
});
