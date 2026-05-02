import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { colors, spacing, typography, radius, zoneColor } from '../../src/theme';
import { Card, StatCard, ProgressBar, Badge, Empty, SectionHeader } from '../../src/ui';
import { api } from '../../src/api';
import { useAuth } from '../../src/auth';

type ZoneAgg = { zone: string; total: number; occupied: number };

export default function Overview() {
  const router = useRouter();
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<any>(null);
  const [parking, setParking] = useState<any>(null);
  const [zones, setZones] = useState<ZoneAgg[]>([]);
  const [recent, setRecent] = useState<any[]>([]);

  const load = useCallback(async () => {
    try {
      const [vs, ps, spots, vehicles] = await Promise.all([
        api.getVehicleStats(),
        api.getParkingStats(),
        api.getParkingSpots(),
        api.getVehicles('inside'),
      ]);
      setStats(vs);
      setParking(ps);

      const zoneAgg: Record<string, ZoneAgg> = {};
      for (const s of spots) {
        const z = s.zone || 'A';
        if (!zoneAgg[z]) zoneAgg[z] = { zone: z, total: 0, occupied: 0 };
        zoneAgg[z].total += 1;
        if (s.status === 'occupied') zoneAgg[z].occupied += 1;
      }
      setZones(Object.values(zoneAgg).sort((a, b) => a.zone.localeCompare(b.zone)));

      const sorted = [...vehicles]
        .sort((a, b) => new Date(b.entry_time).getTime() - new Date(a.entry_time).getTime())
        .slice(0, 5);
      setRecent(sorted);
    } catch (e) {
      console.log('overview load err', e);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const speedWarnings = recent.filter((v) => (v.speed || 0) > 20).length;

  return (
    <ScrollView
      testID="overview-screen"
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xxl }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={typography.label}>Welcome back</Text>
          <Text style={typography.h2} numberOfLines={1}>
            {user?.name || 'Security'}
          </Text>
          <Text style={typography.body}>Live parking lot status</Text>
        </View>
        <TouchableOpacity
          testID="overview-add-vehicle-btn"
          onPress={() => router.push('/add-vehicle')}
          style={styles.headerBtn}
        >
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.statsGrid} testID="dashboard-stats-grid">
        <StatCard
          label="Inside"
          value={stats?.vehicles_inside ?? 0}
          hint={`${stats?.vehicles_exited_today ?? 0} exited today`}
          icon="car-sport-outline"
          color={colors.primary}
          testID="stat-inside"
        />
        <View style={{ width: spacing.md }} />
        <StatCard
          label="Occupancy"
          value={`${parking?.occupancy_rate ?? 0}%`}
          hint={`${parking?.occupied_spots ?? 0}/${parking?.total_spots ?? 0} occupied`}
          icon="pie-chart-outline"
          color={colors.success}
          testID="stat-occupancy"
        />
      </View>
      <View style={{ height: spacing.md }} />
      <View style={styles.statsGrid}>
        <StatCard
          label="Available"
          value={parking?.available_spots ?? 0}
          hint={`of ${parking?.total_spots ?? 0} total spots`}
          icon="checkmark-circle-outline"
          color={colors.warning}
          testID="stat-available"
        />
        <View style={{ width: spacing.md }} />
        <StatCard
          label="Speed Warnings"
          value={speedWarnings}
          hint="Exceeding 20 kmph"
          icon="speedometer-outline"
          color={colors.error}
          testID="stat-speed"
        />
      </View>

      <View style={{ height: spacing.lg }} />
      <SectionHeader title="Parking Zones" />
      <Card testID="zones-card">
        {zones.length === 0 ? (
          <Empty icon="map-outline" title="No zones configured" />
        ) : (
          zones.map((z, i) => {
            const pct = z.total > 0 ? Math.round((z.occupied / z.total) * 100) : 0;
            const label = pct < 40 ? 'Low' : pct < 70 ? 'Medium' : 'High';
            return (
              <View key={z.zone} style={{ marginBottom: i === zones.length - 1 ? 0 : spacing.md }}>
                <View style={styles.zoneRow}>
                  <Text style={styles.zoneName}>Zone {z.zone}</Text>
                  <Text style={styles.zonePct}>{pct}%</Text>
                </View>
                <ProgressBar value={pct} color={zoneColor(z.zone)} />
                <Text style={[typography.caption, { marginTop: 4 }]}>
                  {label} occupancy · {z.occupied}/{z.total} spots
                </Text>
              </View>
            );
          })
        )}
      </Card>

      <View style={{ height: spacing.md }} />
      <SectionHeader
        title="Recent Entries"
        right={
          <TouchableOpacity onPress={() => router.push('/vehicles')}>
            <Text style={styles.viewAll}>View All</Text>
          </TouchableOpacity>
        }
      />
      <Card testID="recent-entries-card">
        {recent.length === 0 ? (
          <Empty icon="car-outline" title="No vehicles inside" subtitle="Register an entry to begin tracking." />
        ) : (
          recent.map((v, i) => (
            <View
              key={v.id}
              style={[
                styles.vehicleRow,
                i < recent.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
              ]}
            >
              <View style={styles.vehicleIcon}>
                <Ionicons name="car" size={16} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.plate}>{v.license_plate}</Text>
                <Text style={typography.caption}>
                  {v.owner_name} · {v.department}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Badge label="Inside" tone="info" />
                <Text style={[typography.caption, { marginTop: 4 }]}>
                  {formatTime(v.entry_time)}
                </Text>
              </View>
            </View>
          ))
        )}
      </Card>

      <View style={{ height: spacing.md }} />
      <SectionHeader title="Department-wise" />
      <Card>
        {(stats?.department_wise || []).length === 0 ? (
          <Empty icon="business-outline" title="No department data" />
        ) : (
          (stats?.department_wise || []).map((d: any, i: number) => (
            <View
              key={d._id}
              style={[
                styles.deptRow,
                i < stats.department_wise.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <Text style={typography.bodyLarge}>{d._id}</Text>
              <Badge label={`${d.count} inside`} tone="info" />
            </View>
          ))
        )}
      </Card>
    </ScrollView>
  );
}

function formatTime(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsGrid: { flexDirection: 'row' },
  zoneRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  zoneName: { color: colors.textPrimary, fontWeight: '700', fontSize: 14 },
  zonePct: { color: colors.textSecondary, fontWeight: '700', fontSize: 13 },
  viewAll: { color: colors.primary, fontSize: 13, fontWeight: '700' },
  vehicleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
  },
  vehicleIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.primary + '22',
    alignItems: 'center',
    justifyContent: 'center',
  },
  plate: { color: colors.textPrimary, fontSize: 14, fontWeight: '700' },
  deptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
});
