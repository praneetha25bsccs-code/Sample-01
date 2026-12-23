import React, {
  createContext,
  useCallback,
  useContext,
  useState,
} from 'react';
import {
  Alert,
  Modal,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../components/AppButton';
import { colors, fontSizes, radius, shadows, spacing } from '../theme/theme';

const ConfirmContext = createContext(null);

const ACK_THEMES = {
  success: {
    icon: 'checkmark-circle',
    color: colors.success,
    bg: colors.successSoft,
  },
  info: {
    icon: 'information-circle',
    color: colors.primaryDark,
    bg: colors.primarySoft,
  },
  warning: {
    icon: 'alert-circle',
    color: colors.warning,
    bg: colors.warningSoft,
  },
  danger: {
    icon: 'trash',
    color: colors.danger,
    bg: colors.dangerSoft,
  },
};

export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const [ack, setAck] = useState(null);

  const showAck = useCallback(
    ({ title, message, type = 'success' }) => {
      setAck({
        title: title || 'Done',
        message: message || '',
        type: ACK_THEMES[type] ? type : 'success',
      });
    },
    []
  );

  const dismissAck = useCallback(() => {
    setAck(null);
  }, []);

  const confirm = useCallback(
    ({
      title = 'Confirm',
      message = 'Are you sure?',
      cancelText = 'Cancel',
      confirmText = 'Confirm',
      destructive = false,
      onConfirm,
    }) => {
      if (Platform.OS !== 'web') {
        Alert.alert(title, message, [
          { text: cancelText, style: 'cancel' },
          {
            text: confirmText,
            style: destructive ? 'destructive' : 'default',
            onPress: () => onConfirm?.(),
          },
        ]);
        return;
      }

      setDialog({
        title,
        message,
        cancelText,
        confirmText,
        destructive,
        onConfirm,
      });
    },
    []
  );

  const handleCancel = useCallback(() => {
    setDialog(null);
  }, []);

  const handleConfirm = useCallback(() => {
    const action = dialog?.onConfirm;
    setDialog(null);
    action?.();
  }, [dialog]);

  const ackTheme = ack ? ACK_THEMES[ack.type] : null;

  return (
    <ConfirmContext.Provider value={{ confirm, showAck, dismissAck }}>
      {children}

      {Platform.OS === 'web' && dialog ? (
        <Modal
          visible
          transparent
          animationType="fade"
          onRequestClose={handleCancel}
          accessibilityViewIsModal
        >
          <View style={styles.overlay}>
            <View style={styles.card}>
              <Text style={styles.title}>{dialog.title}</Text>
              <Text style={styles.message}>{dialog.message}</Text>
              <View style={styles.actions}>
                <AppButton
                  title={dialog.cancelText}
                  variant="outline"
                  onPress={handleCancel}
                  style={styles.button}
                />
                <AppButton
                  title={dialog.confirmText}
                  variant={dialog.destructive ? 'danger' : 'primary'}
                  onPress={handleConfirm}
                  style={styles.button}
                />
              </View>
            </View>
          </View>
        </Modal>
      ) : null}

      {ack && ackTheme ? (
        <Modal
          visible
          transparent
          animationType="fade"
          onRequestClose={dismissAck}
          accessibilityViewIsModal
        >
          <View style={styles.overlay}>
            <View
              style={[styles.card, styles.ackCard, { borderTopColor: ackTheme.color }]}
              accessibilityRole="alert"
            >
              <View style={[styles.ackIconWrap, { backgroundColor: ackTheme.bg }]}>
                <Ionicons name={ackTheme.icon} size={32} color={ackTheme.color} />
              </View>
              <Text style={styles.ackTitle}>{ack.title}</Text>
              {ack.message ? (
                <Text style={styles.ackMessage}>{ack.message}</Text>
              ) : null}
              <AppButton
                title="OK"
                onPress={dismissAck}
                style={[styles.ackButton, { backgroundColor: ackTheme.color }]}
                testID="ack-ok-button"
              />
            </View>
          </View>
        </Modal>
      ) : null}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error('useConfirm must be used inside a ConfirmProvider.');
  }
  return ctx;
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  title: {
    fontSize: fontSizes.lg,
    fontWeight: '800',
    color: colors.text,
    marginBottom: spacing.xs + 2,
  },
  message: {
    fontSize: fontSizes.sm,
    color: colors.mutedText,
    lineHeight: 20,
    marginBottom: spacing.xl,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  button: {
    flex: 1,
    minHeight: 44,
  },
  ackCard: {
    alignItems: 'center',
    borderTopWidth: 5,
  },
  ackIconWrap: {
    width: 64,
    height: 64,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  ackTitle: {
    fontSize: fontSizes.xl,
    fontWeight: '800',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.xs + 2,
  },
  ackMessage: {
    fontSize: fontSizes.sm,
    color: colors.mutedText,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  ackButton: {
    width: '100%',
    minHeight: 46,
  },
});
