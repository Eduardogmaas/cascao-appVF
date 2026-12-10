import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import UserTypeScreen from '../screens/auth/UserTypeScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import LoginScreen from '../screens/auth/LoginScreen';

const Stack = createNativeStackNavigator();

export default function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="UserType" component={UserTypeScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: true, title: 'Criar conta' }} />
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: true, title: 'Entrar' }} />
    </Stack.Navigator>
  );
}
