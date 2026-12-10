import React from 'react';
import { Platform, View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider } from './src/context/AuthContext';
import { DataProvider } from './src/context/DataContext';
import AppNavigator from './src/navigation/AppNavigator';
import { colors } from './src/constants/theme';

export default function App() {
  const app = (
    <SafeAreaProvider>
      <DataProvider>
        <AuthProvider>
          <StatusBar style="dark" />
          <AppNavigator />
        </AuthProvider>
      </DataProvider>
    </SafeAreaProvider>
  );

  // No navegador, o app aparece centralizado numa coluna de largura de celular.
  if (Platform.OS === 'web') {
    return (
      <View style={styles.webOuter}>
        <View style={styles.webInner}>{app}</View>
      </View>
    );
  }
  return app;
}

const styles = StyleSheet.create({
  webOuter: { flex: 1, height: '100vh', alignItems: 'center', backgroundColor: '#EFE9E2' },
  webInner: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    backgroundColor: colors.background,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.border,
  },
});
