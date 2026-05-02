import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, spacing, typography, radius } from '../../src/theme';
import { Card } from '../../src/ui';
import { useAuth } from '../../src/auth';

export default function More() {
  const router = useRouter();
  const { user, signOut } = useAuth();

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
        <View style={styles.profileRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {(user?.name || 'A')
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={typography.h3} numberOfLines={1}>
              {user?.name || 'Guest'}
            </Text>
            <Text style={typography.caption}>{user?.email}</Text>
            <Text style={[typography.caption, { marginTop: 2, color: colors.primary, fontWeight: '700' }]}>
              {user?.role?.toUpperCase() || 'USER'}
            </Text>
          </View>
        </View>
      </Card>

      <MenuItem
        icon="add-circle-outline"
        label="Register Vehicle Entry"
        onPress={() => router.push('/add-vehicle')}
        testID="menu-add-vehicle"
      />
      <MenuItem
        icon="list-outline"
        label="All Vehicles"
        onPress={() => router.push('/vehicles')}
        testID="menu-vehicles"
      />
      <MenuItem
        icon="bar-chart-outline"
        label="Analytics & Reports"
        onPress={() => router.push('/reports')}
        testID="menu-reports"
      />
      <MenuItem
        icon="settings-outline"
        label="Settings"
        onPress={() => router.push('/settings')}
        testID="menu-settings"
      />

      <View style={{ height: spacing.md }} />
      <MenuItem
        icon="log-out-outline"
        label="Logout"
        color={colors.error}
        onPress={handleLogout}
        testID="logout-btn"
      />

      <Text style={[typography.caption, { textAlign: 'center', marginTop: spacing.xl }]}>
        PLMS Mobile · v1.0.0
      </Text>
    </ScrollView>
  );
}

function MenuItem({
  icon,
  label,
  onPress,
  color = colors.textPrimary,
  testID,
}: {
  icon: any;
  label: string;
  onPress: () => void;
  color?: string;
  testID?: string;
}) {
  return (
    <TouchableOpacity testID={testID} onPress={onPress} activeOpacity={0.8} style={styles.menuItem}>
      <View style={[styles.menuIcon, { backgroundColor: color + '22' }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={[typography.bodyLarge, { flex: 1, color }]}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary + '22',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.primary, fontWeight: '800', fontSize: 18 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 14,
    marginBottom: 10,
    minHeight: 56,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
