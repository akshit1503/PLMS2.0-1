import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  Keyboard,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, spacing, typography, radius } from '../src/theme';
import { Button } from '../src/ui';
import { api } from '../src/api';

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@college.edu');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!email.trim() || !email.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid college email.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.sendOtp(email.trim());
      if (!res.success) {
        Alert.alert('Login', res.message);
        return;
      }
      // Extract OTP from demo message if present
      const match = res.message.match(/OTP:\s*(\d{6})/);
      const demoOtp = match ? match[1] : '';
      router.push({ pathname: '/otp', params: { email: email.trim(), demoOtp } });
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    // The backend uses a simple OTP login. "Continue with Google" pre-fills a
    // college email so the same secure OTP flow is used.
    setEmail('admin@college.edu');
    Alert.alert(
      'Google Sign-In',
      'For demo: we will send an OTP to your college email to complete sign-in.',
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.heroWrap}>
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1762506168883-0f829364d598?crop=entropy&cs=srgb&fm=jpg&w=800&q=85',
                }}
                style={styles.hero}
              />
              <View style={styles.heroOverlay} />
            </View>

            <View style={styles.brandRow}>
              <View style={styles.brandIcon}>
                <Ionicons name="car-sport" size={22} color="#fff" />
              </View>
              <View>
                <Text style={typography.h2}>PLMS Security</Text>
                <Text style={typography.body}>Campus Parking Management</Text>
              </View>
            </View>

            <View style={{ marginTop: spacing.xl }}>
              <Text style={typography.label}>College Email</Text>
              <View style={styles.inputRow}>
                <Ionicons name="mail-outline" size={18} color={colors.textSecondary} />
                <TextInput
                  testID="login-email-input"
                  value={email}
                  onChangeText={setEmail}
                  placeholder="your.name@college.edu"
                  placeholderTextColor={colors.textMuted}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  style={styles.input}
                />
              </View>
              <Text style={[typography.caption, { marginTop: 6 }]}>
                Use your official college email address.
              </Text>

              <View style={{ height: spacing.lg }} />

              <Button
                label="Send OTP"
                icon="paper-plane-outline"
                onPress={handleSend}
                loading={loading}
                testID="login-send-otp-btn"
              />

              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>OR</Text>
                <View style={styles.dividerLine} />
              </View>

              <Button
                label="Continue with Google"
                icon="logo-google"
                variant="secondary"
                onPress={handleGoogle}
                testID="login-google-btn"
              />

              <View style={styles.demoBox}>
                <Ionicons name="information-circle-outline" size={16} color={colors.primary} />
                <Text style={styles.demoText}>
                  Demo: use any email ending with @college.edu. The OTP will be shown on the next screen.
                </Text>
              </View>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: spacing.lg, paddingBottom: spacing.xxl },
  heroWrap: {
    height: 160,
    borderRadius: radius.lg,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  hero: { width: '100%', height: '100%' },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10,11,14,0.55)',
  },
  brandRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  brandIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    marginTop: 6,
    minHeight: 48,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    marginLeft: 8,
    fontSize: 16,
    paddingVertical: 10,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.lg,
    gap: 12,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
  },
  demoBox: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    backgroundColor: colors.primary + '15',
    borderWidth: 1,
    borderColor: colors.primary + '33',
    borderRadius: radius.md,
    padding: 12,
    marginTop: spacing.lg,
  },
  demoText: { flex: 1, color: colors.textSecondary, fontSize: 12, lineHeight: 18 },
});
