import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, useCameraPermissions } from 'expo-camera';
import { Colors } from '../constants/colors';
import { useUser } from '../navigation/AppNavigator';
import OwlCanvas from '../components/OwlCanvas';
import { recordFrame, flushSession } from '../lib/sessionStore';
import { t } from '../lib/i18n';

const { width } = Dimensions.get('window');

function pad(n: number) { return String(n).padStart(2, '0'); }
function formatTime(secs: number) {
  return `${pad(Math.floor(secs / 3600))}:${pad(Math.floor((secs % 3600) / 60))}:${pad(secs % 60)}`;
}

function focusColor(score: number) {
  if (score >= 70) return Colors.green;
  if (score >= 40) return Colors.orange;
  return Colors.red;
}

export default function SessionScreen() {
  const { user } = useUser();
  const [permission, requestPermission] = useCameraPermissions();
  const [running,      setRunning]      = useState(false);
  const [cameraOn,     setCameraOn]     = useState(false);
  const [elapsed,      setElapsed]      = useState(0);
  const [focusScore,   setFocusScore]   = useState(100);
  const [selectedSubj, setSelectedSubj] = useState('');
  const [yaw, setYaw]   = useState(0);
  const [pitch, setPitch] = useState(0);

  const timerRef  = useRef<ReturnType<typeof setInterval> | null>(null);
  const frameRef  = useRef<ReturnType<typeof setInterval> | null>(null);
  const scoreRef  = useRef(100);

  const subjects = user?.subjects ?? [];

  // Face detection callback — called by Camera component
  const handleFacesDetected = useCallback(({ faces }: { faces: any[] }) => {
    if (!running) return;
    if (!faces.length) {
      scoreRef.current = Math.max(0, scoreRef.current - 2);
    } else {
      const face           = faces[0];
      const eyesOpen       = (face.leftEyeOpenProbability  ?? 1) > 0.3 &&
                             (face.rightEyeOpenProbability ?? 1) > 0.3;
      const lookingStraight = Math.abs(face.yawAngle ?? 0) < 20;
      if (!eyesOpen || !lookingStraight) scoreRef.current = Math.max(0, scoreRef.current - 3);
      else                               scoreRef.current = Math.min(100, scoreRef.current + 0.5);
      setYaw(  (face.yawAngle  ?? 0) / 40);
      setPitch((face.rollAngle ?? 0) / 40);
    }
    setFocusScore(Math.round(scoreRef.current));
  }, [running]);

  const start = () => {
    scoreRef.current = 100;
    setFocusScore(100);
    setElapsed(0);
    setRunning(true);

    timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    frameRef.current = setInterval(() => {
      recordFrame({ ts: Date.now(), focus: Math.round(scoreRef.current) });
    }, 1000);
  };

  const stop = () => {
    setRunning(false);
    if (timerRef.current)  clearInterval(timerRef.current);
    if (frameRef.current)  clearInterval(frameRef.current);
    if (elapsed >= 10) flushSession(selectedSubj || 'General');
  };

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (frameRef.current) clearInterval(frameRef.current);
  }, []);

  const toggleCamera = async () => {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) return;
    }
    setCameraOn((v) => !v);
  };

  const color = focusColor(focusScore);
  const focusLabel = focusScore >= 70 ? t('focused') : focusScore >= 40 ? 'OK' : t('distracted');

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{t('studySession')}</Text>
          {running && (
            <View style={styles.activePill}>
              <View style={[styles.dot, { backgroundColor: Colors.green }]} />
              <Text style={styles.activeText}>{t('active')}</Text>
            </View>
          )}
        </View>
        {/* Focus score badge */}
        <View style={[styles.scoreBadge, { borderColor: color }]}>
          <Text style={[styles.scoreNum, { color }]}>{focusScore}</Text>
          <Text style={[styles.scoreLabel, { color }]}>{focusLabel}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Owl / Camera */}
        <View style={styles.owlArea}>
          {cameraOn ? (
            <Camera
              style={styles.camera}
              onFacesDetected={handleFacesDetected}
              faceDetectorSettings={{
                mode: 2,
                detectLandmarks: 0,
                runClassifications: 1,
                minDetectionInterval: 500,
                tracking: true,
              }}
            />
          ) : (
            <OwlCanvas focusScore={focusScore} yaw={yaw} pitch={pitch} size={width * 0.55} />
          )}
        </View>

        {/* Timer */}
        <Text style={styles.timer}>{formatTime(elapsed)}</Text>
        {!running && (
          <Text style={styles.hint}>{t('stayFocused')}</Text>
        )}

        {/* Subject picker */}
        {subjects.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>{t('selectSubject')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subjRow}>
              {subjects.map((s) => (
                <TouchableOpacity
                  key={s.name}
                  style={[styles.subjChip, selectedSubj === s.name && styles.subjChipActive]}
                  onPress={() => setSelectedSubj(s.name)}
                >
                  <Text style={[styles.subjChipText, selectedSubj === s.name && styles.subjChipTextActive]}>
                    {s.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity style={styles.cameraBtn} onPress={toggleCamera}>
            <Text style={styles.cameraBtnText}>{cameraOn ? t('cameraOff') : t('cameraOn')}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.mainBtn, running ? styles.stopBtn : styles.startBtn]}
            onPress={running ? stop : start}
            activeOpacity={0.85}
          >
            <Text style={styles.mainBtnText}>{running ? '■  Stop' : '▶  Start'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:   { flex: 1, backgroundColor: Colors.bg },
  header:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  title:       { fontSize: 20, fontWeight: '700', color: Colors.white },
  activePill:  { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  dot:         { width: 7, height: 7, borderRadius: 4 },
  activeText:  { fontSize: 12, color: Colors.green },
  scoreBadge:  { alignItems: 'center', borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 8 },
  scoreNum:    { fontSize: 22, fontWeight: '800' },
  scoreLabel:  { fontSize: 10, fontWeight: '600', marginTop: -2 },
  scroll:      { paddingHorizontal: 20, paddingBottom: 24, alignItems: 'center', gap: 20 },
  owlArea:     { width: '100%', alignItems: 'center', marginTop: 12 },
  camera:      { width: width - 40, height: (width - 40) * 0.75, borderRadius: 20, overflow: 'hidden' },
  timer:       { fontSize: 48, fontWeight: '200', color: Colors.white, letterSpacing: 4 },
  hint:        { fontSize: 13, color: Colors.muted, textAlign: 'center' },
  section:     { width: '100%', gap: 8 },
  sectionLabel:{ fontSize: 12, color: Colors.muted, fontWeight: '600' },
  subjRow:     { flexDirection: 'row' },
  subjChip:    {
    marginRight: 8, paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1, borderColor: Colors.border,
  },
  subjChipActive:     { backgroundColor: `${Colors.blue}18`, borderColor: `${Colors.blue}50` },
  subjChipText:       { fontSize: 13, color: Colors.muted },
  subjChipTextActive: { color: Colors.blue, fontWeight: '600' },
  controls:    { width: '100%', gap: 12 },
  cameraBtn:   {
    paddingVertical: 14, borderRadius: 14, alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: Colors.border,
  },
  cameraBtnText: { fontSize: 15, color: Colors.muted, fontWeight: '500' },
  mainBtn:     { paddingVertical: 18, borderRadius: 16, alignItems: 'center' },
  startBtn:    { backgroundColor: Colors.blue, shadowColor: Colors.blue, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  stopBtn:     { backgroundColor: Colors.red,  shadowColor: Colors.red,  shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6 },
  mainBtnText: { fontSize: 17, fontWeight: '700', color: Colors.white },
});
