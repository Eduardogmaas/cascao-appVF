import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import DogCard from '../../components/DogCard';
import PrimaryButton from '../../components/PrimaryButton';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { confirmAction, showAlert } from '../../utils/alert';
import { colors, spacing, typography } from '../../constants/theme';

export default function MyDogsScreen({ navigation }) {
  const { user } = useAuth();
  const { dogs, removeDog } = useData();
  const meus = dogs.filter((d) => d.tutorId === user.id);\n\n  async function handleRemove(id) {\n    try { await removeDog(id); } catch (error) { showAlert('Não foi possível remover o cão', error.message); }\n  }

  return (
    <View style={styles.container}>
      <FlatList
        data={meus}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <DogCard
            cao={item}
            onRemove={() => confirmAction('Remover cão', `Remover ${item.nome} da sua lista?`, () => handleRemove(item.id))}
          />
        )}
        ListEmptyComponent={<Text style={styles.empty}>Você ainda não cadastrou nenhum cão.</Text>}
        contentContainerStyle={{ paddingBottom: spacing.lg }}
        style={{ flex: 1 }}
      />
      <PrimaryButton title="+ Cadastrar novo cão" onPress={() => navigation.navigate('AddDog')} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.lg },
  empty: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xl },
});
