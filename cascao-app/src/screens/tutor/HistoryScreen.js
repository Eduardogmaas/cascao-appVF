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

export default function HistoryScreen() {
  const { user } = useAuth();
  const { walks, setWalkStatus, submitReview } = useData();
  const [reviewingId, setReviewingId] = useState(null);

  // RF11 — passeios cancelados não aparecem no histórico
  const meus = walks
    .filter((w) => w.tutorId === user.id && w.status !== 'cancelado')
    .sort((a, b) => `${b.data} ${b.horaInicio}`.localeCompare(`${a.data} ${a.horaInicio}`));

  function handleCancel(walk) {
    confirmAction('Cancelar passeio', `Cancelar o passeio com ${walk.dogwalkerNome}?`, async () => { try { await setWalkStatus(walk.id, 'cancelado'); } catch (error) { showAlert('Erro ao cancelar', error.message); } });
  }

  async function handleReview(walk, nota, comentario) {
    try { await submitReview(walk.id, 'tutor', { nota, comentario }); setReviewingId(null); showAlert('Obrigado!', 'Sua avaliação foi enviada.'); }
    catch (error) { showAlert('Não foi possível avaliar', error.message); }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      {meus.length === 0 && <Text style={styles.empty}>Nenhum passeio ainda. Busque um DogWalker e agende!</Text>}

      {meus.map((w) => (
        <View key={w.id} style={styles.card}>
          <Text style={styles.titulo}>{w.dogwalkerNome}</Text>
          <Text style={styles.detalhe}>Cão: {w.caoNome}</Text>
          <Text style={styles.detalhe}>{formatDateBR(w.data)} às {w.horaInicio} • {w.duracao} min</Text>
          <Text style={styles.detalhe}>Local: {w.local}</Text>
          <Text style={styles.valor}>R$ {Number(w.valor).toFixed(2)}</Text>

          <View style={styles.badges}>
            <StatusBadge status={w.status} />
            {w.exclusividade && <Badge label="Exclusivo" color={colors.primary} />}
          </View>

          {(w.status === 'pendente' || w.status === 'aceito') && (
            <View style={{ marginTop: spacing.sm }}>
              <PrimaryButton title="Cancelar passeio" variant="danger" small onPress={() => handleCancel(w)} />
            </View>
          )}

          {w.status === 'realizado' && w.avaliacaoTutor && (
            <View style={styles.minhaAvaliacao}>
              <Text style={styles.detalhe}>Sua avaliação</Text>
              <RatingStars value={w.avaliacaoTutor.nota} size={16} />
              {w.avaliacaoTutor.comentario ? <Text style={styles.comentario}>{w.avaliacaoTutor.comentario}</Text> : null}
            </View>
          )}

          {w.status === 'realizado' && !w.avaliacaoTutor && (
            reviewingId === w.id ? (
              <ReviewForm titulo={`Como foi o passeio com ${w.dogwalkerNome}?`} onSubmit={(n, c) => handleReview(w, n, c)} />
            ) : (
              <View style={{ marginTop: spacing.sm }}>
                <PrimaryButton title="Avaliar DogWalker" small onPress={() => setReviewingId(w.id)} />
              </View>
            )
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  empty: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xl },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border },
  titulo: { ...typography.subtitle, color: colors.textPrimary },
  detalhe: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  valor: { ...typography.body, color: colors.primary, fontWeight: '700', marginTop: 4 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.sm },
  minhaAvaliacao: { marginTop: spacing.sm, padding: spacing.sm, backgroundColor: colors.primarySoft, borderRadius: radius.sm },
  comentario: { ...typography.body, color: colors.textPrimary, marginTop: 4 },
});
