import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { TabParams, RootStackParams } from '../navigation/AppNavigator';
import { useUser } from '../navigation/AppNavigator';
import { Colors } from '../constants/colors';
import { t } from '../lib/i18n';

type Props = CompositeScreenProps<
  BottomTabScreenProps<TabParams, 'Tests'>,
  NativeStackScreenProps<RootStackParams>
>;

const TESTS = [
  {
    id: 'ocean'  as const,
    title: 'OCEAN (Big Five)',
    desc: 'Personality dimensions that shape how you learn',
    color: Colors.blue,
    time: '10–15 min',
    icon: 'brain' as const,
    screen: 'OceanTest' as const,
    done: (u: any) => !!u?.ocean,
  },
  {
    id: 'asrs'   as const,
    title: 'ASRS Screening',
    desc: 'Attention and focus tendencies',
    color: Colors.purple,
    time: '3–5 min',
    icon: 'pulse' as const,
    screen: 'AsrsTest' as const,
    done: (u: any) => !!u?.asrs,
  },
  {
    id: 'mctq'   as const,
    title: 'MCTQ Chronotype',
    desc: 'Your biological clock and peak hours',
    color: Colors.green,
    time: '5–8 min',
    icon: 'moon' as const,
    screen: 'MctqTest' as const,
    done: (u: any) => !!u?.mctq,
  },
];

export default function TestsScreen({ navigation }: Props) {
  const { user } = useUser();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="brain" size={22} color={Colors.blue} />
        <Text style={styles.title}>{t('personalityTests')}</Text>
      </View>
      <Text style={styles.hint}>{t('testsHint')}</Text>

      <ScrollView contentContainerStyle={styles.list}>
        {TESTS.map((test) => {
          const completed = test.done(user);
          return (
            <TouchableOpacity
              key={test.id}
              style={styles.card}
              activeOpacity={0.8}
              onPress={() => navigation.navigate(test.screen)}
            >
              <View style={[styles.iconBox, { backgroundColor: `${test.color}18`, borderColor: `${test.color}30` }]}>
                <Ionicons name={test.icon} size={22} color={test.color} />
              </View>

              <View style={styles.info}>
                <View style={styles.titleRow}>
                  <Text style={styles.testTitle}>{test.title}</Text>
                  {completed && <Ionicons name="checkmark-circle" size={16} color={Colors.green} />}
                </View>
                <Text style={styles.testDesc}>{test.desc}</Text>
                <Text style={[styles.testMeta, { color: test.color }]}>
                  {test.time} · {completed ? t('retake') : t('start')}
                </Text>
              </View>

              <Ionicons name="chevron-forward" size={18} color={Colors.muted} />
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  header:    { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 },
  title:     { fontSize: 20, fontWeight: '700', color: Colors.white },
  hint:      { fontSize: 13, color: Colors.muted, paddingHorizontal: 20, marginBottom: 16 },
  list:      { paddingHorizontal: 20, gap: 12, paddingBottom: 24 },
  card:      {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: Colors.surface, borderRadius: 16,
    padding: 16, borderWidth: 1, borderColor: Colors.border,
  },
  iconBox:   { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  info:      { flex: 1, gap: 3 },
  titleRow:  { flexDirection: 'row', alignItems: 'center', gap: 6 },
  testTitle: { fontSize: 15, fontWeight: '600', color: Colors.white },
  testDesc:  { fontSize: 12, color: Colors.muted },
  testMeta:  { fontSize: 12, fontWeight: '500', marginTop: 2 },
});
