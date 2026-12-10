import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import RequestsScreen from '../screens/dogwalker/RequestsScreen';
import AvailabilityScreen from '../screens/dogwalker/AvailabilityScreen';
import DogWalkerWalksScreen from '../screens/dogwalker/HistoryScreen';
import HeaderLogout from '../components/HeaderLogout';
import { colors } from '../constants/theme';

const Tab = createBottomTabNavigator();

export default function DogWalkerTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        headerRight: () => <HeaderLogout />,
        headerStyle: { backgroundColor: colors.surface },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarIcon: ({ color, size }) => {
          const icons = { Solicitações: 'notifications', Agenda: 'calendar', Passeios: 'walk' };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Solicitações" component={RequestsScreen} />
      <Tab.Screen name="Agenda" component={AvailabilityScreen} options={{ title: 'Minha disponibilidade' }} />
      <Tab.Screen name="Passeios" component={DogWalkerWalksScreen} options={{ title: 'Meus passeios' }} />
    </Tab.Navigator>
  );
}
