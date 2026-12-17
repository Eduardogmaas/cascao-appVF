import React, { useState } from 'react';
import { View, Text, Switch, StyleSheet, ScrollView } from 'react-native';
import PrimaryButton from '../../components/PrimaryButton';
import Field from '../../components/Field';
import ChipSelect from '../../components/ChipSelect';
import { useAuth } from '../../context/AuthContext';
import { useData, ADICIONAL_EXCLUSIVIDADE } from '../../context/DataContext';
import { showAlert } from '../../utils/alert';
import { tomorrowISO, todayISO, isValidDateISO, isValidTime } from '../../utils/date';
import { colors, spacing, typography, radius } from '../../constants/theme';

const DURACOES = [
  { value: 30, label: '30 min' },
  { value: 45, label: '45 min' },
  { value: 60, label: '60 min' },
];

export default function ScheduleWalkScreen({ route, navigation }) {
  const { dogWalkerId } = route.params;
  const { user } = useAuth();
  const { dogwalkers, dogs, requestWalk } = useData();

  const dogWalker = dogwalkers.find((d) => d.id === dogWalkerId);
  const meusCaes = dogs.filter((d) => d.tutorId === user.id);

  const [caoId, setCaoId] = useState(meusCaes[0]?.id ?? null);
  const [data, setData] = useState(tomorrowISO());
  const [horaInicio, setHoraInicio] = useState('08:00');
  const [duracao, setDuracao] = useState(30);
  const [local, setLocal] = useState('');
  const [exclusividade, setExclusividade] = useState(false);
  const [sending, setSending] = useState(false);

  if (!dogWalker) return null;

  if (meusCaes.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Para agendar um passeio, cadastre primeiro o seu cão.</Text>
        <PrimaryButton title="Cadastrar meu cão" onPress={() => navigation.navigate('Cães', { screen: 'AddDog' })} />
      </View>
    );
  }

  const valorBase = Number(((dogWalker.precoBase * duracao) / 30).toFixed(2));
  const valorTotal = valorBase + (exclusividade ? ADICIONAL_EXCLUSIVIDADE : 0);

  async function handleConfirm() {
    if (!caoId) return showAlert('Selecione o cão', 'Escolha qual cão vai passear.');
    if (!isValidDateISO(data)) return showAlert('Data inválida', 'Use o formato AAAA-MM-DD, por exemplo 2026-11-05.');
    if (data < todayISO()) return showAlert('Data inválida', 'A data do passeio não pode estar no passado.');
    if (!isValidTime(horaInicio)) return showAlert('Horário inválido', 'Use o formato HH:MM, por exemplo 08:30.');
    if (!local.trim()) return showAlert('Local obrigatório', 'Informe o local de encontro.');

    setSending(true);
    try {
    await requestWalk(user, {
      dogwalkerId: dogWalkerId, caoId, data, horaInicio, duracao,
      local: local.trim(), exclusividade, valor: valorTotal,
    });
    showAlert('Solicitação enviada!', `Aguardando a confirmação de ${dogWalker.nome}.`);
    navigation.popToTop();
    navigation.navigate('Passeios');
    } catch (error) { showAlert('Não foi possível solicitar', error.message); } finally { setSending(false); }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={styles.subtitle}>Passeio com {dogWalker.nome}</Text>

      <Text style={styles.label}>Qual cão vai passear?</Text>
      <ChipSelect options={meusCaes.map((c) => ({ value: c.id, label: c.nome }))} value={caoId} onChange={setCaoId} />

      <Field label="Data (AAAA-MM-DD)" value={data} onChangeText={setData} placeholder="2026-11-05" />
      <Field label="Horário de início (HH:MM)" value={horaInicio} onChangeText={setHoraInicio} placeholder="08:00" />

      <Text style={styles.label}>Duração</Text>
      <ChipSelect options={DURACOES} value={duracao} onChange={setDuracao} />

      <View style={{ height: spacing.sm }} />
      <Field label="Local de encontro" value={local} onChangeText={setLocal} placeholder="Endereço ou ponto de referência" />

      <View style={styles.exclusividadeRow}>
        <View style={{ flex: 1, paddingRight: spacing.sm }}>
          <Text style={styles.exclTitle}>Passeio exclusivo</Text>
          <Text style={styles.caption}>
            Você paga +R$ {ADICIONAL_EXCLUSIVIDADE} para o DogWalker se dedicar só ao seu cão neste horário. Sem exclusividade, ele pode aceitar outros passeios no mesmo horário.
          </Text>
        </View>
        <Switch value={exclusividade} onValueChange={setExclusividade} trackColor={{ true: colors.primary }} />
      </View>

      <Text style={styles.valor}>Valor estimado: R$ {valorTotal.toFixed(2)}</Text>
      <Text style={styles.caption}>O pagamento é combinado diretamente com o DogWalker, fora do app.</Text>

      <View style={{ marginTop: spacing.lg }}>
        <PrimaryButton title={sending ? 'Enviando...' : 'Confirmar solicitação'} onPress={handleConfirm} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  empty: { flex: 1, padding: spacing.lg, justifyContent: 'center', backgroundColor: colors.background },
  emptyText: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.lg },
  subtitle: { ...typography.subtitle, color: colors.textPrimary, marginBottom: spacing.md },
  label: { ...typography.caption, color: colors.textSecondary, fontWeight: '600', marginBottom: 6 },
  caption: { ...typography.caption, color: colors.textSecondary },
  exclusividadeRow: {
    flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm,
    backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border,
  },
  exclTitle: { ...typography.body, fontWeight: '700', color: colors.textPrimary, marginBottom: 2 },
  valor: { ...typography.subtitle, color: colors.primary, marginTop: spacing.lg },
});
