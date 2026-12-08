import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { getStatusInfo } from '../constants/order-status';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';

export default function StatusBadge({ status, large = false }) {
  const info = getStatusInfo(status);

  return (
    <View
      style={[styles.badge, large && styles.badgeLarge, { backgroundColor: info.softColor }]}
      accessibilityLabel={`Status: ${info.label}`}
    >
      <MaterialCommunityIcons name={info.icon} size={large ? 16 : 13} color={info.color} />
      <Text style={[styles.label, large && styles.labelLarge, { color: info.color }]}>{info.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  badgeLarge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.caption,
  },
  labelLarge: {
    fontSize: fontSizes.small,
  },
});
