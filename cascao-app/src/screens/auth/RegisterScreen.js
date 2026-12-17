import React, { useState } from 'react';
import { Text, ScrollView, StyleSheet } from 'react-native';
import PrimaryButton from '../../components/PrimaryButton';
import Field from '../../components/Field';
import { useAuth } from '../../context/AuthContext';
import { showAlert } from '../../utils/alert';
import { isValidEmail, isStrongEnoughPassword } from '../../utils/validators';
import { colors, spacing, typography } from '../../constants/theme';

export default function RegisterScreen({ route }) {
  const { tipo } = route.params; // 'tutor' | 'dogwalker'
  const { register } = useAuth();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [telefone, setTelefone] = useState('');
  const [cidade, setCidade] = useState('');
  const [areaAtuacao, setAreaAtuacao] = useState('');
  const [experiencia, setExperiencia] = useState('');
  const [precoBase, setPrecoBase] = useState('30');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!cidade.trim()) return showAlert('Campo obrigatório', 'Informe sua cidade.');
    if (!nome.trim()) return showAlert('Campo obrigatório', 'Informe seu nome.');
    if (!isValidEmail(email.trim())) return showAlert('E-mail inválido', 'Informe um e-mail válido.');
    if (!isStrongEnoughPassword(senha)) return showAlert('Senha fraca', 'A senha deve ter no mínimo 6 caracteres.');

    setLoading(true);
    try {
      await register({ nome, email, telefone, senha, tipo, cidade, areaAtuacao: areaAtuacao.trim() || cidade.trim(), experiencia, precoBase: Number.isFinite(Number(precoBase)) ? Number(precoBase) : 30 });
      // A navegação para a área logada é automática (AppNavigator observa a sessão).
    } catch (error) {
      showAlert('Erro ao cadastrar', error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{tipo === 'dogwalker' ? 'Cadastro de DogWalker' : 'Cadastro de Tutor'}</Text>

      <Field label="Nome completo" value={nome} onChangeText={setNome} />
      <Field label="E-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Field label="Telefone" value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" />
      <Field label="Cidade" value={cidade} onChangeText={setCidade} placeholder="Ex.: Cascavel" />
      {tipo === 'dogwalker' && <>
        <Field label="Bairro/região de atuação (opcional)" value={areaAtuacao} onChangeText={setAreaAtuacao} />
        <Field label="Experiência (opcional)" value={experiencia} onChangeText={setExperiencia} multiline />
        <Field label="Preço base por 30 minutos (R$)" value={precoBase} onChangeText={setPrecoBase} keyboardType="numeric" />
      </>}
      <Field label="Senha" value={senha} onChangeText={setSenha} secureTextEntry hint="Mínimo de 6 caracteres" />

      {tipo === 'dogwalker' && (
        <Text style={styles.notice}>
          A cidade informada será usada para mostrar seu perfil a tutores cadastrados na mesma cidade.
        </Text>
      )}

      <PrimaryButton title="Criar conta" onPress={handleRegister} loading={loading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, backgroundColor: colors.background, padding: spacing.lg },
  title: { ...typography.title, color: colors.textPrimary, marginBottom: spacing.lg },
  notice: { ...typography.caption, color: colors.textSecondary, marginBottom: spacing.md },
});
