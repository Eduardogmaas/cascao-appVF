import React from 'react';
import { Text, StyleSheet, View } from 'react-native';
import { STATUS_COLOR, STATUS_LABEL } from '../constants/status';
import { colors, radius, typography } from '../constants/theme';

export function Badge({ label, color = colors.primary }) {
  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

export default function StatusBadge({ status }) {
  return <Badge label={STATUS_LABEL[status] ?? status} color={STATUS_COLOR[status] ?? colors.textSecondary} />;
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingVertical: 2,
    paddingHorizontal: 10,
    marginRight: 6,
  },
  text: { ...typography.caption, fontWeight: '700' },
});
