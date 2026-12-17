import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import StatusBadge, { Badge } from '../../components/StatusBadge';
import PrimaryButton from '../../components/PrimaryButton';
import ReviewForm from '../../components/ReviewForm';
import RatingStars from '../../components/RatingStars';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { confirmAction, showAlert } from '../../utils/alert';
import { formatDateBR } from '../../utils/date';
import { colors, radius, spacing, typography } from '../../constants/theme';

const GRUPOS = [
  { status: 'em_andamento', titulo: 'Em andamento' },
  { status: 'aceito', titulo: 'Confirmados' },
  { status: 'realizado', titulo: 'Realizados' },
  { status: 'recusado', titulo: 'Solicitações recusadas' },
];

export default function DogWalkerWalksScreen() {
  const { user } = useAuth();
  const { walks, setWalkStatus, submitReview } = useData();
  const [reviewingId, setReviewingId] = useState(null);

  const meus = walks.filter((w) => w.dogwalkerId === user.id);

  async function handleReview(walk, nota, comentario) {
    try { await submitReview(walk.id, 'dogwalker', { nota, comentario }); setReviewingId(null); showAlert('Obrigado!', 'Sua avaliação do tutor foi enviada.'); }
    catch (error) { showAlert('Não foi possível avaliar', error.message); }
  }

  function renderActions(w) {
    if (w.status === 'aceito') {
      return (
        <View style={styles.actions}>
          <View style={{ flex: 1, marginRight: spacing.sm }}>
            <PrimaryButton
              title="Cancelar" variant="danger" small
              onPress={() => confirmAction('Cancelar passeio', `Cancelar o passeio com ${w.tutorNome}?`, async () => { try { await setWalkStatus(w.id, 'cancelado'); } catch (error) { showAlert('Erro ao cancelar', error.message); } })}
            />
          </View>
          <View style={{ flex: 1 }}>
            <PrimaryButton title="Iniciar passeio" small onPress={async () => { try { await setWalkStatus(w.id, 'em_andamento'); } catch (error) { showAlert('Erro ao iniciar', error.message); } }} />
          </View>
        </View>
      );
    }
    if (w.status === 'em_andamento') {
      return (
        <View style={{ marginTop: spacing.sm }}>
          <PrimaryButton title="Finalizar passeio" small onPress={async () => { try { await setWalkStatus(w.id, 'realizado'); } catch (error) { showAlert('Erro ao finalizar', error.message); } }} />
        </View>
      );
    }
    if (w.status === 'realizado') {
      return (
        <View>
          {w.avaliacaoTutor && (
            <View style={styles.avaliacao}>
              <Text style={styles.detalhe}>Avaliação recebida</Text>
              <RatingStars value={w.avaliacaoTutor.nota} size={16} />
              {w.avaliacaoTutor.comentario ? <Text style={styles.comentario}>{w.avaliacaoTutor.comentario}</Text> : null}
            </View>
          )}
          {w.avaliacaoDogwalker ? (
            <Text style={[styles.detalhe, { marginTop: spacing.sm }]}>Você avaliou o tutor com {w.avaliacaoDogwalker.nota} ★</Text>
          ) : reviewingId === w.id ? (
            <ReviewForm titulo={`Como foi o passeio com ${w.tutorNome}?`} onSubmit={(n, c) => handleReview(w, n, c)} />
          ) : (
            <View style={{ marginTop: spacing.sm }}>
              <PrimaryButton title="Avaliar tutor" variant="outline" small onPress={() => setReviewingId(w.id)} />
            </View>
          )}
        </View>
      );
    }
    return null;
  }

  const vazio = !meus.some((w) => GRUPOS.some((g) => g.status === w.status));

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      {vazio && <Text style={styles.empty}>Nenhum passeio confirmado ou realizado ainda.</Text>}

      {GRUPOS.map((g) => {
        const lista = meus.filter((w) => w.status === g.status);
        if (lista.length === 0) return null;
        return (
          <View key={g.status}>
            <Text style={styles.grupo}>{g.titulo}</Text>
            {lista.map((w) => (
              <View key={w.id} style={styles.card}>
                <Text style={styles.titulo}>{w.tutorNome} • {w.caoNome}</Text>
                <Text style={styles.detalhe}>{formatDateBR(w.data)} às {w.horaInicio} • {w.duracao} min</Text>
                <Text style={styles.detalhe}>Local: {w.local}</Text>
                <Text style={styles.valor}>R$ {Number(w.valor).toFixed(2)}</Text>
                <View style={styles.badges}>
                  <StatusBadge status={w.status} />
                  {w.exclusividade && <Badge label="Exclusivo" color={colors.primary} />}
                </View>
                {renderActions(w)}
              </View>
            ))}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  empty: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xl },
  grupo: { ...typography.subtitle, color: colors.textPrimary, marginBottom: spacing.sm, marginTop: spacing.sm },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border },
  titulo: { ...typography.subtitle, color: colors.textPrimary },
  detalhe: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  valor: { ...typography.body, color: colors.primary, fontWeight: '700', marginTop: 4 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.sm },
  actions: { flexDirection: 'row', marginTop: spacing.sm },
  avaliacao: { marginTop: spacing.sm, padding: spacing.sm, backgroundColor: colors.primarySoft, borderRadius: radius.sm },
  comentario: { ...typography.body, color: colors.textPrimary, marginTop: 4 },
});
