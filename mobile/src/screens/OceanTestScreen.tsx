import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParams } from '../navigation/AppNavigator';
import { useUser } from '../navigation/AppNavigator';
import { Colors } from '../constants/colors';
import { api } from '../api';
import { t, getLang } from '../lib/i18n';

type Props = NativeStackScreenProps<RootStackParams, 'OceanTest'>;

const OCEAN_ORDER = ['O', 'C', 'E', 'A', 'N'] as const;

function scoreOcean(questions: any[], answers: number[], results: any[] = []): any {
  const domains: Record<string, { plus: number[]; minus: number[] }> = {};
  questions.forEach((q: any, i: number) => {
    const d = q.domain as string;
    if (!domains[d]) domains[d] = { plus: [], minus: [] };
    if (q.keyed === 'plus') domains[d].plus.push(answers[i] ?? 3);
    else                    domains[d].minus.push(answers[i] ?? 3);
  });
  const scores = Object.entries(domains).map(([domain, { plus, minus }]) => {
    const all   = [...plus, ...minus];
    const score = all.length ? Math.round((all.reduce((a, b) => a + b, 0) / all.length) * 20) : 50;
    return { domain, facets: all, score };
  });
  const typeKey = OCEAN_ORDER.map((d) => {
    const s = scores.find((sc) => sc.domain === d);
    return s && s.score >= 50 ? d : d.toLowerCase();
  }).join('');
  const matched = results.find((r: any) => r.type === typeKey);
  return {
    start: Date.now(), end: Date.now(),
    type: typeKey,
    title: matched?.title ?? '',
    domains: matched?.domains ?? '',
    desc: matched?.desc ?? '',
    score: scores,
  };
}

export default function OceanTestScreen({ navigation }: Props) {
  const { setUser } = useUser();
  const [questions, setQuestions] = useState<any[]>([]);
  const [choices,   setChoices]   = useState<any[]>([]);
  const [results,   setResults]   = useState<any[]>([]);
  const [current,   setCurrent]   = useState(0);
  const [answers,   setAnswers]   = useState<number[]>([]);
  const [loadingQ,  setLoadingQ]  = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [done,      setDone]      = useState(false);

  useEffect(() => {
    api.test.questions(getLang()).then((data) => {
      const qs = data.ocean?.questions ?? [];
      setQuestions(qs);
      setChoices(data.ocean?.choices?.plus ?? []);
      setResults(data.ocean?.results ?? []);
      setAnswers(Array(qs.length).fill(0));
    }).catch((e: any) => Alert.alert('Error', e.message))
      .finally(() => setLoadingQ(false));
  }, []);

  const answer = async (score: number) => {
    const next = [...answers];
    next[current] = score;
    setAnswers(next);
    if (current < questions.length - 1) {
      setCurrent((c) => c + 1);
    } else {
      setSaving(true);
      try {
        const result  = scoreOcean(questions, next, results);
        const { user } = await api.test.saveOcean(result);
        setUser(user);
        setDone(true);
        setTimeout(() => navigation.goBack(), 1800);
      } catch (e: any) {
        Alert.alert('Error', e.message);
      } finally {
        setSaving(false);
      }
    }
  };

  if (loadingQ) return (
    <View style={styles.center}><ActivityIndicator color={Colors.blue} size="large" /></View>
  );

  if (saving) return (
    <View style={styles.center}>
      <ActivityIndicator color={Colors.blue} size="large" />
      <Text style={styles.savingText}>{t('saving')}</Text>
    </View>
  );

  if (done) return (
    <View style={styles.center}>
      <Ionicons name="checkmark-circle" size={64} color={Colors.green} />
      <Text style={styles.doneText}>{t('resultsSaved')}</Text>
    </View>
  );

  const q        = questions[current];
  const progress = ((current + 1) / questions.length) * 100;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="close" size={22} color={Colors.muted} />
        </TouchableOpacity>
        <Text style={styles.testName}>OCEAN (Big Five)</Text>
        <Text style={styles.counter}>{current + 1}/{questions.length}</Text>
      </View>

      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: Colors.blue }]} />
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.question}>{q?.text ?? q?.desc ?? ''}</Text>
        <View style={styles.choices}>
          {choices.map((c: any) => (
            <TouchableOpacity key={c.score} style={styles.choice} onPress={() => answer(c.score)} activeOpacity={0.8}>
              <Text style={styles.choiceText}>{c.text}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Back nav */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.navBtn}
          onPress={() => current > 0 ? setCurrent((c) => c - 1) : navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={18} color={Colors.muted} />
          <Text style={styles.navBtnText}>{t('back')}</Text>
        </TouchableOpacity>
        <Text style={styles.remaining}>{questions.length - current - 1} {t('remaining')}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: Colors.surface },
  center:       { flex: 1, backgroundColor: Colors.surface, alignItems: 'center', justifyContent: 'center', gap: 16 },
  savingText:   { fontSize: 14, color: Colors.muted },
  doneText:     { fontSize: 18, fontWeight: '600', color: Colors.white },
  header:       { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  backBtn:      { padding: 4 },
  testName:     { flex: 1, textAlign: 'center', fontSize: 15, fontWeight: '600', color: Colors.white },
  counter:      { fontSize: 13, color: Colors.muted },
  progressTrack:{ height: 3, backgroundColor: 'rgba(255,255,255,0.08)', marginHorizontal: 16 },
  progressFill: { height: '100%', borderRadius: 2 },
  body:         { padding: 20, gap: 24 },
  question:     { fontSize: 17, color: Colors.white, lineHeight: 26 },
  choices:      { gap: 10 },
  choice:       {
    padding: 16, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: Colors.border,
  },
  choiceText:   { fontSize: 14, color: Colors.text },
  footer:       {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    borderTopWidth: 1, borderTopColor: Colors.border,
  },
  navBtn:       { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 8 },
  navBtnText:   { fontSize: 14, color: Colors.muted },
  remaining:    { fontSize: 13, color: Colors.muted },
});
