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

const DEPTS = ['CSE', 'ECE', 'ME', 'Civil', 'EE', 'Faculty', 'Admin', 'Visitor'];
const TYPES = ['car', 'bike', 'scooter', 'suv'];
const GATES = ['Main Gate', 'Side Gate A', 'Side Gate B'];

export default function AddVehicle() {
  const router = useRouter();
  const [plate, setPlate] = useState('');
  const [owner, setOwner] = useState('');
  const [phone, setPhone] = useState('');
  const [vtype, setVType] = useState('car');
  const [dept, setDept] = useState('CSE');
  const [gate, setGate] = useState('Main Gate');
  const [spot, setSpot] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!plate.trim() || !owner.trim()) {
      Alert.alert('Missing fields', 'License plate and owner name are required.');
      return;
    }
    setLoading(true);
    try {
      await api.createVehicle({
        license_plate: plate.trim().toUpperCase(),
        vehicle_type: vtype,
        department: dept,
        owner_name: owner.trim(),
        parking_spot: spot.trim() || undefined,
        token_number: Math.floor(Math.random() * 9000) + 1000,
        phone: phone.trim() || undefined,
        entry_gate: gate,
      });
      Alert.alert('Success', 'Vehicle entry registered.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to register vehicle');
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
        <Field label="License Plate *">
          <TextInput
            testID="add-vehicle-plate-input"
            value={plate}
            onChangeText={setPlate}
            autoCapitalize="characters"
            placeholder="DL-01-AB-1234"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
        </Field>
        <Field label="Owner Name *">
          <TextInput
            testID="add-vehicle-owner-input"
            value={owner}
            onChangeText={setOwner}
            placeholder="Full name"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
        </Field>
        <Field label="Phone">
          <TextInput
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder="+91-XXXXXXXXXX"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
        </Field>
        <Field label="Vehicle Type">
          <Chips options={TYPES} value={vtype} onChange={setVType} />
        </Field>
        <Field label="Department">
          <Chips options={DEPTS} value={dept} onChange={setDept} />
        </Field>
        <Field label="Entry Gate">
          <Chips options={GATES} value={gate} onChange={setGate} />
        </Field>
        <Field label="Parking Spot (optional)">
          <TextInput
            value={spot}
            onChangeText={setSpot}
            autoCapitalize="characters"
            placeholder="A-CSE-1"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
        </Field>

        <View style={{ height: spacing.md }} />
        <Button
          label="Register Entry"
          icon="checkmark-circle-outline"
          onPress={submit}
          loading={loading}
          testID="add-vehicle-submit-btn"
        />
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

function Chips({
  options,
  value,
  onChange,
}: {
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {options.map((o) => {
        const active = o === value;
        return (
          <TouchableOpacity
            key={o}
            onPress={() => onChange(o)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>{o}</Text>
            {active ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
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
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  chipTextActive: { color: '#fff' },
});
