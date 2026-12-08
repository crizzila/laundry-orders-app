import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import StatusBadge from './StatusBadge';
import { getService, getUnitLabel } from '../constants/services';
import { colors } from '../theme/colors';
import { radius, shadow, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { describeDueDate, formatCurrency, formatOrderCode } from '../utils/format';

export default function OrderCard({ order, onPress }) {
  const service = getService(order.serviceType);
  const dueDate = describeDueDate(order.dueDate);
  const isDelivered = order.status === 'delivered';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Pedido ${formatOrderCode(order.code)} de ${order.customerName}`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.iconWrap}>
        <MaterialCommunityIcons name={service.icon} size={24} color={colors.brand} />
      </View>

      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={styles.name} numberOfLines={1}>
            {order.customerName}
          </Text>
          <Text style={styles.price}>{formatCurrency(order.totalPrice)}</Text>
        </View>

        <Text style={styles.meta} numberOfLines={1}>
          {formatOrderCode(order.code)} · {service.label} · {String(order.quantity).replace('.', ',')} {getUnitLabel(order.serviceType, order.quantity)}
        </Text>

        <View style={styles.bottomRow}>
          <StatusBadge status={order.status} />
          {!isDelivered ? (
            <View style={styles.due}>
              <MaterialCommunityIcons
                name="clock-outline"
                size={14}
                color={dueDate.isLate ? colors.danger : colors.inkMuted}
              />
              <Text style={[styles.dueText, dueDate.isLate && styles.dueLate]}>{dueDate.text}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.rule,
    ...shadow,
  },
  cardPressed: {
    backgroundColor: colors.mintSoft,
    transform: [{ scale: 0.99 }],
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle,
    color: colors.ink,
  },
  price: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.brandDeep,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  due: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  dueText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: colors.inkMuted,
  },
  dueLate: {
    color: colors.danger,
    fontFamily: fonts.bodyBold,
  },
});
