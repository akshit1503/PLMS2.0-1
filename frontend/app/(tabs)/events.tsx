import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { colors, spacing, typography, radius } from '../../src/theme';
import { Card, Badge, Empty } from '../../src/ui';
import { api } from '../../src/api';

const FILTERS = ['all', 'scheduled', 'in-progress', 'completed'];

export default function Events() {
  const router = useRouter();
  const [events, setEvents] = useState<any[]>([]);
  const [filter, setFilter] = useState<string>('all');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const list = await api.getEvents();
      setEvents(list);
    } catch (e) {
      console.log('events load', e);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const filtered = filter === 'all' ? events : events.filter((e) => e.status === filter);

  const onDelete = (id: string) => {
    Alert.alert('Delete event?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.deleteEvent(id);
            load();
          } catch (e: any) {
            Alert.alert('Error', e?.message || 'Failed to delete');
          }
        },
      },
    ]);
  };

  const onToggleStatus = async (item: any) => {
    const next =
      item.status === 'scheduled'
        ? 'in-progress'
        : item.status === 'in-progress'
        ? 'completed'
        : 'scheduled';
    try {
      await api.updateEventStatus(item.id, next);
      load();
    } catch (e: any) {
      Alert.alert('Error', e?.message || 'Failed to update');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.filterBar}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            testID={`event-filter-${f}`}
            onPress={() => setFilter(f)}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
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
              icon="calendar-outline"
              title="No events found"
              subtitle="Schedule your first VIP / examiner visit."
            />
          </Card>
        }
        renderItem={({ item }) => {
          const tone =
            item.status === 'completed'
              ? 'success'
              : item.status === 'in-progress'
              ? 'warning'
              : 'info';
          return (
            <Card style={{ marginBottom: spacing.md }} testID="event-card">
              <View style={styles.cardHead}>
                <View style={{ flex: 1 }}>
                  <Text style={typography.h3} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={typography.body}>{item.visitor_name}</Text>
                </View>
                <Badge label={item.status} tone={tone as any} />
              </View>

              <View style={styles.metaRow}>
                <Meta icon="person-outline" text={item.visitor_type} />
                <Meta icon="business-outline" text={item.department} />
              </View>
              <View style={styles.metaRow}>
                <Meta icon="calendar-outline" text={item.event_date} />
                <Meta icon="time-outline" text={item.event_time} />
              </View>
              {item.vehicle_number ? (
                <View style={styles.metaRow}>
                  <Meta icon="car-outline" text={item.vehicle_number} />
                  {item.assigned_security ? (
                    <Meta icon="shield-outline" text={item.assigned_security} />
                  ) : null}
                </View>
              ) : null}

              <View style={styles.actionsRow}>
                <TouchableOpacity
                  testID="event-toggle-status-btn"
                  onPress={() => onToggleStatus(item)}
                  style={[styles.actionBtn, { borderColor: colors.primary }]}
                >
                  <Ionicons name="swap-horizontal" size={14} color={colors.primary} />
                  <Text style={[styles.actionText, { color: colors.primary }]}>Change Status</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  testID="event-delete-btn"
                  onPress={() => onDelete(item.id)}
                  style={[styles.actionBtn, { borderColor: colors.error }]}
                >
                  <Ionicons name="trash-outline" size={14} color={colors.error} />
                  <Text style={[styles.actionText, { color: colors.error }]}>Delete</Text>
                </TouchableOpacity>
              </View>
            </Card>
          );
        }}
      />

      <TouchableOpacity
        testID="events-fab"
        onPress={() => router.push('/add-event')}
        style={styles.fab}
      >
        <Ionicons name="add" size={26} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

function Meta({ icon, text }: { icon: any; text: string }) {
  return (
    <View style={styles.meta}>
      <Ionicons name={icon} size={13} color={colors.textSecondary} />
      <Text style={[typography.caption, { marginLeft: 4 }]} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  filterBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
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
  cardHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  metaRow: { flexDirection: 'row', gap: 16, marginTop: 8 },
  meta: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  actionText: { fontSize: 12, fontWeight: '700' },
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
