import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import PrimaryButton from './PrimaryButton';
import { colors, radius, spacing, typography } from '../constants/theme';

export default function DogCard({ cao, onRemove }) {
  return (
    <View style={styles.card}>
      <Text style={styles.nome}>🐶 {cao.nome}</Text>
      <Text style={styles.detalhe}>
        {[cao.raca, cao.porte && `Porte ${cao.porte}`, cao.idade !== '' && cao.idade != null && `${cao.idade} anos`]
          .filter(Boolean)
          .join(' • ')}
      </Text>
      {cao.nivelEnergia ? <Text style={styles.detalhe}>Energia: {cao.nivelEnergia}</Text> : null}
      {cao.restricoes ? <Text style={styles.restricao}>⚠ {cao.restricoes}</Text> : null}
      {onRemove ? (
        <View style={{ marginTop: spacing.sm }}>
          <PrimaryButton title="Remover" variant="danger" small onPress={onRemove} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  nome: { ...typography.subtitle, color: colors.textPrimary },
  detalhe: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  restricao: { ...typography.caption, color: colors.warning, marginTop: 4 },
});
