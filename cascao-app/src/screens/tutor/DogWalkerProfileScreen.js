import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import RatingStars from '../../components/RatingStars';
import PrimaryButton from '../../components/PrimaryButton';
import { useData } from '../../context/DataContext';
import { colors, radius, spacing, typography } from '../../constants/theme';

export default function DogWalkerProfileScreen({ route, navigation }) {
  const { dogWalkerId } = route.params;
  const { dogwalkers, walks } = useData();
  const dogWalker = dogwalkers.find((d) => d.id === dogWalkerId);

  if (!dogWalker) {
    return (
      <View style={styles.center}>
        <Text>DogWalker não encontrado.</Text>
      </View>
    );
  }

  const avaliacoes = walks.filter((w) => w.dogwalkerId === dogWalkerId && w.avaliacaoTutor);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={styles.nome}>{dogWalker.nome}</Text>

      <View style={styles.ratingRow}>
        <RatingStars value={dogWalker.notaMedia} size={20} />
        <Text style={styles.ratingText}>
          {Number(dogWalker.notaMedia).toFixed(1)} ({Number(dogWalker.totalAvaliacoes || 0)} avaliações)
        </Text>
      </View>

      <Text style={styles.label}>Cidade</Text>
      <Text style={styles.value}>{dogWalker.cidade}</Text>
      <Text style={styles.label}>Área de atuação</Text>
      <Text style={styles.value}>{dogWalker.areaAtuacao}</Text>

      <Text style={styles.label}>Experiência</Text>
      <Text style={styles.value}>{dogWalker.experiencia}</Text>

      <Text style={styles.label}>Valor base</Text>
      <Text style={styles.value}>R$ {Number(dogWalker.precoBase).toFixed(2)} por passeio de 30 min (pagamento combinado direto com o DogWalker)</Text>

      <Text style={[styles.label, { marginTop: spacing.lg }]}>Avaliações recentes</Text>
      {avaliacoes.length === 0 ? (
        <Text style={styles.value}>Ainda sem comentários.</Text>
      ) : (
        avaliacoes.map((w) => (
          <View key={w.id} style={styles.review}>
            <RatingStars value={w.avaliacaoTutor.nota} size={14} />
            {w.avaliacaoTutor.comentario ? <Text style={styles.reviewText}>{w.avaliacaoTutor.comentario}</Text> : null}
            <Text style={styles.reviewAuthor}>— {w.tutorNome}</Text>
          </View>
        ))
      )}

      <View style={{ marginTop: spacing.xl }}>
        <PrimaryButton title="Agendar passeio" onPress={() => navigation.navigate('ScheduleWalk', { dogWalkerId: dogWalker.id })} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  nome: { ...typography.title, color: colors.textPrimary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  ratingText: { ...typography.body, color: colors.textSecondary, marginLeft: spacing.sm },
  label: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.md, fontWeight: '700' },
  value: { ...typography.body, color: colors.textPrimary, marginTop: 4 },
  review: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md, marginTop: spacing.sm },
  reviewText: { ...typography.body, color: colors.textPrimary, marginTop: 6 },
  reviewAuthor: { ...typography.caption, color: colors.textSecondary, marginTop: 4 },
});
