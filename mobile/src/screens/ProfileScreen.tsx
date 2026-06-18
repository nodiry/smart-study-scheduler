import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView,
  Switch, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { useUser } from '../navigation/AppNavigator';
import { api } from '../api';
import { getLang, setLang, LANGS, LANG_LABELS, t, type Lang } from '../lib/i18n';
import type { Subject } from '../types';

const FLOWS = ['learning', 'practice', 'review', 'research', 'memorization', 'discussion'] as const;
const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const FLOW_COLORS: Record<string, string> = {
  learning:     Colors.blue,
  practice:     Colors.green,
  review:       Colors.purple,
  research:     Colors.orange,
  memorization: Colors.red,
  discussion:   '#64d9f7',
};

export default function ProfileScreen() {
  const { user, setUser } = useUser();
  const [subjects,    setSubjects]    = useState<Subject[]>(user?.subjects ?? []);
  const [newSubject,  setNewSubject]  = useState('');
  const [lang,        setLangState]   = useState<Lang>(getLang());
  const [cameraAuto,  setCameraAuto]  = useState(user?.camera?.auto ?? false);
  const [showDelete,  setShowDelete]  = useState(false);
  const [saving,      setSaving]      = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const { user: updated } = await api.user.update({
        subjects,
        camera: { status: user?.camera?.status ?? false, auto: cameraAuto },
      } as any);
      setUser(updated);
      Alert.alert('', t('saveProfile'));
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLangChange = async (l: Lang) => {
    setLangState(l);
    await setLang(l);
    Alert.alert('', LANG_LABELS[l]);
  };

  const deleteAccount = async () => {
    try {
      await api.user.delete();
      setUser(null);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    }
  };

  const addSubject = () => {
    const name = newSubject.trim();
    if (!name) return;
    setSubjects((p) => [...p, {
      name, type: 'general', study_flow: ['learning'],
      week: { 1: true, 2: true, 3: true, 4: true, 5: true, 6: false, 7: false },
      time_available: 60, time_spent: 0, added: Date.now(),
    }]);
    setNewSubject('');
  };

  const removeSubject  = (i: number) => setSubjects((p) => p.filter((_, k) => k !== i));
  const toggleDay      = (si: number, d: number) =>
    setSubjects((p) => p.map((s, i) => i !== si ? s : { ...s, week: { ...s.week, [d]: !s.week?.[d] } }));
  const toggleFlow     = (si: number, fl: string) =>
    setSubjects((p) => p.map((s, i) => {
      if (i !== si) return s;
      const has = s.study_flow.includes(fl);
      return { ...s, study_flow: has ? s.study_flow.filter((f) => f !== fl) : [...s.study_flow, fl] };
    }));

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="person-outline" size={22} color={Colors.blue} />
        <Text style={styles.title}>{t('profile')}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Email */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('email')}</Text>
          <View style={styles.emailBox}>
            <Text style={styles.emailText}>{user?.email}</Text>
          </View>
        </View>

        {/* Language */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('language')}</Text>
          <View style={styles.langRow}>
            {LANGS.map((l) => (
              <TouchableOpacity
                key={l}
                style={[styles.langBtn, lang === l && styles.langBtnActive]}
                onPress={() => handleLangChange(l)}
              >
                <Text style={[styles.langText, lang === l && styles.langTextActive]}>
                  {LANG_LABELS[l]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Camera */}
        <View style={styles.section}>
          <Text style={styles.label}>Focus Tracking</Text>
          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Auto-start camera with session</Text>
            <Switch
              value={cameraAuto}
              onValueChange={setCameraAuto}
              trackColor={{ true: Colors.blue, false: 'rgba(255,255,255,0.12)' }}
              thumbColor={Colors.white}
            />
          </View>
        </View>

        {/* Study subjects */}
        <View style={styles.section}>
          <Text style={styles.label}>{t('studySubjects')}</Text>
          {subjects.map((s, i) => (
            <View key={i} style={styles.subjectCard}>
              <View style={styles.subjectHeader}>
                <Text style={styles.subjectName}>{s.name}</Text>
                <TouchableOpacity onPress={() => removeSubject(i)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Ionicons name="trash-outline" size={16} color={Colors.red} />
                </TouchableOpacity>
              </View>

              {/* Days */}
              <View style={styles.daysRow}>
                {DAY_LABELS.map((d, di) => (
                  <TouchableOpacity
                    key={di}
                    style={[styles.dayBtn, s.week?.[di + 1] && styles.dayBtnActive]}
                    onPress={() => toggleDay(i, di + 1)}
                  >
                    <Text style={[styles.dayText, s.week?.[di + 1] && styles.dayTextActive]}>{d}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Flow tags */}
              <View style={styles.flowWrap}>
                {FLOWS.map((f) => {
                  const active = s.study_flow.includes(f);
                  const col    = FLOW_COLORS[f];
                  return (
                    <TouchableOpacity
                      key={f}
                      style={[styles.flowTag, active && { backgroundColor: `${col}20`, borderColor: `${col}40` }]}
                      onPress={() => toggleFlow(i, f)}
                    >
                      <Text style={[styles.flowText, active && { color: col }]}>{f}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}

          {/* Add subject */}
          <View style={styles.addRow}>
            <TextInput
              style={styles.addInput}
              placeholder={t('addSubject')}
              placeholderTextColor={Colors.muted}
              value={newSubject}
              onChangeText={setNewSubject}
              onSubmitEditing={addSubject}
              returnKeyType="done"
            />
            <TouchableOpacity style={styles.addBtn} onPress={addSubject}>
              <Ionicons name="add" size={20} color={Colors.white} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Danger zone */}
        <View style={styles.section}>
          <Text style={[styles.label, { color: Colors.red }]}>Danger Zone</Text>
          {showDelete ? (
            <View style={styles.deleteCard}>
              <Ionicons name="warning-outline" size={20} color={Colors.red} />
              <Text style={styles.deleteTitle}>{t('deleteConfirm')}</Text>
              <Text style={styles.deleteWarn}>{t('deleteWarn')}</Text>
              <View style={styles.deleteButtons}>
                <TouchableOpacity style={styles.deleteConfirm} onPress={deleteAccount}>
                  <Text style={styles.deleteConfirmText}>{t('delete')}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteCancel} onPress={() => setShowDelete(false)}>
                  <Text style={styles.deleteCancelText}>{t('cancel')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity style={styles.deleteBtn} onPress={() => setShowDelete(true)}>
              <Ionicons name="trash-outline" size={16} color={Colors.red} />
              <Text style={styles.deleteBtnText}>{t('deleteAccount')}</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* Save footer */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveBtn} onPress={save} disabled={saving} activeOpacity={0.85}>
          {saving
            ? <ActivityIndicator color={Colors.white} size="small" />
            : <Ionicons name="save-outline" size={18} color={Colors.white} />}
          <Text style={styles.saveBtnText}>{t('saveProfile')}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:         { flex: 1, backgroundColor: Colors.bg },
  header:            { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 },
  title:             { fontSize: 20, fontWeight: '700', color: Colors.white },
  scroll:            { paddingHorizontal: 20, paddingBottom: 100, gap: 24 },
  section:           { gap: 10 },
  label:             { fontSize: 11, fontWeight: '700', color: Colors.muted, letterSpacing: 1, textTransform: 'uppercase' },
  emailBox:          { backgroundColor: Colors.surface, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: Colors.border },
  emailText:         { fontSize: 14, color: Colors.muted },
  langRow:           { flexDirection: 'row', gap: 8 },
  langBtn:           {
    flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: Colors.border,
  },
  langBtnActive:     { backgroundColor: `${Colors.blue}18`, borderColor: `${Colors.blue}40` },
  langText:          { fontSize: 13, color: Colors.muted, fontWeight: '500' },
  langTextActive:    { color: Colors.blue, fontWeight: '700' },
  toggleRow:         {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: Colors.border,
  },
  toggleLabel:       { fontSize: 14, color: Colors.text, flex: 1 },
  subjectCard:       {
    backgroundColor: Colors.surface, borderRadius: 14, padding: 14,
    borderWidth: 1, borderColor: Colors.border, gap: 10,
  },
  subjectHeader:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  subjectName:       { fontSize: 15, fontWeight: '600', color: Colors.white },
  daysRow:           { flexDirection: 'row', gap: 4 },
  dayBtn:            {
    width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: Colors.border,
  },
  dayBtnActive:      { backgroundColor: `${Colors.blue}20`, borderColor: `${Colors.blue}40` },
  dayText:           { fontSize: 11, color: Colors.muted, fontWeight: '600' },
  dayTextActive:     { color: Colors.blue },
  flowWrap:          { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  flowTag:           {
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: Colors.border,
  },
  flowText:          { fontSize: 12, color: Colors.muted },
  addRow:            { flexDirection: 'row', gap: 10 },
  addInput:          {
    flex: 1, backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 14, color: Colors.white,
  },
  addBtn:            {
    width: 46, height: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.blue,
  },
  deleteBtn:         {
    flexDirection: 'row', alignItems: 'center', gap: 8, padding: 14, borderRadius: 14,
    backgroundColor: `${Colors.red}0d`, borderWidth: 1, borderColor: `${Colors.red}25`,
  },
  deleteBtnText:     { fontSize: 14, color: Colors.red, fontWeight: '500' },
  deleteCard:        {
    gap: 10, padding: 16, borderRadius: 14,
    backgroundColor: `${Colors.red}0d`, borderWidth: 1, borderColor: `${Colors.red}30`,
  },
  deleteTitle:       { fontSize: 14, fontWeight: '600', color: Colors.red },
  deleteWarn:        { fontSize: 12, color: Colors.muted, lineHeight: 18 },
  deleteButtons:     { flexDirection: 'row', gap: 10 },
  deleteConfirm:     { flex: 1, backgroundColor: Colors.red, borderRadius: 10, padding: 12, alignItems: 'center' },
  deleteConfirmText: { fontSize: 14, fontWeight: '600', color: Colors.white },
  deleteCancel:      { flex: 1, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 10, padding: 12, alignItems: 'center' },
  deleteCancelText:  { fontSize: 14, color: Colors.muted },
  footer:            { padding: 16, borderTopWidth: 1, borderTopColor: Colors.border },
  saveBtn:           {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: Colors.blue, borderRadius: 14, paddingVertical: 16,
    shadowColor: Colors.blue, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  saveBtnText:       { fontSize: 16, fontWeight: '700', color: Colors.white },
});
