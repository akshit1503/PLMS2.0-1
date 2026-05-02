import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { colors, spacing, typography, radius } from '../src/theme';
import { Button } from '../src/ui';
import { api } from '../src/api';
import { useAuth } from '../src/auth';

const LEN = 6;

export default function Otp() {
  const { email, demoOtp } = useLocalSearchParams<{ email: string; demoOtp?: string }>();
  const router = useRouter();
  const { signIn } = useAuth();
  const [code, setCode] = useState<string[]>(Array(LEN).fill(''));
  const inputs = useRef<Array<TextInput | null>>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (demoOtp && demoOtp.length === LEN) {
      setCode(demoOtp.split(''));
    }
  }, [demoOtp]);

  const onChange = (val: string, i: number) => {
    const cleaned = val.replace(/\D/g, '');
    if (!cleaned) {
      const next = [...code];
      next[i] = '';
      setCode(next);
      return;
    }
    if (cleaned.length > 1) {
      // Pasted code
      const chars = cleaned.slice(0, LEN).split('');
      const next = Array(LEN).fill('');
      chars.forEach((c, idx) => (next[idx] = c));
      setCode(next);
      inputs.current[Math.min(chars.length, LEN - 1)]?.focus();
      return;
    }
    const next = [...code];
    next[i] = cleaned[0];
    setCode(next);
    if (i < LEN - 1) inputs.current[i + 1]?.focus();
  };

  const onKey = (e: any, i: number) => {
    if (e.nativeEvent.key === 'Backspace' && !code[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const otp = code.join('');
    if (otp.length !== LEN) {
      Alert.alert('OTP', 'Please enter the 6-digit OTP.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.verifyOtp(String(email), otp);
      if (!res.success || !res.user || !res.token) {
        Alert.alert('Verification Failed', res.message || 'Invalid OTP');
        return;
      }
      await signIn(res.user, res.token);
      router.replace('/(tabs)');
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to verify OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      const res = await api.sendOtp(String(email));
      const match = res.message.match(/OTP:\s*(\d{6})/);
      if (match) {
        Alert.alert('New OTP', `Demo OTP: ${match[1]}`);
        setCode(match[1].split(''));
      } else {
        Alert.alert('OTP Sent', res.message);
      }
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to resend');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <View style={styles.iconWrap}>
        <Ionicons name="shield-checkmark" size={28} color={colors.primary} />
      </View>
      <Text style={typography.h2}>Enter OTP</Text>
      <Text style={[typography.body, { marginTop: 6, textAlign: 'center' }]}>
        Sent to <Text style={{ color: colors.textPrimary, fontWeight: '700' }}>{email}</Text>
      </Text>

      <View style={styles.otpRow}>
        {code.map((c, i) => (
          <TextInput
            key={i}
            ref={(el) => {
              inputs.current[i] = el;
            }}
            testID={`otp-digit-${i}`}
            value={c}
            onChangeText={(v) => onChange(v, i)}
            onKeyPress={(e) => onKey(e, i)}
            keyboardType="number-pad"
            maxLength={LEN}
            style={[styles.otpBox, c ? styles.otpBoxFilled : null]}
            selectionColor={colors.primary}
          />
        ))}
      </View>

      {demoOtp ? (
        <Text style={styles.demoHint}>Demo OTP: {demoOtp}</Text>
      ) : null}

      <View style={{ height: spacing.xl }} />

      <Button
        label="Verify & Login"
        icon="log-in-outline"
        onPress={handleVerify}
        loading={loading}
        testID="login-verify-btn"
      />

      <TouchableOpacity onPress={handleResend} style={styles.resend}>
        <Text style={styles.resendText}>
          Didn&apos;t receive OTP? <Text style={{ color: colors.primary, fontWeight: '700' }}>Resend</Text>
        </Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
    alignItems: 'center',
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary + '22',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  otpRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: spacing.xl,
    justifyContent: 'center',
  },
  otpBox: {
    width: 44,
    height: 54,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    color: colors.textPrimary,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '800',
  },
  otpBoxFilled: { borderColor: colors.primary },
  demoHint: { color: colors.primary, marginTop: 12, fontSize: 12, fontWeight: '700' },
  resend: { marginTop: spacing.lg, padding: 10 },
  resendText: { color: colors.textSecondary, fontSize: 13 },
});
