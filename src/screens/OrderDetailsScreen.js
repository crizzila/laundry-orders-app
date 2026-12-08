import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import EmptyState from '../components/EmptyState';
import InfoRow from '../components/InfoRow';
import ItemPhotos from '../components/ItemPhotos';
import PaymentBadge from '../components/PaymentBadge';
import PixCard from '../components/PixCard';
import PrimaryButton from '../components/PrimaryButton';
import StatusBadge from '../components/StatusBadge';
import StatusTimeline from '../components/StatusTimeline';
import { getNextStatus, getStatusInfo } from '../constants/order-status';
import { PAYMENT_METHODS, getDeliveryType, getPaymentMethod } from '../constants/payment';
import { calculateItemSubtotal, getUnitLabel } from '../constants/services';
import { deleteOrder, getOrderById, updateOrder } from '../storage/order-storage';
import { colors } from '../theme/colors';
import { radius, shadow, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import {
  buildWhatsAppUrl,
  describeDueDate,
  formatCurrency,
  formatDateTime,
  formatOrderCode,
  formatPhone,
  formatQuantity,
  isoDateToBr,
} from '../utils/format';
import { formatDetail } from '../utils/item-details';
import { buildCustomerMessage } from '../utils/order-helpers';

export default function OrderDetailsScreen({ route, navigation }) {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  async function loadOrder() {
    try {
      setOrder(await getOrderById(orderId));
    } catch (error) {
      Alert.alert('Erro ao carregar', 'Não foi possível ler este pedido no aparelho.');
    } finally {
      setIsLoading(false);
    }
  }

  // Recarrega ao voltar da edição, para mostrar o dado atualizado.
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadOrder);
    return unsubscribe;
  }, [navigation, orderId]);

  async function saveChanges(changes, errorMessage) {
    try {
      setIsUpdating(true);
      setOrder(await updateOrder(orderId, changes));
    } catch (error) {
      Alert.alert('Erro ao atualizar', errorMessage);
    } finally {
      setIsUpdating(false);
    }
  }

  function handleAdvanceStatus() {
    const nextStatus = getNextStatus(order.status);
    if (!nextStatus) return;
    saveChanges({ status: nextStatus.key }, 'Não foi possível mudar o status. Tente novamente.');
  }

  function handleReceivePayment(method) {
    Alert.alert('Registrar pagamento?', `${formatCurrency(order.totalPrice)} recebidos via ${method.label}.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Confirmar',
        onPress: () =>
          saveChanges(
            { paymentStatus: 'paid', paymentMethod: method.key, paidAt: new Date().toISOString() },
            'Não foi possível registrar o pagamento.'
          ),
      },
    ]);
  }

  function handleUndoPayment() {
    Alert.alert('Desfazer pagamento?', 'O pedido volta para "A receber".', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Desfazer',
        style: 'destructive',
        onPress: () =>
          saveChanges({ paymentStatus: 'pending', paymentMethod: null, paidAt: null }, 'Não foi possível desfazer o pagamento.'),
      },
    ]);
  }

  async function handleWhatsApp() {
    try {
      await Linking.openURL(buildWhatsAppUrl(order.customerPhone, buildCustomerMessage(order)));
    } catch (error) {
      Alert.alert('WhatsApp indisponível', 'Não foi possível abrir o WhatsApp neste aparelho.');
    }
  }

  async function handleSendPix(message) {
    try {
      await Linking.openURL(buildWhatsAppUrl(order.customerPhone, message));
    } catch (error) {
      Alert.alert('WhatsApp indisponível', 'Não foi possível abrir o WhatsApp neste aparelho.');
    }
  }

  async function confirmDelete() {
    try {
      await deleteOrder(orderId);
      navigation.goBack();
    } catch (error) {
      Alert.alert('Erro ao excluir', 'Não foi possível excluir o pedido. Tente novamente.');
    }
  }

  function handleDelete() {
    Alert.alert(
      'Excluir pedido?',
      `O pedido ${formatOrderCode(order.code)} de ${order.customerName} será apagado deste aparelho.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: confirmDelete },
      ]
    );
  }

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.brand} />
      </View>
    );
  }

  if (!order) {
    return (
      <View style={styles.centered}>
        <EmptyState icon="file-question-outline" title="Pedido não encontrado" message="Ele pode ter sido excluído." />
      </View>
    );
  }

  const dueDate = describeDueDate(order.dueDate);
  const nextStatus = getNextStatus(order.status);
  const delivery = getDeliveryType(order.deliveryType);
  const paymentMethod = getPaymentMethod(order.paymentMethod);
  const isPaid = order.paymentStatus === 'paid';

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View style={styles.heroTexts}>
            <Text style={styles.code}>Pedido {formatOrderCode(order.code)}</Text>
            <Text style={styles.name}>{order.customerName}</Text>
            <Text style={styles.created}>Recebido em {formatDateTime(order.createdAt)}</Text>
          </View>
          <StatusBadge status={order.status} large />
        </View>
        <View style={styles.timeline}>
          <StatusTimeline status={order.status} />
        </View>
      </View>

      <Pressable
        onPress={handleWhatsApp}
        accessibilityRole="button"
        accessibilityLabel={`Avisar ${order.customerName} no WhatsApp`}
        style={({ pressed }) => [styles.whatsButton, pressed && styles.whatsPressed]}
      >
        <MaterialCommunityIcons name="whatsapp" size={24} color={colors.white} />
        <View style={styles.whatsTexts}>
          <Text style={styles.whatsTitle}>Avisar cliente no WhatsApp</Text>
          <Text style={styles.whatsSubtitle}>Mensagem pronta para a etapa "{getStatusInfo(order.status).label}"</Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={22} color={colors.white} />
      </Pressable>

      <View style={styles.card}>
        <InfoRow icon="phone-outline" label="Telefone" value={formatPhone(order.customerPhone)} />
        <InfoRow
          icon={delivery.icon}
          label="Entrega"
          value={order.deliveryType === 'delivery' ? `${delivery.label} · ${order.deliveryAddress}` : delivery.label}
        />
        <InfoRow
          icon="calendar-blank-outline"
          label="Data de entrega"
          value={`${isoDateToBr(order.dueDate)}${order.status !== 'delivered' ? ` · ${dueDate.text}` : ''}`}
          isLast
        />
      </View>

      <Text style={styles.sectionTitle}>Serviços</Text>
      <View style={styles.card}>
        {order.items.map((item, index) => (
          <View key={`${item.serviceKey || item.label}-${index}`} style={[styles.itemRow, index > 0 && styles.itemDivider]}>
            <View style={styles.itemTexts}>
              <Text style={styles.itemName}>{item.label}</Text>
              <Text style={styles.itemDetail}>
                {formatQuantity(item.quantity)} {getUnitLabel(item, item.quantity)} × {formatCurrency(item.unitPrice)}
              </Text>
              {(item.details || []).map((detail) => (
                <View key={detail.id} style={styles.pieceRow}>
                  <MaterialCommunityIcons name="tag-outline" size={14} color={colors.brand} />
                  <Text style={styles.pieceText}>
                    {!item.decimal && detail.quantity ? <Text style={styles.pieceQty}>{detail.quantity}× </Text> : null}
                    {formatDetail(detail)}
                  </Text>
                </View>
              ))}
              {item.photos?.length ? (
                <View style={styles.photosBlock}>
                  <ItemPhotos item={item} photos={item.photos} />
                </View>
              ) : null}
            </View>
            <Text style={styles.itemValue}>{formatCurrency(calculateItemSubtotal(item))}</Text>
          </View>
        ))}
        {order.deliveryFee > 0 ? (
          <View style={[styles.itemRow, styles.itemDivider]}>
            <View style={styles.itemTexts}>
              <Text style={styles.itemName}>Coleta e entrega</Text>
              <Text style={styles.itemDetail}>Taxa fixa</Text>
            </View>
            <Text style={styles.itemValue}>{formatCurrency(order.deliveryFee)}</Text>
          </View>
        ) : null}
      </View>

      {order.notes ? (
        <View style={styles.notesCard}>
          <MaterialCommunityIcons name="note-text-outline" size={20} color={colors.warning} />
          <View style={styles.notesTexts}>
            <Text style={styles.notesTitle}>Observações</Text>
            <Text style={styles.notesText}>{order.notes}</Text>
          </View>
        </View>
      ) : null}

      <View style={styles.totalCard}>
        <View style={styles.totalTop}>
          <View>
            <Text style={styles.totalLabel}>Valor total</Text>
            <Text style={styles.totalValue}>{formatCurrency(order.totalPrice)}</Text>
          </View>
          <PaymentBadge status={order.paymentStatus} />
        </View>
        {isPaid ? (
          <View style={styles.paidRow}>
            <Text style={styles.paidText}>
              Pago{paymentMethod ? ` via ${paymentMethod.label}` : ''}
              {order.paidAt ? ` em ${formatDateTime(order.paidAt)}` : ''}
            </Text>
            <Pressable onPress={handleUndoPayment} accessibilityRole="button" hitSlop={10} disabled={isUpdating}>
              <Text style={styles.undoText}>Desfazer</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.receiveBlock}>
            <Text style={styles.receiveLabel}>Registrar pagamento recebido</Text>
            <View style={styles.methodRow}>
              {PAYMENT_METHODS.map((method) => (
                <Pressable
                  key={method.key}
                  onPress={() => handleReceivePayment(method)}
                  disabled={isUpdating}
                  accessibilityRole="button"
                  accessibilityLabel={`Registrar pagamento via ${method.label}`}
                  style={({ pressed }) => [styles.methodButton, pressed && styles.methodPressed]}
                >
                  <MaterialCommunityIcons name={method.icon} size={18} color={colors.brandDeep} />
                  <Text style={styles.methodText}>{method.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </View>

      {!isPaid ? <PixCard order={order} compact onSendWhatsApp={handleSendPix} /> : null}

      <View style={styles.actions}>
        {nextStatus ? (
          <PrimaryButton
            title={isUpdating ? 'Atualizando...' : `Avançar para "${nextStatus.label}"`}
            icon={nextStatus.icon}
            onPress={handleAdvanceStatus}
            disabled={isUpdating}
          />
        ) : (
          <View style={styles.doneBanner}>
            <MaterialCommunityIcons name="check-all" size={20} color={colors.brandDeep} />
            <Text style={styles.doneText}>Pedido entregue ao cliente</Text>
          </View>
        )}
        <PrimaryButton
          title="Gerar orçamento em PDF"
          icon="file-document-outline"
          variant="secondary"
          onPress={() => navigation.navigate('QuoteForm', { fromOrderId: orderId })}
        />
        <View style={styles.actionRow}>
          <PrimaryButton
            title="Editar"
            icon="pencil-outline"
            variant="secondary"
            style={styles.actionHalf}
            onPress={() => navigation.navigate('OrderForm', { orderId })}
          />
          <PrimaryButton
            title="Excluir"
            icon="trash-can-outline"
            variant="danger"
            style={styles.actionHalf}
            onPress={handleDelete}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl * 2,
    gap: spacing.md,
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.rule,
    ...shadow,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  heroTexts: {
    flex: 1,
  },
  code: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.caption,
    color: colors.brand,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  name: {
    fontFamily: fonts.display,
    fontSize: fontSizes.hero,
    color: colors.ink,
    marginTop: spacing.xs,
  },
  created: {
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
  },
  timeline: {
    marginTop: spacing.lg,
  },
  whatsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 64,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.whatsapp,
  },
  whatsPressed: {
    opacity: 0.85,
  },
  whatsTexts: {
    flex: 1,
  },
  whatsTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.white,
  },
  whatsSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: 'rgba(255, 255, 255, 0.85)',
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle,
    color: colors.brandDeep,
    marginTop: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.rule,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  itemDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  itemTexts: {
    flex: 1,
  },
  itemName: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  itemDetail: {
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
  },
  photosBlock: {
    marginTop: spacing.sm,
  },
  pieceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  pieceText: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.small,
    color: colors.ink,
  },
  pieceQty: {
    fontFamily: fonts.bodyBold,
    color: colors.brand,
  },
  itemValue: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.brandDeep,
  },
  notesCard: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.warningSoft,
  },
  notesTexts: {
    flex: 1,
  },
  notesTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.small,
    color: colors.warning,
  },
  notesText: {
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    color: colors.ink,
    marginTop: spacing.xs,
    lineHeight: 21,
  },
  totalCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.brandDeep,
    gap: spacing.md,
  },
  totalTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.body,
    color: colors.mint,
  },
  totalValue: {
    fontFamily: fonts.displayHeavy,
    fontSize: fontSizes.title + 4,
    color: colors.white,
  },
  paidRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  paidText: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.small,
    color: colors.mint,
  },
  undoText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.small,
    color: colors.white,
    textDecorationLine: 'underline',
  },
  receiveBlock: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
  },
  receiveLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.small,
    color: colors.mint,
  },
  methodRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  methodButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 46,
    borderRadius: radius.md,
    backgroundColor: colors.mint,
  },
  methodPressed: {
    backgroundColor: colors.white,
  },
  methodText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.small,
    color: colors.brandDeep,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionHalf: {
    flex: 1,
  },
  doneBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: 52,
    borderRadius: radius.md,
    backgroundColor: colors.mint,
  },
  doneText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.brandDeep,
  },
});
