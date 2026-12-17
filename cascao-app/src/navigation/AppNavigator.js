import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { View, Text, ActivityIndicator } from 'react-native';
import PrimaryButton from '../components/PrimaryButton';

import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import AuthNavigator from './AuthNavigator';
import TutorTabNavigator from './TutorTabNavigator';
import DogWalkerTabNavigator from './DogWalkerTabNavigator';
import { colors } from '../constants/theme';

export default function AppNavigator() {
  const { user, loading, logout } = useAuth();
  const { ready, error, refresh } = useData();

  if (loading || !ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (user && error) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text style={{ textAlign: 'center', marginBottom: 16 }}>{error}</Text>
        <PrimaryButton title="Tentar novamente" onPress={() => refresh().catch(() => {})} />
        <View style={{ height: 12 }} />
        <PrimaryButton title="Sair e entrar novamente" variant="outline" onPress={() => logout()} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!user ? <AuthNavigator /> : user.tipo === 'dogwalker' ? <DogWalkerTabNavigator /> : <TutorTabNavigator />}
    </NavigationContainer>
  );
}
