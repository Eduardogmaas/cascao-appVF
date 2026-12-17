import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import RatingStars from '../../components/RatingStars';
import PrimaryButton from '../../components/PrimaryButton';
import { useData } from '../../context/DataContext';
import { colors, radius, spacing, typography } from '../../constants/theme';

export default function DogWalkerProfileScreen({ route, navigation }) {
  const { dogWalkerId } = route.params;
  const { dogwalkers } = useData();
  const dogWalker = dogwalkers.find((item) => item.id === dogWalkerId);

  if (!dogWalker) {
    return <View style={styles.center}><Text>DogWalker não encontrado.</Text></View>;
  }

  const avaliacoes = dogWalker.avaliacoes || [];

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={styles.nome}>{dogWalker.nome}</Text>
      <View style={styles.ratingRow}>
        <RatingStars value={dogWalker.notaMedia} size={20} />
        <Text style={styles.ratingText}>{Number(dogWalker.notaMedia).toFixed(1)} ({Number(dogWalker.totalAvaliacoes || 0)} avaliações)</Text>
      </View>

      <Text style={styles.label}>Cidade</Text>
      <Text style={styles.value}>{dogWalker.cidade}</Text>
      <Text style={styles.label}>Área de atuação</Text>
      <Text style={styles.value}>{dogWalker.areaAtuacao}</Text>
      <Text style={styles.label}>Experiência</Text>
      <Text style={styles.value}>{dogWalker.experiencia}</Text>
      <Text style={styles.label}>Valor base</Text>
      <Text style={styles.value}>R$ {Number(dogWalker.precoBase).toFixed(2)} por passeio de 30 min (pagamento combinado diretamente com o DogWalker)</Text>

      <Text style={[styles.label, { marginTop: spacing.lg }]}>Avaliações recentes</Text>
      {avaliacoes.length === 0 ? (
        <Text style={styles.value}>Ainda sem comentários.</Text>
      ) : avaliacoes.map((review) => (
        <View key={review.id} style={styles.review}>
          <RatingStars value={review.nota} size={14} />
          {review.comentario ? <Text style={styles.reviewText}>{review.comentario}</Text> : <Text style={styles.reviewText}>Sem comentário.</Text>}
        </View>
      ))}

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
});
