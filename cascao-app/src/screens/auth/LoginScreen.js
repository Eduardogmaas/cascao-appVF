import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import PrimaryButton from '../../components/PrimaryButton';
import Field from '../../components/Field';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { DEMO_ACCOUNTS } from '../../services/authService';
import { USE_MOCK } from '../../constants/config';
import { showAlert, confirmAction } from '../../utils/alert';
import { isValidEmail } from '../../utils/validators';
import { colors, radius, spacing, typography } from '../../constants/theme';

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const { resetData } = useData();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  async function doLogin(credentials) {
    setLoading(true);
    try {
      await login(credentials);
    } catch (error) {
      showAlert('Erro ao entrar', error.message);
    } finally {
      setLoading(false);
    }
  }

  function handleLogin() {
    if (!isValidEmail(email.trim()) || !senha) {
      showAlert('Dados inválidos', 'Informe um e-mail válido e a senha.');
      return;
    }
    doLogin({ email, senha });
  }

  function handleReset() {
    confirmAction('Restaurar dados', 'Apaga cães, passeios e avaliações criados e volta ao estado inicial da demonstração.', resetData);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Field label="E-mail" placeholder="seu@email.com" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Field label="Senha" placeholder="Sua senha" value={senha} onChangeText={setSenha} secureTextEntry onSubmitEditing={handleLogin} />

      <PrimaryButton title="Entrar" onPress={handleLogin} loading={loading} />

      <Text style={styles.link} onPress={() => navigation.navigate('UserType')}>
        Ainda não tenho conta — Cadastrar
      </Text>

      {USE_MOCK && (
        <View style={styles.demo}>
          <Text style={styles.demoTitle}>Modo demonstração</Text>
          <Text style={styles.demoText}>
            Entre com uma conta de teste (senha 123456) para explorar cada lado do app:
          </Text>
          <PrimaryButton title="Entrar como Tutor (Ana Paula)" variant="outline" small onPress={() => doLogin(DEMO_ACCOUNTS.tutor)} />
          <View style={{ height: spacing.sm }} />
          <PrimaryButton title="Entrar como DogWalker (Carlos)" variant="outline" small onPress={() => doLogin(DEMO_ACCOUNTS.dogwalker)} />
          <Text style={styles.reset} onPress={handleReset}>Restaurar dados de demonstração</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: colors.background, padding: spacing.lg },
  link: { ...typography.body, color: colors.primary, textAlign: 'center', marginTop: spacing.lg, fontWeight: '600' },
  demo: { marginTop: spacing.xl, padding: spacing.md, borderRadius: radius.md, backgroundColor: colors.primarySoft },
  demoTitle: { ...typography.subtitle, color: colors.textPrimary },
  demoText: { ...typography.caption, color: colors.textSecondary, marginVertical: spacing.sm },
  reset: { ...typography.caption, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.md, textDecorationLine: 'underline' },
});
