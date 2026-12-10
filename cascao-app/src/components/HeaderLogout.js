import React from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { colors, typography } from '../constants/theme';

export default function HeaderLogout() {
  const { user, logout } = useAuth();
  const firstName = user?.nome ? user.nome.split(' ')[0] : '';

  return (
    <View style={styles.row}>
      <Text style={styles.name}>{firstName}</Text>
      <Pressable onPress={logout} style={styles.button}>
        <Ionicons name="log-out-outline" size={20} color={colors.primary} />
        <Text style={styles.text}>Sair</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginRight: 8 },
  name: { ...typography.caption, color: colors.textSecondary, marginRight: 10 },
  button: { flexDirection: 'row', alignItems: 'center' },
  text: { ...typography.caption, color: colors.primary, fontWeight: '700', marginLeft: 2 },
});
