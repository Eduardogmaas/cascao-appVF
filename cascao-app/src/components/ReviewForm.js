import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import StarInput from './StarInput';
import Field from './Field';
import PrimaryButton from './PrimaryButton';
import { showAlert } from '../utils/alert';
import { colors, radius, spacing, typography } from '../constants/theme';

export default function ReviewForm({ titulo, onSubmit }) {
  const [nota, setNota] = useState(0);
  const [comentario, setComentario] = useState('');

  function handleSubmit() {
    if (nota < 1) {
      showAlert('Avaliação', 'Escolha uma nota de 1 a 5 estrelas.');
      return;
    }
    onSubmit(nota, comentario.trim());
  }

  return (
    <View style={styles.box}>
      <Text style={styles.title}>{titulo}</Text>
      <StarInput value={nota} onChange={setNota} />
      <View style={{ height: spacing.md }} />
      <Field placeholder="Comentário (opcional)" value={comentario} onChangeText={setComentario} multiline />
      <PrimaryButton title="Enviar avaliação" small onPress={handleSubmit} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    marginTop: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  title: { ...typography.body, fontWeight: '700', color: colors.textPrimary, marginBottom: spacing.sm },
});
