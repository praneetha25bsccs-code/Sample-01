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
import { validateLoginForm } from '../utils/validation';

export default function LoginScreen({ navigation }) {
  const { login, authError, clearAuthError } = useAuth();
  const { showAck } = useConfirm();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ email: false, password: false });
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const validation = useMemo(
    () => validateLoginForm({ email, password }),
    [email, password]
  );

  async function handleLogin() {
    if (submittingRef.current) return;
    setTouched({ email: true, password: true });
    if (!validation.isValid) {
      showAck({
        title: 'Cannot log in',
        message: Object.values(validation.errors)[0],
        type: 'warning',
      });
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const result = await login({ email, password });
      if (result?.ok) {
        showAck({
          title: 'Logged in',
          message: `Welcome back, ${result.user?.name || 'Mover'}!`,
          type: 'success',
        });
      } else {
        showAck({
          title: 'Login failed',
          message: result?.error || 'Unable to log in. Please try again.',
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
            <Text style={styles.emoji}>🔑</Text>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>
              Log in to pick up your MovingMate plan right where you left off.
            </Text>
          </View>

          <View style={styles.card}>
            {authError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{authError}</Text>
              </View>
            ) : null}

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
              placeholder="Enter your password"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              error={touched.password ? validation.errors.password : null}
            />

            <AppButton
              title="Login"
              onPress={handleLogin}
              disabled={!validation.isValid}
              loading={submitting}
              style={styles.submitButton}
            />
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>New here? </Text>
            <TouchableOpacity
              onPress={() => {
                clearAuthError();
                navigation.navigate('Register');
              }}
            >
              <Text style={styles.linkText}>Register</Text>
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
    marginBottom: spacing.xxl,
  },
  emoji: {
    fontSize: 42,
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
