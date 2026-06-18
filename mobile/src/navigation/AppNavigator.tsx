import React, { createContext, useContext, useState } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import type { User } from '../types';
import { t } from '../lib/i18n';

import LandingScreen  from '../screens/LandingScreen';
import AuthScreen     from '../screens/AuthScreen';
import SessionScreen  from '../screens/SessionScreen';
import TestsScreen    from '../screens/TestsScreen';
import ScheduleScreen from '../screens/ScheduleScreen';
import ProfileScreen  from '../screens/ProfileScreen';
import OceanTestScreen from '../screens/OceanTestScreen';
import AsrsTestScreen  from '../screens/AsrsTestScreen';
import MctqTestScreen  from '../screens/MctqTestScreen';

// ── User context ──────────────────────────────────────────────
interface UserCtx { user: User | null; setUser: (u: User | null) => void; }
const UserContext = createContext<UserCtx>({ user: null, setUser: () => {} });
export const useUser = () => useContext(UserContext);

// ── Navigation param types ────────────────────────────────────
export type RootStackParams = {
  Landing:   undefined;
  Auth:      { mode: 'signin' | 'signup' };
  App:       undefined;
  OceanTest: undefined;
  AsrsTest:  undefined;
  MctqTest:  undefined;
};

export type TabParams = {
  Session:  undefined;
  Tests:    undefined;
  Schedule: undefined;
  Profile:  undefined;
};

const Stack = createNativeStackNavigator<RootStackParams>();
const Tab   = createBottomTabNavigator<TabParams>();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
        },
        tabBarActiveTintColor:   Colors.blue,
        tabBarInactiveTintColor: Colors.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
            Session:  'book-outline',
            Tests:    'brain',
            Schedule: 'calendar-outline',
            Profile:  'person-outline',
          };
          return <Ionicons name={icons[route.name] ?? 'ellipse-outline'} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Session"  component={SessionScreen}  options={{ tabBarLabel: t('studySession') }} />
      <Tab.Screen name="Tests"    component={TestsScreen}    options={{ tabBarLabel: t('tests') }} />
      <Tab.Screen name="Schedule" component={ScheduleScreen} options={{ tabBarLabel: t('schedule') }} />
      <Tab.Screen name="Profile"  component={ProfileScreen}  options={{ tabBarLabel: t('profile') }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator({ initialUser }: { initialUser: User | null }) {
  const [user, setUser] = useState<User | null>(initialUser);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.bg } }}>
        {user ? (
          <>
            <Stack.Screen name="App"       component={MainTabs} />
            <Stack.Screen name="OceanTest" component={OceanTestScreen}
              options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="AsrsTest"  component={AsrsTestScreen}
              options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="MctqTest"  component={MctqTestScreen}
              options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Landing" component={LandingScreen} />
            <Stack.Screen name="Auth"    component={AuthScreen}
              options={{ animation: 'slide_from_right' }} />
          </>
        )}
      </Stack.Navigator>
    </UserContext.Provider>
  );
}
