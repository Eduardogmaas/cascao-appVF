import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import PrimaryButton from '../../components/PrimaryButton';
import { Badge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { showAlert } from '../../utils/alert';
import { formatDateBR } from '../../utils/date';
import { colors, radius, spacing, typography } from '../../constants/theme';

export default function RequestsScreen() {
  const { user } = useAuth();
  const { walks, setWalkStatus } = useData();

  const pendentes = walks.filter((w) => w.dogwalkerId === user.id && w.status === 'pendente');

  // RN05 — o DogWalker pode aceitar passeios no mesmo horário, a escolha é dele.
  function conflitosCom(walk) {
    const inicio = Date.parse(`${walk.data}T${walk.horaInicio}:00`);
    const fim = inicio + Number(walk.duracao) * 60000;
    return walks.filter((w) => {
      if (w.id === walk.id || w.dogwalkerId !== user.id || !['aceito', 'em_andamento'].includes(w.status)) return false;
      const outroInicio = Date.parse(`${w.data}T${w.horaInicio}:00`);
      const outroFim = outroInicio + Number(w.duracao) * 60000;
      return Number.isFinite(inicio) && Number.isFinite(outroInicio) && inicio < outroFim && outroInicio < fim;
    });
  }

  async function respond(walk, aceitar) {
    try {
      await setWalkStatus(walk.id, aceitar ? 'aceito' : 'recusado');
      showAlert(aceitar ? 'Passeio aceito!' : 'Passeio recusado', aceitar ? 'A solicitação foi atualizada.' : undefined);
    } catch (error) { showAlert('Não foi possível responder', error.message); }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      {pendentes.length === 0 && <Text style={styles.empty}>Nenhuma solicitação no momento.</Text>}

      {pendentes.map((w) => {
        const conflitos = conflitosCom(w);
        const temExclusivoConfirmado = conflitos.some((c) => c.exclusividade);
        const bloqueadoPorExclusividade = w.exclusividade || temExclusivoConfirmado;
        return (
          <View key={w.id} style={styles.card}>
            <Text style={styles.tutor}>{w.tutorNome} • {w.caoNome}</Text>
            <Text style={styles.detalhe}>
              {[w.caoPorte && `Porte ${w.caoPorte}`, w.caoEnergia && `Energia ${w.caoEnergia}`].filter(Boolean).join(' • ')}
            </Text>
            {w.caoRestricoes ? <Text style={styles.restricao}>⚠ {w.caoRestricoes}</Text> : null}
            <Text style={styles.detalhe}>{formatDateBR(w.data)} às {w.horaInicio} • {w.duracao} min</Text>
            <Text style={styles.detalhe}>Local: {w.local}</Text>

            <View style={styles.valorRow}>
              <Text style={styles.valor}>R$ {Number(w.valor).toFixed(2)}</Text>
              {w.exclusividade && <Badge label="Exclusivo" color={colors.primary} />}
            </View>

            {w.exclusividade && (
              <Text style={styles.aviso}>
                O tutor pagou a mais pela exclusividade: ao aceitar, evite outros passeios nesse horário.
              </Text>
            )}
            {conflitos.length > 0 && (
              <Text style={styles.conflito}>
                {temExclusivoConfirmado
                  ? (w.exclusividade ? '⚠ Este pedido exclusivo conflita com outro passeio confirmado.' : '⚠ Já existe um passeio exclusivo confirmado neste horário.')
                  : `Você já tem ${conflitos.length} passeio(s) confirmado(s) neste horário (permitido, a decisão é sua).`}
              </Text>
            )}

            <View style={styles.actions}>
              <View style={{ flex: 1, marginRight: spacing.sm }}>
                <PrimaryButton title="Recusar" variant="outline" small onPress={() => respond(w, false)} />
              </View>
              <View style={{ flex: 1 }}>
                <PrimaryButton title="Aceitar" small disabled={conflitos.length > 0 && bloqueadoPorExclusividade} onPress={() => respond(w, true)} />
              </View>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  empty: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xl },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border },
  tutor: { ...typography.subtitle, color: colors.textPrimary },
  detalhe: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  restricao: { ...typography.caption, color: colors.warning, marginTop: 2 },
  valorRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  valor: { ...typography.body, color: colors.primary, fontWeight: '700', marginRight: spacing.sm },
  aviso: { ...typography.caption, color: colors.textSecondary, marginTop: 4 },
  conflito: { ...typography.caption, color: colors.warning, marginTop: 6, fontWeight: '600' },
  actions: { flexDirection: 'row', marginTop: spacing.md },
});
