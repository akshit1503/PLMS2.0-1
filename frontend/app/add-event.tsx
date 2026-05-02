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

const TYPES = ['VIP', 'Examiner', 'Guest'];
const DEPTS = ['CSE', 'ECE', 'ME', 'Civil', 'EE', 'Administration', 'Faculty'];

export default function AddEvent() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [visitor, setVisitor] = useState('');
  const [vtype, setVType] = useState('VIP');
  const [dept, setDept] = useState('Administration');
  const [date, setDate] = useState(toYMD(new Date()));
  const [time, setTime] = useState('10:00 AM');
  const [vehicle, setVehicle] = useState('');
  const [contact, setContact] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!title.trim() || !visitor.trim() || !date.trim() || !time.trim()) {
      Alert.alert('Missing fields', 'Title, visitor name, date and time are required.');
      return;
    }
    setLoading(true);
    try {
      await api.createEvent({
        title: title.trim(),
        visitor_type: vtype,
        visitor_name: visitor.trim(),
        department: dept,
        event_date: date.trim(),
        event_time: time.trim(),
        vehicle_number: vehicle.trim() || undefined,
        contact_number: contact.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      Alert.alert('Success', 'Event scheduled.', [{ text: 'OK', onPress: () => router.back() }]);
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to schedule event');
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
        <Field label="Event Title *">
          <TextInput
            testID="event-title-input"
            value={title}
            onChangeText={setTitle}
            placeholder="Vice Chancellor Visit"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
        </Field>
        <Field label="Visitor Name *">
          <TextInput
            testID="event-visitor-input"
            value={visitor}
            onChangeText={setVisitor}
            placeholder="Dr. Rajesh Gupta"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
        </Field>
        <Field label="Visitor Type">
          <Chips options={TYPES} value={vtype} onChange={setVType} />
        </Field>
        <Field label="Department">
          <Chips options={DEPTS} value={dept} onChange={setDept} />
        </Field>
        <Field label="Event Date *">
          <TextInput
            testID="event-date-input"
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
        </Field>
        <Field label="Event Time *">
          <TextInput
            testID="event-time-input"
            value={time}
            onChangeText={setTime}
            placeholder="10:00 AM"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
        </Field>
        <Field label="Vehicle Number">
          <TextInput
            value={vehicle}
            onChangeText={setVehicle}
            autoCapitalize="characters"
            placeholder="DL-01-AB-1234"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
        </Field>
        <Field label="Contact Number">
          <TextInput
            value={contact}
            onChangeText={setContact}
            keyboardType="phone-pad"
            placeholder="+91-XXXXXXXXXX"
            placeholderTextColor={colors.textMuted}
            style={styles.input}
          />
        </Field>
        <Field label="Notes">
          <TextInput
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            placeholder="Any special instructions"
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { minHeight: 90, textAlignVertical: 'top' }]}
          />
        </Field>

        <View style={{ height: spacing.md }} />
        <Button
          label="Schedule Event"
          icon="calendar"
          onPress={submit}
          loading={loading}
          testID="event-submit-btn"
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function toYMD(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <Text style={[typography.label, { marginBottom: 6 }]}>{label}</Text>
      {children}
    </View>
  );
}

function Chips({ options, value, onChange }: { options: string[]; value: string; onChange: (v: string) => void }) {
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
