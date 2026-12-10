import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import DogWalkerCard from '../../components/DogWalkerCard';
import Field from '../../components/Field';
import ChipSelect from '../../components/ChipSelect';
import { useData } from '../../context/DataContext';
import { colors, spacing, typography } from '../../constants/theme';

const ORDENS = [
  { value: 'distancia', label: 'Mais próximos' },
  { value: 'nota', label: 'Melhor avaliados' },
  { value: 'preco', label: 'Menor preço' },
];

export default function HomeScreen({ navigation }) {
  const { dogwalkers } = useData();
  const [busca, setBusca] = useState('');
  const [ordem, setOrdem] = useState('distancia');

  const lista = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const filtrada = dogwalkers.filter(
      (d) => !termo || d.nome.toLowerCase().includes(termo) || d.areaAtuacao.toLowerCase().includes(termo)
    );
    return [...filtrada].sort((a, b) => {
      if (ordem === 'nota') return b.notaMedia - a.notaMedia;
      if (ordem === 'preco') return a.precoBase - b.precoBase;
      return a.distanciaKm - b.distanciaKm;
    });
  }, [dogwalkers, busca, ordem]);

  return (
    <View style={styles.container}>
      <Field placeholder="Buscar por nome ou região" value={busca} onChangeText={setBusca} />
      <ChipSelect options={ORDENS} value={ordem} onChange={setOrdem} />

      <FlatList
        data={lista}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <DogWalkerCard dogWalker={item} onPress={() => navigation.navigate('DogWalkerProfile', { dogWalkerId: item.id })} />
        )}
        ListEmptyComponent={<Text style={styles.empty}>Nenhum DogWalker encontrado.</Text>}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  empty: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xl },
});
