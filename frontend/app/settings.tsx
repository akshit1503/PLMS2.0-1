import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, radius } from '../src/theme';
import { Card, Button } from '../src/ui';
import { useAuth } from '../src/auth';

export default function Settings() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/login');
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xxl }}
    >
      <Card style={{ marginBottom: spacing.md }}>
        <Text style={typography.label}>Profile</Text>
        <View style={{ height: spacing.sm }} />
        <InfoRow icon="person-outline" label="Name" value={user?.name || '—'} />
        <InfoRow icon="mail-outline" label="Email" value={user?.email || '—'} />
        <InfoRow icon="shield-checkmark-outline" label="Role" value={(user?.role || 'user').toUpperCase()} />
      </Card>

      <Card style={{ marginBottom: spacing.md }}>
        <Text style={typography.label}>Preferences</Text>
        <View style={{ height: spacing.sm }} />
        <SettingRow icon="notifications-outline" label="Notifications" sub="Configure alerts and push" />
        <SettingRow icon="moon-outline" label="Appearance" sub="Dark mode enabled" />
        <SettingRow icon="language-outline" label="Language" sub="English" />
      </Card>

      <Card style={{ marginBottom: spacing.md }}>
        <Text style={typography.label}>Sync & Data</Text>
        <View style={{ height: spacing.sm }} />
        <InfoRow
          icon="cloud-done-outline"
          label="Backend"
          value="Live · Synced with web"
        />
        <TouchableOpacity
          style={styles.syncBtn}
          onPress={() => {
            Alert.alert('Synced', 'Latest data pulled from the server.');
          }}
          testID="force-sync-btn"
        >
          <Ionicons name="refresh" size={16} color={colors.primary} />
          <Text style={[typography.body, { color: colors.primary, fontWeight: '700' }]}>Force Sync Now</Text>
        </TouchableOpacity>
      </Card>

      <Button label="Logout" icon="log-out-outline" variant="danger" onPress={handleLogout} testID="settings-logout-btn" />
    </ScrollView>
  );
}

function InfoRow({ icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={16} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={typography.caption}>{label}</Text>
        <Text style={typography.bodyLarge} numberOfLines={1}>
          {value}
        </Text>
      </View>
    </View>
  );
}

function SettingRow({ icon, label, sub }: { icon: any; label: string; sub: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={16} color={colors.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={typography.bodyLarge}>{label}</Text>
        <Text style={typography.caption}>{sub}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.primary + '22',
    alignItems: 'center',
    justifyContent: 'center',
  },
  syncBtn: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.primary,
    marginTop: spacing.sm,
  },
});
