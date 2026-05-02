import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { colors, spacing, typography, radius } from '../../src/theme';
import { Card, Empty, Badge } from '../../src/ui';
import { api } from '../../src/api';

function getWeekDates(base: Date) {
  const d = new Date(base);
  const day = d.getDay();
  const diffToMon = (day + 6) % 7;
  const monday = new Date(d);
  monday.setDate(d.getDate() - diffToMon);
  return Array.from({ length: 7 }).map((_, i) => {
    const x = new Date(monday);
    x.setDate(monday.getDate() + i);
    return x;
  });
}

function fmtDate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function Schedule() {
  const [today] = useState(() => new Date());
  const [selected, setSelected] = useState(() => new Date());
  const [weekOffset, setWeekOffset] = useState(0);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const weekBase = useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() + weekOffset * 7);
    return d;
  }, [today, weekOffset]);

  const week = useMemo(() => getWeekDates(weekBase), [weekBase]);

  const load = useCallback(async () => {
    try {
      const list = await api.getSchedules(fmtDate(selected));
      setSchedules(list);
    } catch (e) {
      console.log('schedule load', e);
    }
  }, [selected]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const shiftGroups = useMemo(() => {
    const groups: Record<string, any[]> = { morning: [], evening: [], night: [] };
    schedules.forEach((s) => {
      if (groups[s.shift]) groups[s.shift].push(s);
    });
    return groups;
  }, [schedules]);

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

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
      <Card>
        <View style={styles.weekHeader}>
          <TouchableOpacity
            testID="week-prev-btn"
            onPress={() => setWeekOffset((w) => w - 1)}
            style={styles.weekNavBtn}
          >
            <Ionicons name="chevron-back" size={18} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={[typography.h3, { flex: 1, textAlign: 'center' }]}>
            {week[0].toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} -{' '}
            {week[6].toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
          </Text>
          <TouchableOpacity
            testID="week-next-btn"
            onPress={() => setWeekOffset((w) => w + 1)}
            style={styles.weekNavBtn}
          >
            <Ionicons name="chevron-forward" size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <View style={styles.weekStrip}>
          {week.map((d) => {
            const isSel = isSameDay(d, selected);
            const isToday = isSameDay(d, today);
            return (
              <TouchableOpacity
                key={d.toISOString()}
                testID={`day-${fmtDate(d)}`}
                onPress={() => setSelected(d)}
                style={[styles.dayCell, isSel && styles.dayCellActive]}
              >
                <Text style={[styles.dayName, isSel && styles.dayTextActive]}>
                  {d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 3)}
                </Text>
                <Text style={[styles.dayNum, isSel && styles.dayTextActive]}>{d.getDate()}</Text>
                {isToday && !isSel ? <View style={styles.todayDot} /> : null}
              </TouchableOpacity>
            );
          })}
        </View>
      </Card>

      <View style={{ height: spacing.md }} />
      <Text style={typography.label}>Shifts for {selected.toDateString()}</Text>
      <View style={{ height: spacing.sm }} />

      <ShiftCard
        title="Morning Shift"
        time="06:00 AM - 02:00 PM"
        icon="sunny-outline"
        color={colors.warning}
        list={shiftGroups.morning}
      />
      <ShiftCard
        title="Evening Shift"
        time="02:00 PM - 10:00 PM"
        icon="partly-sunny-outline"
        color={colors.primary}
        list={shiftGroups.evening}
      />
      <ShiftCard
        title="Night Shift"
        time="10:00 PM - 06:00 AM"
        icon="moon-outline"
        color={colors.zoneB}
        list={shiftGroups.night}
      />
    </ScrollView>
  );
}

function ShiftCard({
  title,
  time,
  icon,
  color,
  list,
}: {
  title: string;
  time: string;
  icon: any;
  color: string;
  list: any[];
}) {
  return (
    <Card style={{ marginBottom: spacing.md }} testID={`shift-${title.toLowerCase().split(' ')[0]}`}>
      <View style={styles.shiftHead}>
        <View style={[styles.shiftIcon, { backgroundColor: color + '22' }]}>
          <Ionicons name={icon} size={16} color={color} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={typography.h3}>{title}</Text>
          <Text style={typography.caption}>{time}</Text>
        </View>
        <Badge label={`${list.length}`} tone="info" />
      </View>
      {list.length === 0 ? (
        <Empty icon="person-outline" title="No one assigned" />
      ) : (
        list.map((s, i) => (
          <View
            key={s.id}
            style={[
              styles.staffRow,
              i < list.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border },
            ]}
          >
            <View style={[styles.avatar, { backgroundColor: color + '22' }]}>
              <Text style={[styles.avatarText, { color }]}>
                {s.staff_name
                  ?.split(' ')
                  .map((p: string) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={typography.bodyLarge}>{s.staff_name}</Text>
              <Text style={typography.caption}>{s.department}</Text>
            </View>
            <Badge label={s.status} tone={s.status === 'scheduled' ? 'info' : 'success'} />
          </View>
        ))
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  weekHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md },
  weekNavBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekStrip: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    marginHorizontal: 2,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
  },
  dayCellActive: { backgroundColor: colors.primary },
  dayName: { fontSize: 10, color: colors.textSecondary, fontWeight: '700', textTransform: 'uppercase' },
  dayNum: { fontSize: 16, color: colors.textPrimary, fontWeight: '800', marginTop: 2 },
  dayTextActive: { color: '#fff' },
  todayDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.primary, marginTop: 3 },
  shiftHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: spacing.sm },
  shiftIcon: { width: 36, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  staffRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  avatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontWeight: '800', fontSize: 13 },
});
