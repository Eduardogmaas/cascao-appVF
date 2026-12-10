import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import PrimaryButton from '../../components/PrimaryButton';
import { colors, spacing, typography } from '../../constants/theme';

export default function UserTypeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.paw}>🐾</Text>
      <Text style={styles.title}>Bem-vindo ao CasCão</Text>
      <Text style={styles.subtitle}>Como você quer usar o app?</Text>

      <View style={styles.options}>
        <PrimaryButton
          title="Sou Tutor — quero contratar um passeio"
          onPress={() => navigation.navigate('Register', { tipo: 'tutor' })}
        />
        <View style={{ height: spacing.md }} />
        <PrimaryButton
          title="Sou DogWalker — quero oferecer passeios"
          variant="outline"
          onPress={() => navigation.navigate('Register', { tipo: 'dogwalker' })}
        />
      </View>

      <Text style={styles.loginLink} onPress={() => navigation.navigate('Login')}>
        Já tenho uma conta — Entrar
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg, justifyContent: 'center' },
  paw: { fontSize: 48, textAlign: 'center' },
  title: { ...typography.title, color: colors.textPrimary, textAlign: 'center', marginTop: spacing.sm },
  subtitle: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.sm, marginBottom: spacing.xl },
  options: { marginTop: spacing.md },
  loginLink: { ...typography.body, color: colors.primary, textAlign: 'center', marginTop: spacing.xl, fontWeight: '600' },
});
