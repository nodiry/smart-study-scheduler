import React, { useEffect, useRef } from 'react';
import {
  View, Text, Animated, TouchableOpacity, Dimensions, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParams } from '../navigation/AppNavigator';
import { Colors } from '../constants/colors';
import { t } from '../lib/i18n';

type Props = NativeStackScreenProps<RootStackParams, 'Landing'>;
const { width } = Dimensions.get('window');

function Orb({ x, y, radius, color, delay }: { x: number; y: number; radius: number; color: string; delay: number }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 3000 + delay, useNativeDriver: true }),
        Animated.timing(anim, { toValue: 0, duration: 3000 + delay, useNativeDriver: true }),
      ])
    ).start();
  }, [anim, delay]);
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -20] });
  const opacity    = anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.15, 0.3, 0.15] });
  return (
    <Animated.View
      style={{
        position: 'absolute', left: x, top: y,
        width: radius * 2, height: radius * 2, borderRadius: radius,
        backgroundColor: color, opacity, transform: [{ translateY }],
      }}
    />
  );
}

export default function LandingScreen({ navigation }: Props) {
  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn,  { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideUp, { toValue: 0, duration: 800, useNativeDriver: true }),
    ]).start();
  }, [fadeIn, slideUp]);

  return (
    <View style={styles.container}>
      {/* Background orbs */}
      <Orb x={-60}       y={100}  radius={160} color={Colors.blue}   delay={0}    />
      <Orb x={width - 80} y={250} radius={140} color={Colors.purple} delay={600}  />
      <Orb x={width / 2 - 100} y={500} radius={120} color={Colors.green} delay={1200} />

      <SafeAreaView style={styles.safe}>
        <Animated.View style={[styles.content, { opacity: fadeIn, transform: [{ translateY: slideUp }] }]}>
          {/* Tag */}
          <View style={styles.tag}>
            <Text style={styles.tagText}>{t('tagline')}</Text>
          </View>

          {/* Hero */}
          <Text style={styles.hero1}>{t('hero1')}</Text>
          <Text style={styles.hero2}>{t('hero2')}</Text>
          <Text style={styles.heroSub}>{t('heroSub')}</Text>

          {/* Buttons */}
          <View style={styles.buttons}>
            <TouchableOpacity
              style={styles.btnPrimary}
              onPress={() => navigation.navigate('Auth', { mode: 'signup' })}
              activeOpacity={0.85}
            >
              <Text style={styles.btnPrimaryText}>{t('startLearning')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.btnSecondary}
              onPress={() => navigation.navigate('Auth', { mode: 'signin' })}
              activeOpacity={0.8}
            >
              <Text style={styles.btnSecondaryText}>{t('signIn')}</Text>
            </TouchableOpacity>
          </View>

          {/* Stats row */}
          <View style={styles.statsRow}>
            {[
              { value: '3',   label: 'Psych Tests' },
              { value: '100', label: 'Focus Score' },
              { value: '3',   label: 'Languages' },
            ].map(({ value, label }) => (
              <View key={label} style={styles.stat}>
                <Text style={styles.statValue}>{value}</Text>
                <Text style={styles.statLabel}>{label}</Text>
              </View>
            ))}
          </View>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: Colors.bg, overflow: 'hidden' },
  safe:            { flex: 1 },
  content:         { flex: 1, paddingHorizontal: 28, justifyContent: 'center', gap: 16 },
  tag:             {
    alignSelf: 'flex-start',
    paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: 'rgba(79,142,247,0.12)',
    borderWidth: 1, borderColor: 'rgba(79,142,247,0.25)',
    marginBottom: 8,
  },
  tagText:         { fontSize: 12, color: Colors.blue, fontWeight: '500' },
  hero1:           { fontSize: 40, fontWeight: '800', color: Colors.white, lineHeight: 46 },
  hero2:           { fontSize: 40, fontWeight: '800', color: Colors.blue,  lineHeight: 46, marginTop: -8 },
  heroSub:         { fontSize: 15, color: Colors.muted, lineHeight: 22, marginTop: 4 },
  buttons:         { gap: 12, marginTop: 12 },
  btnPrimary:      {
    paddingVertical: 16, borderRadius: 16, alignItems: 'center',
    backgroundColor: Colors.blue,
    shadowColor: Colors.blue, shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 12, elevation: 8,
  },
  btnPrimaryText:  { fontSize: 16, fontWeight: '700', color: Colors.white },
  btnSecondary:    {
    paddingVertical: 16, borderRadius: 16, alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1, borderColor: Colors.border,
  },
  btnSecondaryText:{ fontSize: 16, fontWeight: '600', color: Colors.text },
  statsRow:        { flexDirection: 'row', justifyContent: 'space-around', marginTop: 24 },
  stat:            { alignItems: 'center', gap: 4 },
  statValue:       { fontSize: 28, fontWeight: '800', color: Colors.white },
  statLabel:       { fontSize: 11, color: Colors.muted },
});
