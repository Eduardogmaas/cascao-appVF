import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import RatingStars from './RatingStars';
import { colors, radius, spacing, typography } from '../constants/theme';

function getInitials(nome) {
  return nome.split(' ').slice(0, 2).map((p) => p[0]).join('').toUpperCase();
}

export default function DogWalkerCard({ dogWalker, onPress }) {
  return (
    <Pressable style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]} onPress={onPress}>
      <View style={styles.avatar}>
        <Text style={styles.avatarInitials}>{getInitials(dogWalker.nome)}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.nome}>{dogWalker.nome}</Text>
        <View style={styles.ratingRow}>
          <RatingStars value={dogWalker.notaMedia} />
          <Text style={styles.ratingText}>
            {Number(dogWalker.notaMedia).toFixed(1)} ({Number(dogWalker.totalAvaliacoes || 0)})
          </Text>
        </View>
        <Text style={styles.area}>{dogWalker.areaAtuacao}</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={styles.distancia}>{dogWalker.cidade}</Text>
        <Text style={styles.preco}>a partir de R$ {dogWalker.precoBase}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 52, height: 52, borderRadius: radius.pill,
    backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center',
  },
  avatarInitials: { ...typography.subtitle, color: colors.primary },
  info: { flex: 1, marginLeft: spacing.md },
  nome: { ...typography.subtitle, color: colors.textPrimary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  ratingText: { ...typography.caption, color: colors.textSecondary, marginLeft: 4 },
  area: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  distancia: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  preco: { ...typography.caption, color: colors.textSecondary, marginTop: 2, fontSize: 11 },
});
