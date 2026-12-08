import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import StatusBadge from './StatusBadge';
import { PAYMENT_STATUSES } from '../constants/payment';
import { colors } from '../theme/colors';
import { radius, shadow, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { describeDueDate, formatCurrency, formatOrderCode } from '../utils/format';
import { formatDetail } from '../utils/item-details';
import { getOrderIcon, summarizeItems } from '../utils/order-helpers';

export default function OrderCard({ order, onPress }) {
  const dueDate = describeDueDate(order.dueDate);
  const isDelivered = order.status === 'delivered';
  const payment = PAYMENT_STATUSES[order.paymentStatus] || PAYMENT_STATUSES.pending;
  const isDelivery = order.deliveryType === 'delivery';
  const allDetails = order.items.flatMap((item) => item.details || []);
  const detailsPreview = allDetails.slice(0, 2).map(formatDetail).join(' | ');
  const photoCount = order.items.reduce((sum, item) => sum + (item.photos?.length || 0), 0);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Pedido ${formatOrderCode(order.code)} de ${order.customerName}, ${formatCurrency(order.totalPrice)}, ${payment.label}`}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <View style={styles.iconWrap}>
        <MaterialCommunityIcons name={getOrderIcon(order)} size={24} color={colors.brand} />
      </View>

      <View style={styles.body}>
        <View style={styles.topRow}>
          <Text style={styles.name} numberOfLines={1}>
            {order.customerName}
          </Text>
          <Text style={styles.price}>{formatCurrency(order.totalPrice)}</Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={styles.meta} numberOfLines={1}>
            {formatOrderCode(order.code)} · {summarizeItems(order.items)}
          </Text>
          <View style={styles.paymentTag}>
            <MaterialCommunityIcons name={payment.icon} size={13} color={payment.color} />
            <Text style={[styles.paymentText, { color: payment.color }]}>{payment.label}</Text>
          </View>
        </View>

        {detailsPreview ? (
          <View style={styles.detailsRow}>
            <MaterialCommunityIcons name="tag-outline" size={13} color={colors.inkMuted} />
            <Text style={styles.detailsText} numberOfLines={1}>
              {detailsPreview}
              {allDetails.length > 2 ? ` +${allDetails.length - 2}` : ''}
            </Text>
          </View>
        ) : null}

        <View style={styles.bottomRow}>
          <View style={styles.badges}>
            <StatusBadge status={order.status} />
            {isDelivery ? (
              <View style={styles.deliveryTag} accessibilityLabel="Com coleta e entrega">
                <MaterialCommunityIcons name="truck-delivery-outline" size={14} color={colors.info} />
              </View>
            ) : null}
            {photoCount > 0 ? (
              <View style={styles.photoTag} accessibilityLabel={`${photoCount} ${photoCount === 1 ? 'foto' : 'fotos'}`}>
                <MaterialCommunityIcons name="camera-outline" size={14} color={colors.brand} />
                <Text style={styles.photoTagText}>{photoCount}</Text>
              </View>
            ) : null}
          </View>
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
  photoTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.mint,
  },
  photoTagText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.caption,
    color: colors.brand,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  detailsText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.inkSoft,
  },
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
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  meta: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
  },
  paymentTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  paymentText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.caption,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  deliveryTag: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.infoSoft,
    alignItems: 'center',
    justifyContent: 'center',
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
