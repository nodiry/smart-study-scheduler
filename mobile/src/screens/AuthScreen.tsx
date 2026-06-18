import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParams } from '../navigation/AppNavigator';
import { useUser } from '../navigation/AppNavigator';
import { Colors } from '../constants/colors';
import { api } from '../api';
import { t } from '../lib/i18n';

type Props = NativeStackScreenProps<RootStackParams, 'Auth'>;

export default function AuthScreen({ route, navigation }: Props) {
  const { setUser } = useUser();
  const [mode, setMode]         = useState<'signin' | 'signup'>(route.params.mode);
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);

  const submit = async () => {
    const e = email.trim().toLowerCase();
    const p = password.trim();
    if (!e || !p) { Alert.alert('Error', 'Email and password required'); return; }
    setLoading(true);
    try {
      if (mode === 'signup') {
        await api.auth.signup(e, p);
        // After signup, immediately sign in to get auth token
        const { user } = await api.auth.signin(e, p);
        setUser(user);
      } else {
        const { user } = await api.auth.signin(e, p);
        setUser(user);
      }
    } catch (err: any) {
      Alert.alert('Error', err.message ?? 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const isSignup = mode === 'signup';

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          style={styles.kav}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Back */}
          <TouchableOpacity style={styles.back} onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>← {t('back')}</Text>
          </TouchableOpacity>

          <View style={styles.card}>
            <Text style={styles.title}>{isSignup ? t('createAccount') : t('welcomeBack')}</Text>
            <Text style={styles.subtitle}>{isSignup ? t('signUpSub') : t('signInSub')}</Text>

            <View style={styles.fields}>
              <View style={styles.fieldWrap}>
                <Text style={styles.label}>{t('email')}</Text>
                <TextInput
                  style={styles.input}
                  placeholderTextColor={Colors.muted}
                  placeholder="you@example.com"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                />
              </View>
              <View style={styles.fieldWrap}>
                <Text style={styles.label}>{t('password')}</Text>
                <TextInput
                  style={styles.input}
                  placeholderTextColor={Colors.muted}
                  placeholder="••••••••"
                  secureTextEntry
                  value={password}
                  onChangeText={setPassword}
                />
              </View>
            </View>

            <TouchableOpacity style={styles.btn} onPress={submit} disabled={loading} activeOpacity={0.85}>
              {loading
                ? <ActivityIndicator color={Colors.white} />
                : <Text style={styles.btnText}>{isSignup ? t('signUp') : t('signIn')}</Text>}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setMode(isSignup ? 'signin' : 'signup')}>
              <Text style={styles.toggle}>
                {isSignup ? t('haveAccount') : t('noAccount')}{' '}
                <Text style={styles.toggleLink}>{isSignup ? t('signIn') : t('signUp')}</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  safe:      { flex: 1 },
  kav:       { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  back:      { marginBottom: 24 },
  backText:  { color: Colors.muted, fontSize: 15 },
  card:      {
    backgroundColor: Colors.surface,
    borderRadius: 24,
    padding: 28,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 20,
  },
  title:     { fontSize: 26, fontWeight: '700', color: Colors.white },
  subtitle:  { fontSize: 14, color: Colors.muted, marginTop: -12 },
  fields:    { gap: 14 },
  fieldWrap: { gap: 6 },
  label:     { fontSize: 12, fontWeight: '600', color: Colors.muted, letterSpacing: 0.5 },
  input:     {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: Colors.white,
  },
  btn: {
    backgroundColor: Colors.blue, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center',
    shadowColor: Colors.blue, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  btnText:      { fontSize: 16, fontWeight: '700', color: Colors.white },
  toggle:       { textAlign: 'center', fontSize: 14, color: Colors.muted },
  toggleLink:   { color: Colors.blue, fontWeight: '600' },
});
