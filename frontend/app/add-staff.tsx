import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, radius } from '../src/theme';
import { Button } from '../src/ui';
import { api } from '../src/api';

const SHIFTS = ['morning', 'evening', 'night'];

export default function AddStaff() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [empId, setEmpId] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [shift, setShift] = useState('morning');
  const [dept, setDept] = useState('Main Gate');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!name.trim() || !empId.trim() || !phone.trim() || !email.trim()) {
      Alert.alert('Missing fields', 'Name, employee ID, phone, and email are required.');
      return;
    }
    setLoading(true);
    try {
      await api.createStaff({
        name: name.trim(),
        employee_id: empId.trim(),
        phone: phone.trim(),
        email: email.trim(),
        shift,
        department_assigned: dept.trim(),
      });
      Alert.alert('Success', 'Faculty member added.', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to add');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: colors.background }}
    >
      <ScrollView
        contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xxl }}
        keyboardShouldPersistTaps="handled"
      >
        <Field label="Full Name *">
          <TextInput value={name} onChangeText={setName} style={styles.input} placeholderTextColor={colors.textMuted} />
        </Field>
        <Field label="Employee ID *">
          <TextInput value={empId} onChangeText={setEmpId} style={styles.input} autoCapitalize="characters" placeholderTextColor={colors.textMuted} />
        </Field>
        <Field label="Phone *">
          <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" style={styles.input} placeholderTextColor={colors.textMuted} />
        </Field>
        <Field label="Email *">
          <TextInput
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
            placeholderTextColor={colors.textMuted}
          />
        </Field>
        <Field label="Shift">
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {SHIFTS.map((s) => {
              const active = s === shift;
              return (
                <TouchableOpacity key={s} onPress={() => setShift(s)} style={[styles.chip, active && styles.chipActive]}>
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{s}</Text>
                  {active ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </Field>
        <Field label="Assigned Area">
          <TextInput value={dept} onChangeText={setDept} style={styles.input} placeholderTextColor={colors.textMuted} />
        </Field>

        <View style={{ height: spacing.md }} />
        <Button label="Add Faculty" icon="person-add" onPress={submit} loading={loading} testID="add-staff-submit-btn" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={[typography.label, { marginBottom: 6 }]}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    color: colors.textPrimary,
    padding: 14,
    fontSize: 15,
    minHeight: 48,
  },
  chip: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textSecondary, fontSize: 12, fontWeight: '700', textTransform: 'capitalize' },
  chipTextActive: { color: '#fff' },
});
