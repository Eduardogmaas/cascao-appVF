import React, { useState } from 'react';
import { View, Text, StyleSheet, Switch, ScrollView } from 'react-native';
import PrimaryButton from '../../components/PrimaryButton';
import { showAlert } from '../../utils/alert';
import { colors, spacing, typography, radius } from '../../constants/theme';

const DIAS_SEMANA = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

export default function AvailabilityScreen() {
  const [disponibilidade, setDisponibilidade] = useState({
    Segunda: true, Terça: true, Quarta: true, Quinta: true, Sexta: true, Sábado: false, Domingo: false,
  });

  function toggleDia(dia) {
    setDisponibilidade((prev) => ({ ...prev, [dia]: !prev[dia] }));
  }

  function handleSave() {
    // Com o backend ativo, aqui entra PUT /dogwalkers/availability.
    showAlert('Disponibilidade salva', 'Seus dias disponíveis foram atualizados.');
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: spacing.lg }}>
      <Text style={styles.subtitle}>Selecione os dias em que você está disponível para passeios.</Text>

      {DIAS_SEMANA.map((dia) => (
        <View key={dia} style={styles.row}>
          <Text style={styles.diaLabel}>{dia}</Text>
          <Switch value={disponibilidade[dia]} onValueChange={() => toggleDia(dia)} trackColor={{ true: colors.primary }} />
        </View>
      ))}

      <View style={{ marginTop: spacing.lg }}>
        <PrimaryButton title="Salvar disponibilidade" onPress={handleSave} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  subtitle: { ...typography.caption, color: colors.textSecondary, marginBottom: spacing.md },
  row: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.md,
    borderWidth: 1, borderColor: colors.border, marginBottom: spacing.sm,
  },
  diaLabel: { ...typography.body, color: colors.textPrimary },
});
