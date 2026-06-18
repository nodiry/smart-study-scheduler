import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParams } from '../navigation/AppNavigator';
import { useUser } from '../navigation/AppNavigator';
import { Colors } from '../constants/colors';
import { api } from '../api';
import { t } from '../lib/i18n';

type Props  = NativeStackScreenProps<RootStackParams, 'MctqTest'>;
type CType  = 'Morning Lark' | 'Night Owl' | 'Intermediate Person';

const CHRONOTYPES: CType[] = ['Morning Lark', 'Intermediate Person', 'Night Owl'];
const CHRONOTYPE_COLOR: Record<CType, string> = {
  'Morning Lark':        Colors.orange,
  'Intermediate Person': Colors.blue,
  'Night Owl':           Colors.purple,
};

export default function MctqTestScreen({ navigation }: Props) {
  const { setUser } = useUser();
  const [chronotype, setChronotype] = useState<CType>('Intermediate Person');
  const [bedWork,    setBedWork]    = useState('23:00');
  const [wakeWork,   setWakeWork]   = useState('07:00');
  const [bedFree,    setBedFree]    = useState('01:00');
  const [wakeFree,   setWakeFree]   = useState('09:00');
  const [morning,    setMorning]    = useState(5);
  const [afternoon,  setAfternoon]  = useState(5);
  const [evening,    setEvening]    = useState(5);
  const [saving,     setSaving]     = useState(false);
  const [done,       setDone]       = useState(false);

  const submit = async () => {
    setSaving(true);
    try {
      const result = {
        start: Date.now(), end: Date.now(),
        type: chronotype,
        cycle: {
          work_days: { bed: bedWork, wake: wakeWork },
          free_days: { bed: bedFree, wake: wakeFree },
        },
        productivity: {
          peak_focus: chronotype === 'Morning Lark' ? ['08:00–12:00']
            : chronotype === 'Night Owl'            ? ['19:00–23:00']
            : ['10:00–14:00'],
          low_focus:  chronotype === 'Morning Lark' ? ['14:00–16:00'] : ['11:00–13:00'],
          best_work:  chronotype === 'Morning Lark' ? 'Morning'
            : chronotype === 'Night Owl'            ? 'Evening'
            : 'Midday',
        },
        energy: {
          morning_alertness:   morning,
          afternoon_sleepiness: afternoon,
          evening_energy:       evening,
        },
      };
      const { user } = await api.test.saveMctq(result);
      setUser(user);
      setDone(true);
      setTimeout(() => navigation.goBack(), 1800);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  if (saving) return (
    <View style={styles.center}>
      <ActivityIndicator color={Colors.green} size="large" />
      <Text style={styles.savingText}>{t('saving')}</Text>
    </View>
  );

  if (done) return (
    <View style={styles.center}>
      <Ionicons name="checkmark-circle" size={64} color={Colors.green} />
      <Text style={styles.doneText}>{t('resultsSaved')}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="close" size={22} color={Colors.muted} />
        </TouchableOpacity>
        <Text style={styles.testName}>MCTQ Chronotype</Text>
        <View style={{ width: 30 }} />
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {/* Chronotype selector */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>I am naturally a…</Text>
          {CHRONOTYPES.map((c) => {
            const active = chronotype === c;
            const col    = CHRONOTYPE_COLOR[c];
            return (
              <TouchableOpacity
                key={c}
                style={[styles.radioRow, active && { backgroundColor: `${col}12`, borderColor: `${col}35` }]}
                onPress={() => setChronotype(c)}
                activeOpacity={0.8}
              >
                <View style={[styles.radio, { borderColor: active ? col : Colors.muted }]}>
                  {active && <View style={[styles.radioDot, { backgroundColor: col }]} />}
                </View>
                <Text style={[styles.radioText, active && { color: col }]}>{c}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Work day sleep schedule */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Work day sleep schedule</Text>
          <View style={styles.timeRow}>
            <TimeInput label="Bedtime" value={bedWork} onChange={setBedWork} />
            <TimeInput label="Wake up" value={wakeWork} onChange={setWakeWork} />
          </View>
        </View>

        {/* Free day sleep schedule */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Free day sleep schedule</Text>
          <View style={styles.timeRow}>
            <TimeInput label="Bedtime" value={bedFree} onChange={setBedFree} />
            <TimeInput label="Wake up" value={wakeFree} onChange={setWakeFree} />
          </View>
        </View>

        {/* Energy levels */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Typical energy levels (1–10)</Text>
          {[
            { label: 'Morning alertness',    value: morning,    set: setMorning },
            { label: 'Afternoon sleepiness', value: afternoon,  set: setAfternoon },
            { label: 'Evening energy',       value: evening,    set: setEvening },
          ].map(({ label, value, set }) => (
            <View key={label} style={styles.sliderRow}>
              <View style={styles.sliderHeader}>
                <Text style={styles.sliderLabel}>{label}</Text>
                <Text style={styles.sliderValue}>{value}</Text>
              </View>
              <Slider
                minimumValue={1} maximumValue={10} step={1}
                value={value} onValueChange={(v: number) => set(Math.round(v))}
                minimumTrackTintColor={Colors.green}
                maximumTrackTintColor="rgba(255,255,255,0.1)"
                thumbTintColor={Colors.green}
              />
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.backFooter} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={18} color={Colors.muted} />
          <Text style={styles.backFooterText}>{t('back')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveBtn} onPress={submit} activeOpacity={0.85}>
          <Text style={styles.saveBtnText}>Save Results</Text>
          <Ionicons name="chevron-forward" size={16} color={Colors.white} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function TimeInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <View style={tiStyles.wrap}>
      <Text style={tiStyles.label}>{label}</Text>
      <TextInput
        style={tiStyles.input}
        value={value}
        onChangeText={onChange}
        placeholder="HH:MM"
        placeholderTextColor={Colors.muted}
        keyboardType="numbers-and-punctuation"
      />
    </View>
  );
}

const tiStyles = StyleSheet.create({
  wrap:  { flex: 1, gap: 4 },
  label: { fontSize: 11, color: Colors.muted, fontWeight: '500' },
  input: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: 12, padding: 12,
    fontSize: 15, color: Colors.white, textAlign: 'center',
  },
});

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: Colors.surface },
  center:        { flex: 1, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', gap: 16 },
  savingText:    { fontSize: 14, color: Colors.muted },
  doneText:      { fontSize: 18, fontWeight: '600', color: Colors.white },
  header:        { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  backBtn:       { padding: 4 },
  testName:      { flex: 1, textAlign: 'center', fontSize: 15, fontWeight: '600', color: Colors.white },
  body:          { padding: 20, gap: 24, paddingBottom: 40 },
  section:       { gap: 12 },
  sectionTitle:  { fontSize: 15, fontWeight: '600', color: Colors.white },
  radioRow:      {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: Colors.border,
  },
  radio:         { width: 18, height: 18, borderRadius: 9, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot:      { width: 8, height: 8, borderRadius: 4 },
  radioText:     { fontSize: 14, color: Colors.text },
  timeRow:       { flexDirection: 'row', gap: 12 },
  sliderRow:     { gap: 6 },
  sliderHeader:  { flexDirection: 'row', justifyContent: 'space-between' },
  sliderLabel:   { fontSize: 13, color: Colors.muted },
  sliderValue:   { fontSize: 13, color: Colors.white, fontWeight: '600' },
  footer:        {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingHorizontal: 16, paddingVertical: 12,
    borderTopWidth: 1, borderTopColor: Colors.border,
  },
  backFooter:    { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 10 },
  backFooterText:{ fontSize: 14, color: Colors.muted },
  saveBtn:       {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    backgroundColor: Colors.green, borderRadius: 14, paddingVertical: 14,
  },
  saveBtnText:   { fontSize: 15, fontWeight: '700', color: Colors.white },
});
