import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Linking,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { colors, spacing, typography, radius } from '../../src/theme';
import { Card, Empty, Badge } from '../../src/ui';
import { api } from '../../src/api';

export default function Team() {
  const router = useRouter();
  const [staff, setStaff] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const list = await api.getStaff();
      setStaff(list);
    } catch (e) {
      console.log('staff load', e);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const filtered = staff.filter((s) => {
    const q2 = q.trim().toLowerCase();
    if (!q2) return true;
    return (
      (s.name || '').toLowerCase().includes(q2) ||
      (s.employee_id || '').toLowerCase().includes(q2) ||
      (s.department_assigned || '').toLowerCase().includes(q2)
    );
  });

  const call = (phone?: string) => {
    if (!phone) return;
    Linking.openURL(`tel:${phone}`).catch(() => Alert.alert('Cannot open dialer'));
  };
  const mail = (email?: string) => {
    if (!email) return;
    Linking.openURL(`mailto:${email}`).catch(() => Alert.alert('Cannot open email'));
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.searchWrap}>
        <View style={styles.searchInputWrap}>
          <Ionicons name="search" size={16} color={colors.textSecondary} />
          <TextInput
            testID="team-search-input"
            value={q}
            onChangeText={setQ}
            placeholder="Search faculty by name, ID or area..."
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
          />
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: 100 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await load();
              setRefreshing(false);
            }}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <Card>
            <Empty
              icon="people-outline"
              title="No faculty members"
              subtitle="Add your first security staff member."
            />
          </Card>
        }
        renderItem={({ item }) => {
          const initials = (item.name || '')
            .split(' ')
            .map((p: string) => p[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
          const statusTone =
            item.status === 'on-duty' ? 'success' : item.status === 'off-duty' ? 'danger' : 'info';
          return (
            <Card style={{ marginBottom: spacing.md }} testID="team-member-card">
              <View style={styles.row}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initials}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={typography.h3} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={typography.caption}>
                    {item.employee_id} · {item.shift} shift
                  </Text>
                  <Text style={typography.caption}>{item.department_assigned}</Text>
                </View>
                <Badge label={item.status} tone={statusTone as any} />
              </View>
              <View style={styles.actions}>
                <TouchableOpacity
                  testID="team-call-btn"
                  style={styles.actionBtn}
                  onPress={() => call(item.phone)}
                >
                  <Ionicons name="call-outline" size={16} color={colors.primary} />
                  <Text style={styles.actionText}>Call</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  testID="team-mail-btn"
                  style={styles.actionBtn}
                  onPress={() => mail(item.email)}
                >
                  <Ionicons name="mail-outline" size={16} color={colors.primary} />
                  <Text style={styles.actionText}>Email</Text>
                </TouchableOpacity>
              </View>
            </Card>
          );
        }}
      />

      <TouchableOpacity
        testID="team-fab"
        onPress={() => router.push('/add-staff')}
        style={styles.fab}
      >
        <Ionicons name="person-add" size={22} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  searchWrap: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    minHeight: 44,
    gap: 8,
  },
  searchInput: { flex: 1, color: colors.textPrimary, fontSize: 14, paddingVertical: 8 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary + '22',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: colors.primary, fontWeight: '800', fontSize: 14 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 12 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    paddingVertical: 10,
  },
  actionText: { color: colors.textPrimary, fontWeight: '700', fontSize: 13 },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
});
