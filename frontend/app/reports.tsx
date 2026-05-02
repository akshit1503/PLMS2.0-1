import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { colors, spacing, typography } from '../src/theme';
import { Card, Empty, StatCard, ProgressBar, SectionHeader } from '../src/ui';
import { api } from '../src/api';

export default function Reports() {
  const [daily, setDaily] = useState<any>(null);
  const [dept, setDept] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [d, dr] = await Promise.all([api.getDailyReport(), api.getDepartmentReport()]);
      setDaily(d);
      setDept(dr.departments || []);
    } catch (e) {
      console.log('reports load', e);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const maxTotal = Math.max(1, ...dept.map((d) => d.total_vehicles || 0));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xxl }}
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
    >
      <SectionHeader title="Today's Flow" />
      <View style={{ flexDirection: 'row' }}>
        <StatCard
          label="Entered"
          value={daily?.vehicles_entered ?? 0}
          icon="enter-outline"
          color={colors.primary}
          testID="report-entered"
        />
        <View style={{ width: spacing.md }} />
        <StatCard
          label="Exited"
          value={daily?.vehicles_exited ?? 0}
          icon="exit-outline"
          color={colors.warning}
          testID="report-exited"
        />
      </View>
      <View style={{ height: spacing.md }} />
      <View style={{ flexDirection: 'row' }}>
        <StatCard
          label="Currently Inside"
          value={daily?.currently_inside ?? 0}
          icon="car-sport-outline"
          color={colors.success}
          testID="report-inside"
        />
        <View style={{ width: spacing.md }} />
        <View style={{ flex: 1 }} />
      </View>

      <View style={{ height: spacing.lg }} />
      <SectionHeader title="Department-wise Usage" />
      <Card>
        {dept.length === 0 ? (
          <Empty icon="business-outline" title="No department data available" />
        ) : (
          dept.map((d, i) => {
            const pct = Math.round(((d.total_vehicles || 0) / maxTotal) * 100);
            return (
              <View key={d._id || i} style={{ marginBottom: i === dept.length - 1 ? 0 : spacing.md }}>
                <View style={styles.deptRow}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="business-outline" size={14} color={colors.primary} />
                    <Text style={[typography.bodyLarge, { fontWeight: '700' }]}>{d._id}</Text>
                  </View>
                  <Text style={typography.body}>
                    {d.total_vehicles} total · {d.currently_inside} inside
                  </Text>
                </View>
                <ProgressBar value={pct} />
              </View>
            );
          })
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  deptRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6, alignItems: 'center' },
});
