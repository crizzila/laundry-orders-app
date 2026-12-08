import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { ORDER_STATUSES } from '../constants/order-status';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';

export default function StatusSelector({ value, onChange }) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {ORDER_STATUSES.map((status) => {
        const selected = status.key === value;
        return (
          <Pressable
            key={status.key}
            onPress={() => onChange(status.key)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={status.label}
            style={[styles.pill, selected && { backgroundColor: status.softColor, borderColor: status.color }]}
          >
            <MaterialCommunityIcons name={status.icon} size={16} color={selected ? status.color : colors.inkMuted} />
            <Text style={[styles.label, selected && { color: status.color }]}>{status.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.rule,
    backgroundColor: colors.surface,
  },
  label: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
  },
});
