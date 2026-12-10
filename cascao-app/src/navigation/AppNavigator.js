import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { View, ActivityIndicator } from 'react-native';

import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import AuthNavigator from './AuthNavigator';
import TutorTabNavigator from './TutorTabNavigator';
import DogWalkerTabNavigator from './DogWalkerTabNavigator';
import { colors } from '../constants/theme';

export default function AppNavigator() {
  const { user, loading } = useAuth();
  const { ready } = useData();

  if (loading || !ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!user ? <AuthNavigator /> : user.tipo === 'dogwalker' ? <DogWalkerTabNavigator /> : <TutorTabNavigator />}
    </NavigationContainer>
  );
}
