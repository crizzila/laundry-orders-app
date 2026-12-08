import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import EmptyState from '../components/EmptyState';
import InfoRow from '../components/InfoRow';
import PrimaryButton from '../components/PrimaryButton';
import StatusBadge from '../components/StatusBadge';
import StatusTimeline from '../components/StatusTimeline';
import { getNextStatus } from '../constants/order-status';
import { getService, getUnitLabel } from '../constants/services';
import { deleteOrder, getOrderById, updateOrder } from '../storage/order-storage';
import { colors } from '../theme/colors';
import { radius, shadow, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { describeDueDate, formatCurrency, formatDateTime, formatOrderCode, formatPhone, isoDateToBr } from '../utils/format';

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

  async function handleAdvanceStatus() {
    const nextStatus = getNextStatus(order.status);
    if (!nextStatus) return;
    try {
      setIsUpdating(true);
      setOrder(await updateOrder(orderId, { status: nextStatus.key }));
    } catch (error) {
      Alert.alert('Erro ao atualizar', 'Não foi possível mudar o status. Tente novamente.');
    } finally {
      setIsUpdating(false);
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

  const service = getService(order.serviceType);
  const dueDate = describeDueDate(order.dueDate);
  const nextStatus = getNextStatus(order.status);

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

      <View style={styles.card}>
        <InfoRow icon="phone-outline" label="Telefone" value={formatPhone(order.customerPhone)} />
        <InfoRow icon={service.icon} label="Serviço" value={service.label} />
        <InfoRow
          icon="counter"
          label="Quantidade"
          value={`${String(order.quantity).replace('.', ',')} ${getUnitLabel(order.serviceType, order.quantity)} × ${formatCurrency(service.price)}`}
        />
        <InfoRow
          icon="calendar-blank-outline"
          label="Entrega"
          value={`${isoDateToBr(order.dueDate)}${order.status !== 'delivered' ? ` · ${dueDate.text}` : ''}`}
          isLast
        />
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
        <Text style={styles.totalLabel}>Valor total</Text>
        <Text style={styles.totalValue}>{formatCurrency(order.totalPrice)}</Text>
      </View>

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
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.rule,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.brandDeep,
  },
  totalLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.body,
    color: colors.mint,
  },
  totalValue: {
    fontFamily: fonts.displayHeavy,
    fontSize: fontSizes.title,
    color: colors.white,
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
