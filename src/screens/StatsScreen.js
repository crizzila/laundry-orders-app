import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import EmptyState from '../components/EmptyState';
import StatCard from '../components/StatCard';
import { ORDER_STATUSES } from '../constants/order-status';
import { PAYMENT_METHODS } from '../constants/payment';
import { getService } from '../constants/services';
import { getOrders } from '../storage/order-storage';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { describeDueDate, formatCurrency, todayIso } from '../utils/format';

function buildSummary(orders) {
  const today = todayIso();
  const openOrders = orders.filter((order) => order.status !== 'delivered');

  const byStatus = ORDER_STATUSES.map((status) => ({
    ...status,
    total: orders.filter((order) => order.status === status.key).length,
  }));

  // Quantos pedidos usaram cada serviço (um pedido pode ter vários).
  const serviceCount = new Map();
  orders.forEach((order) => {
    order.items.forEach((item) => {
      const key = item.serviceKey || item.label;
      const current = serviceCount.get(key) || { key, label: item.label, icon: getService(item.serviceKey)?.icon, total: 0 };
      current.total += 1;
      serviceCount.set(key, current);
    });
  });
  const topServices = Array.from(serviceCount.values())
    .sort((a, b) => b.total - a.total)
    .slice(0, 3);

  const paidOrders = orders.filter((order) => order.paymentStatus === 'paid');
  const byPaymentMethod = PAYMENT_METHODS.map((method) => ({
    ...method,
    total: paidOrders.filter((order) => order.paymentMethod === method.key).reduce((sum, order) => sum + order.totalPrice, 0),
  }));

  return {
    openCount: openOrders.length,
    readyCount: orders.filter((order) => order.status === 'ready').length,
    dueTodayCount: openOrders.filter((order) => order.dueDate === today).length,
    lateCount: openOrders.filter((order) => describeDueDate(order.dueDate).isLate).length,
    receivedRevenue: paidOrders.reduce((sum, order) => sum + order.totalPrice, 0),
    pendingRevenue: orders.filter((order) => order.paymentStatus !== 'paid').reduce((sum, order) => sum + order.totalPrice, 0),
    deliveryCount: openOrders.filter((order) => order.deliveryType === 'delivery').length,
    byStatus,
    byPaymentMethod,
    topServices,
  };
}

export default function StatsScreen({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      try {
        setOrders(await getOrders());
      } catch (error) {
        Alert.alert('Erro ao carregar', 'Não foi possível ler os pedidos salvos.');
      } finally {
        setIsLoading(false);
      }
    }

    const unsubscribe = navigation.addListener('focus', loadOrders);
    return unsubscribe;
  }, [navigation]);

  const summary = useMemo(() => buildSummary(orders), [orders]);
  const biggestStatus = Math.max(1, ...summary.byStatus.map((status) => status.total));

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.brand} />
      </View>
    );
  }

  if (orders.length === 0) {
    return (
      <View style={styles.centered}>
        <EmptyState
          icon="chart-box-outline"
          title="Sem números por enquanto"
          message="O resumo aparece aqui assim que o primeiro pedido for cadastrado."
          actionLabel="Cadastrar pedido"
          onAction={() => navigation.navigate('OrderForm')}
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.row}>
        <StatCard icon="progress-clock" label="Pedidos em andamento" value={summary.openCount} />
        <StatCard
          icon="check-circle"
          label="Prontos para retirar"
          value={summary.readyCount}
          color={colors.brandBright}
          softColor={colors.mint}
        />
      </View>
      <View style={styles.row}>
        <StatCard
          icon="calendar-today"
          label="Entregas para hoje"
          value={summary.dueTodayCount}
          color={colors.info}
          softColor={colors.infoSoft}
        />
        <StatCard
          icon="clock-alert-outline"
          label="Pedidos atrasados"
          value={summary.lateCount}
          color={colors.danger}
          softColor={colors.dangerSoft}
        />
      </View>

      <View style={styles.revenueCard}>
        <View>
          <Text style={styles.revenueLabel}>Já recebido</Text>
          <Text style={styles.revenueValue}>{formatCurrency(summary.receivedRevenue)}</Text>
        </View>
        <View style={styles.revenueDivider} />
        <View>
          <Text style={styles.revenueLabel}>A receber</Text>
          <Text style={styles.revenueSecondary}>{formatCurrency(summary.pendingRevenue)}</Text>
        </View>
      </View>

      <View style={styles.methodsRow}>
        {summary.byPaymentMethod.map((method) => (
          <View key={method.key} style={styles.methodCard} accessibilityLabel={`${method.label}: ${formatCurrency(method.total)}`}>
            <MaterialCommunityIcons name={method.icon} size={20} color={colors.brand} />
            <Text style={styles.methodLabel}>{method.label}</Text>
            <Text style={styles.methodValue} numberOfLines={1} adjustsFontSizeToFit>
              {formatCurrency(method.total)}
            </Text>
          </View>
        ))}
      </View>

      {summary.deliveryCount > 0 ? (
        <View style={styles.deliveryBanner}>
          <MaterialCommunityIcons name="truck-delivery-outline" size={22} color={colors.info} />
          <Text style={styles.deliveryText}>
            {summary.deliveryCount} {summary.deliveryCount === 1 ? 'pedido em andamento tem' : 'pedidos em andamento têm'} coleta e entrega
          </Text>
        </View>
      ) : null}

      <Text style={styles.sectionTitle}>Pedidos por etapa</Text>
      <View style={styles.card}>
        {summary.byStatus.map((status) => (
          <View key={status.key} style={styles.barRow}>
            <View style={styles.barLabel}>
              <MaterialCommunityIcons name={status.icon} size={16} color={status.color} />
              <Text style={styles.barText}>{status.label}</Text>
            </View>
            <View style={styles.barTrack}>
              <View
                style={[styles.barFill, { width: `${(status.total / biggestStatus) * 100}%`, backgroundColor: status.color }]}
              />
            </View>
            <Text style={styles.barCount}>{status.total}</Text>
          </View>
        ))}
      </View>

      {summary.topServices.length > 0 ? (
        <>
          <Text style={styles.sectionTitle}>Serviços mais pedidos</Text>
          <View style={styles.card}>
            {summary.topServices.map((service, index) => (
              <View key={service.key} style={styles.topService}>
                <View style={[styles.topIcon, index > 0 && styles.topIconSecondary]}>
                  <MaterialCommunityIcons
                    name={service.icon || 'tshirt-crew-outline'}
                    size={24}
                    color={index === 0 ? colors.white : colors.brand}
                  />
                </View>
                <View style={styles.topTexts}>
                  <Text style={styles.topName}>
                    {index + 1}º · {service.label}
                  </Text>
                  <Text style={styles.topDetail}>
                    em {service.total} {service.total === 1 ? 'pedido' : 'pedidos'}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </>
      ) : null}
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
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  revenueCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.brandDeep,
  },
  revenueDivider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  revenueLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: colors.mint,
    maxWidth: 140,
  },
  revenueValue: {
    fontFamily: fonts.displayHeavy,
    fontSize: fontSizes.title,
    color: colors.white,
    marginTop: spacing.xs,
  },
  revenueSecondary: {
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle + 1,
    color: colors.white,
    marginTop: spacing.xs,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle,
    color: colors.brandDeep,
    marginTop: spacing.sm,
  },
  card: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.rule,
    gap: spacing.md,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  barLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    width: 92,
  },
  barText: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.small,
    color: colors.ink,
  },
  barTrack: {
    flex: 1,
    height: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.mintSoft,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  barCount: {
    width: 28,
    textAlign: 'right',
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.small,
    color: colors.ink,
  },
  methodsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  methodCard: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.rule,
    gap: 2,
  },
  methodLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: colors.inkSoft,
  },
  methodValue: {
    fontFamily: fonts.display,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  deliveryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.infoSoft,
  },
  deliveryText: {
    flex: 1,
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.small,
    color: colors.info,
  },
  topService: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  topIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topIconSecondary: {
    backgroundColor: colors.mint,
  },
  topTexts: {
    flex: 1,
  },
  topName: {
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle,
    color: colors.ink,
  },
  topDetail: {
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
  },
});
