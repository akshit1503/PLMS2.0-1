import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  Alert,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { colors, spacing, typography, radius } from '../src/theme';
import { Badge, Card, Empty } from '../src/ui';
import { api } from '../src/api';

const FILTERS = ['all', 'inside', 'exited'];

export default function Vehicles() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [filter, setFilter] = useState<string>('inside');
  const [q, setQ] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const list = await api.getVehicles(filter === 'all' ? undefined : filter);
      setVehicles(list);
    } catch (e) {
      console.log('vehicles load', e);
    }
  }, [filter]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const filtered = vehicles.filter((v) => {
    const q2 = q.trim().toLowerCase();
    if (!q2) return true;
    return (
      (v.license_plate || '').toLowerCase().includes(q2) ||
      (v.owner_name || '').toLowerCase().includes(q2) ||
      (v.department || '').toLowerCase().includes(q2)
    );
  });

  const onExit = (v: any) => {
    if (v.status === 'exited') return;
    Alert.alert('Register Exit', `Mark ${v.license_plate} as exited?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Confirm',
        onPress: async () => {
          try {
            await api.exitVehicle(v.id);
            load();
          } catch (e: any) {
            Alert.alert('Error', e?.message || 'Failed');
          }
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.searchWrap}>
        <View style={styles.searchInputWrap}>
          <Ionicons name="search" size={16} color={colors.textSecondary} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search plate, owner, department..."
            placeholderTextColor={colors.textMuted}
            style={styles.searchInput}
          />
        </View>
        <View style={styles.filterBar}>
          {FILTERS.map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => setFilter(f)}
              style={[styles.filterChip, filter === f && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
                {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: spacing.md, paddingBottom: 80 }}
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
            <Empty icon="car-outline" title="No vehicles" subtitle="Try a different filter or register a new entry." />
          </Card>
        }
        renderItem={({ item }) => (
          <Card style={{ marginBottom: spacing.md }} testID="vehicle-card">
            <View style={styles.row}>
              <View style={styles.iconWrap}>
                <Ionicons name="car-sport" size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={typography.h3}>{item.license_plate}</Text>
                <Text style={typography.caption}>
                  {item.owner_name} · {item.department}
                </Text>
              </View>
              <Badge
                label={item.status}
                tone={item.status === 'inside' ? 'info' : 'success'}
              />
            </View>

            <View style={styles.metaRow}>
              <Meta icon="time-outline" text={fmt(item.entry_time)} />
              <Meta icon="pin-outline" text={item.parking_spot || '—'} />
            </View>
            {item.token_number ? (
              <View style={styles.metaRow}>
                <Meta icon="pricetag-outline" text={`Token #${item.token_number}`} />
                <Meta icon="location-outline" text={item.entry_gate || '—'} />
              </View>
            ) : null}

            {item.status === 'inside' ? (
              <TouchableOpacity
                onPress={() => onExit(item)}
                style={styles.exitBtn}
                testID="vehicle-exit-btn"
              >
                <Ionicons name="log-out-outline" size={14} color={colors.warning} />
                <Text style={[typography.body, { color: colors.warning, fontWeight: '700' }]}>
                  Register Exit
                </Text>
              </TouchableOpacity>
            ) : null}
          </Card>
        )}
      />
    </View>
  );
}

function Meta({ icon, text }: { icon: any; text: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
      <Ionicons name={icon} size={13} color={colors.textSecondary} />
      <Text style={[typography.caption, { marginLeft: 4 }]} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

function fmt(iso?: string) {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return d.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

const styles = StyleSheet.create({
  searchWrap: {
    padding: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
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
  filterBar: { flexDirection: 'row', gap: 8 },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.textSecondary, fontSize: 12, fontWeight: '700' },
  filterTextActive: { color: '#fff' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.primary + '22',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: { flexDirection: 'row', gap: 16, marginTop: 8 },
  exitBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.warning,
  },
});
