import { Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';

export default function FilterChip({ label, count, selected = false, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`Filtrar por ${label}`}
      hitSlop={6}
      style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.chipPressed]}
    >
      <Text style={[styles.label, selected && styles.labelSelected]}>
        {label}
        {typeof count === 'number' ? <Text style={[styles.count, selected && styles.countSelected]}>  {count}</Text> : null}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 38,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
  },
  chipSelected: {
    backgroundColor: colors.white,
    borderColor: colors.white,
  },
  chipPressed: {
    opacity: 0.8,
  },
  label: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.small,
    color: colors.white,
  },
  labelSelected: {
    color: colors.brandDeep,
  },
  count: {
    fontFamily: fonts.body,
    color: colors.mint,
  },
  countSelected: {
    color: colors.inkSoft,
  },
});
