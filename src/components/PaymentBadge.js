import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { PAYMENT_STATUSES } from '../constants/payment';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';

export default function PaymentBadge({ status }) {
  const info = PAYMENT_STATUSES[status] || PAYMENT_STATUSES.pending;

  return (
    <View style={[styles.badge, { backgroundColor: info.softColor }]} accessibilityLabel={`Pagamento: ${info.label}`}>
      <MaterialCommunityIcons name={info.icon} size={13} color={info.color} />
      <Text style={[styles.label, { color: info.color }]}>{info.label}</Text>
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
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.caption,
  },
});
