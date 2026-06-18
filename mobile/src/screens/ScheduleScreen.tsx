import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import { Colors } from '../constants/colors';
import { useUser } from '../navigation/AppNavigator';
import { generateSchedule, getChronotypeLabel, getPeakHours, getOceanProfile } from '../lib/schedule';
import { getFocusInsights } from '../lib/sessionStore';
import { t } from '../lib/i18n';

const { width } = Dimensions.get('window');
const CHART_W   = width - 40;
const CHART_H   = 100;

const DOMAIN_COLORS: Record<string, string> = {
  O: Colors.blue,
  C: Colors.green,
  E: Colors.orange,
  A: Colors.purple,
  N: Colors.red,
};

export default function ScheduleScreen() {
  const { user } = useUser();
  const [insights, setInsights] = useState<{ hour: number; avgFocus: number }[]>([]);

  useEffect(() => {
    getFocusInsights().then(setInsights);
  }, []);

  if (!user) return null;

  const schedule     = generateSchedule(user);
  const oceanProfile = getOceanProfile(user);
  const chronotype   = getChronotypeLabel(user);
  const peakHours    = getPeakHours(user);

  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const blocksByDay = DAYS.reduce<Record<string, typeof schedule>>((acc, d) => {
    acc[d] = schedule.filter((b) => b.day === d);
    return acc;
  }, {});

  // Focus chart
  const maxFocus  = Math.max(...insights.map((i) => i.avgFocus), 1);
  const barWidth  = insights.length > 0 ? (CHART_W / insights.length) - 2 : 12;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('yourProfile')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Chronotype card */}
        <View style={styles.card}>
          <View style={styles.cardRow}>
            <Text style={styles.cardLabel}>{t('chronotype')}</Text>
            <Text style={styles.cardValue}>{chronotype}</Text>
          </View>
          <View style={[styles.divider, { marginVertical: 10 }]} />
          <View style={styles.cardRow}>
            <Text style={styles.cardLabel}>{t('peakHours')}</Text>
            <Text style={[styles.cardValue, { color: Colors.green }]}>{peakHours}</Text>
          </View>
        </View>

        {/* OCEAN profile bars */}
        {oceanProfile.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>OCEAN Profile</Text>
            {oceanProfile.map(({ domain, label, score }) => (
              <View key={domain} style={styles.barRow}>
                <Text style={styles.barLabel}>{label}</Text>
                <View style={styles.barTrack}>
                  <View
                    style={[styles.barFill, { width: `${score}%`, backgroundColor: DOMAIN_COLORS[domain] ?? Colors.blue }]}
                  />
                </View>
                <Text style={styles.barScore}>{score}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Focus history chart */}
        {insights.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Focus by Hour</Text>
            <Svg width={CHART_W} height={CHART_H}>
              {insights.map((item, i) => {
                const barH  = (item.avgFocus / maxFocus) * (CHART_H - 24);
                const x     = i * (barWidth + 2);
                const color = item.avgFocus >= 70 ? Colors.green
                  : item.avgFocus >= 40            ? Colors.orange
                  : Colors.red;
                return (
                  <React.Fragment key={item.hour}>
                    <Rect
                      x={x} y={CHART_H - barH - 20}
                      width={barWidth} height={barH}
                      rx={3} fill={color} opacity={0.8}
                    />
                    {i % 4 === 0 && (
                      <SvgText x={x + barWidth / 2} y={CHART_H - 4} textAnchor="middle"
                        fontSize={9} fill={Colors.muted}>
                        {item.hour}h
                      </SvgText>
                    )}
                  </React.Fragment>
                );
              })}
            </Svg>
          </View>
        )}

        {/* Weekly plan */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('suggestedPlan')}</Text>
          {user.subjects?.length === 0 && (
            <Text style={styles.hint}>{t('addSubjectsHint')}</Text>
          )}
          {!user.mctq && user.subjects?.length > 0 && (
            <Text style={styles.hint}>{t('takeMctqHint')}</Text>
          )}
          {DAYS.map((day) => {
            const blocks = blocksByDay[day];
            if (!blocks?.length) return null;
            return (
              <View key={day} style={styles.dayGroup}>
                <Text style={styles.dayLabel}>{day}</Text>
                <View style={styles.dayBlocks}>
                  {blocks.map((b, i) => (
                    <View key={i} style={[styles.block, { borderLeftColor: b.color }]}>
                      <Text style={styles.blockTime}>{b.start}–{b.end}</Text>
                      <Text style={styles.blockSubj}>{b.subject}</Text>
                      <View style={[styles.typePill, { backgroundColor: `${b.color}20` }]}>
                        <Text style={[styles.typeText, { color: b.color }]}>{b.type}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: Colors.bg },
  header:     { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  title:      { fontSize: 20, fontWeight: '700', color: Colors.white },
  scroll:     { paddingHorizontal: 20, paddingBottom: 32, gap: 20 },
  card:       { backgroundColor: Colors.surface, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: Colors.border },
  cardRow:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardLabel:  { fontSize: 13, color: Colors.muted },
  cardValue:  { fontSize: 15, fontWeight: '600', color: Colors.white },
  divider:    { height: 1, backgroundColor: Colors.border },
  section:    { gap: 12 },
  sectionTitle:{ fontSize: 15, fontWeight: '600', color: Colors.white },
  barRow:     { flexDirection: 'row', alignItems: 'center', gap: 10 },
  barLabel:   { width: 110, fontSize: 12, color: Colors.muted },
  barTrack:   { flex: 1, height: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 3, overflow: 'hidden' },
  barFill:    { height: '100%', borderRadius: 3 },
  barScore:   { width: 30, fontSize: 12, color: Colors.muted, textAlign: 'right' },
  hint:       { fontSize: 13, color: Colors.muted },
  dayGroup:   { gap: 6 },
  dayLabel:   { fontSize: 12, fontWeight: '700', color: Colors.muted, letterSpacing: 1, textTransform: 'uppercase' },
  dayBlocks:  { gap: 6 },
  block:      {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 12,
    borderLeftWidth: 3, borderWidth: 1, borderColor: Colors.border,
  },
  blockTime:  { fontSize: 11, color: Colors.muted },
  blockSubj:  { fontSize: 14, fontWeight: '600', color: Colors.white, marginTop: 2 },
  typePill:   { alignSelf: 'flex-start', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2, marginTop: 6 },
  typeText:   { fontSize: 11, fontWeight: '600' },
});
