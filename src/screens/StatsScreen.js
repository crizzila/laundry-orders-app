import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import EmptyState from '../components/EmptyState';
import StatCard from '../components/StatCard';
import { ORDER_STATUSES } from '../constants/order-status';
import { SERVICES } from '../constants/services';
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

  const byService = SERVICES.map((service) => ({
    ...service,
    total: orders.filter((order) => order.serviceType === service.key).length,
  })).sort((a, b) => b.total - a.total);

  return {
    openCount: openOrders.length,
    readyCount: orders.filter((order) => order.status === 'ready').length,
    dueTodayCount: openOrders.filter((order) => order.dueDate === today).length,
    lateCount: openOrders.filter((order) => describeDueDate(order.dueDate).isLate).length,
    deliveredRevenue: orders.filter((order) => order.status === 'delivered').reduce((sum, order) => sum + order.totalPrice, 0),
    openRevenue: openOrders.reduce((sum, order) => sum + order.totalPrice, 0),
    byStatus,
    topService: byService[0],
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
          <Text style={styles.revenueLabel}>Recebido em pedidos entregues</Text>
          <Text style={styles.revenueValue}>{formatCurrency(summary.deliveredRevenue)}</Text>
        </View>
        <View style={styles.revenueDivider} />
        <View>
          <Text style={styles.revenueLabel}>A receber (em andamento)</Text>
          <Text style={styles.revenueSecondary}>{formatCurrency(summary.openRevenue)}</Text>
        </View>
      </View>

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

      {summary.topService.total > 0 ? (
        <>
          <Text style={styles.sectionTitle}>Serviço mais pedido</Text>
          <View style={[styles.card, styles.topService]}>
            <View style={styles.topIcon}>
              <MaterialCommunityIcons name={summary.topService.icon} size={26} color={colors.white} />
            </View>
            <View style={styles.topTexts}>
              <Text style={styles.topName}>{summary.topService.label}</Text>
              <Text style={styles.topDetail}>
                {summary.topService.total} {summary.topService.total === 1 ? 'pedido' : 'pedidos'} cadastrados
              </Text>
            </View>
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
  topService: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  topIcon: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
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
