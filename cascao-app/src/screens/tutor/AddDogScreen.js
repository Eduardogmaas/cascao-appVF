import React, { useState } from 'react';
import { Text, ScrollView, StyleSheet } from 'react-native';
import PrimaryButton from '../../components/PrimaryButton';
import Field from '../../components/Field';
import ChipSelect from '../../components/ChipSelect';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { showAlert } from '../../utils/alert';
import { colors, spacing, typography } from '../../constants/theme';

export default function AddDogScreen({ navigation }) {
  const { user } = useAuth();
  const { addDog } = useData();

  const [nome, setNome] = useState('');
  const [raca, setRaca] = useState('');
  const [porte, setPorte] = useState('Médio');
  const [idade, setIdade] = useState('');
  const [nivelEnergia, setNivelEnergia] = useState('Médio');
  const [saving, setSaving] = useState(false);
  const [restricoes, setRestricoes] = useState('');

  async function handleSave() {
    if (!nome.trim()) return showAlert('Campo obrigatório', 'Informe o nome do cão.');
    if (idade !== '' && (!/^\d{1,2}$/.test(idade))) return showAlert('Idade inválida', 'Informe a idade em anos (número).');

    setSaving(true);
    try {
    await addDog(user.id, {
      nome: nome.trim(),
      raca: raca.trim(),
      porte,
      idade: idade === '' ? '' : Number(idade),
      nivelEnergia,
      restricoes: restricoes.trim(),
    });
    navigation.goBack();
    } catch (error) { showAlert('Erro ao salvar cão', error.message); } finally { setSaving(false); }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Field label="Nome" value={nome} onChangeText={setNome} />
      <Field label="Raça" value={raca} onChangeText={setRaca} placeholder="Ex.: Labrador, vira-lata" />

      <Text style={styles.label}>Porte</Text>
      <ChipSelect options={['Pequeno', 'Médio', 'Grande']} value={porte} onChange={setPorte} />

      <Field label="Idade (anos)" value={idade} onChangeText={setIdade} keyboardType="numeric" />

      <Text style={styles.label}>Nível de energia</Text>
      <ChipSelect options={['Baixo', 'Médio', 'Alto']} value={nivelEnergia} onChange={setNivelEnergia} />

      <Field label="Restrições de saúde ou comportamento (opcional)" value={restricoes} onChangeText={setRestricoes} multiline />

      <PrimaryButton title={saving ? 'Salvando...' : 'Salvar'} onPress={handleSave} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  label: { ...typography.caption, color: colors.textSecondary, fontWeight: '600', marginBottom: 6 },
});
