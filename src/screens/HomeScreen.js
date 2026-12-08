import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import EmptyState from '../components/EmptyState';
import FilterChip from '../components/FilterChip';
import FloatingActionButton from '../components/FloatingActionButton';
import OrderCard from '../components/OrderCard';
import { ORDER_STATUSES } from '../constants/order-status';
import { getOrders } from '../storage/order-storage';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { onlyDigits } from '../utils/format';

const ALL_FILTER = 'all';

function matchesSearch(order, search) {
  const term = search.trim().toLowerCase();
  if (!term) return true;
  const digits = onlyDigits(term);
  return (
    order.customerName.toLowerCase().includes(term) ||
    (digits.length > 0 && order.customerPhone.includes(digits)) ||
    (digits.length > 0 && String(order.code) === String(Number(digits)))
  );
}

export default function HomeScreen({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(ALL_FILTER);

  async function loadOrders() {
    try {
      setLoadError(null);
      setOrders(await getOrders());
    } catch (error) {
      setLoadError('Não foi possível carregar os pedidos salvos neste aparelho.');
    } finally {
      setIsLoading(false);
    }
  }

  // Carrega ao abrir a tela e sempre que ela volta a ficar visível
  // (por exemplo, depois de salvar ou excluir um pedido).
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadOrders);
    return unsubscribe;
  }, [navigation]);

  // Lista exibida é calculada a partir do estado, sem criar outro estado para ela.
  const visibleOrders = useMemo(
    () =>
      orders
        .filter((order) => statusFilter === ALL_FILTER || order.status === statusFilter)
        .filter((order) => matchesSearch(order, search))
        .sort((a, b) => b.code - a.code),
    [orders, search, statusFilter]
  );

  const countByStatus = (statusKey) => orders.filter((order) => order.status === statusKey).length;
  const hasFilters = search.trim().length > 0 || statusFilter !== ALL_FILTER;

  function clearFilters() {
    setSearch('');
    setStatusFilter(ALL_FILTER);
  }

  function openNewOrder() {
    navigation.navigate('OrderForm');
  }

  return (
    <View style={styles.screen}>
      <View style={styles.toolbar}>
        <View style={styles.searchBox}>
          <MaterialCommunityIcons name="magnify" size={22} color={colors.inkMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar por cliente, telefone ou nº"
            placeholderTextColor={colors.inkMuted}
            style={styles.searchInput}
            returnKeyType="search"
            accessibilityLabel="Buscar pedidos"
          />
          {search.length > 0 ? (
            <MaterialCommunityIcons
              name="close-circle"
              size={20}
              color={colors.inkMuted}
              onPress={() => setSearch('')}
              accessibilityLabel="Limpar busca"
              accessibilityRole="button"
              style={styles.clearIcon}
            />
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <FilterChip
            label="Todos"
            count={orders.length}
            selected={statusFilter === ALL_FILTER}
            onPress={() => setStatusFilter(ALL_FILTER)}
          />
          {ORDER_STATUSES.map((status) => (
            <FilterChip
              key={status.key}
              label={status.label}
              count={countByStatus(status.key)}
              selected={statusFilter === status.key}
              onPress={() => setStatusFilter(status.key)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={visibleOrders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <OrderCard order={item} onPress={() => navigation.navigate('OrderDetails', { orderId: item.id })} />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          visibleOrders.length > 0 ? (
            <Text style={styles.resultText}>
              {visibleOrders.length} {visibleOrders.length === 1 ? 'pedido' : 'pedidos'}
            </Text>
          ) : null
        }
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator size="large" color={colors.brand} style={styles.loader} />
          ) : loadError ? (
            <EmptyState
              icon="alert-circle-outline"
              title="Algo deu errado"
              message={loadError}
              actionLabel="Tentar de novo"
              onAction={loadOrders}
            />
          ) : hasFilters ? (
            <EmptyState
              icon="magnify"
              title="Nada encontrado"
              message="Nenhum pedido corresponde à busca ou ao filtro escolhido."
              actionLabel="Limpar filtros"
              onAction={clearFilters}
            />
          ) : (
            <EmptyState
              icon="washing-machine"
              title="Nenhum pedido ainda"
              message="Cadastre o primeiro pedido para começar a acompanhar as roupas dos clientes."
              actionLabel="Cadastrar pedido"
              onAction={openNewOrder}
            />
          )
        }
      />

      <FloatingActionButton accessibilityLabel="Cadastrar novo pedido" onPress={openNewOrder} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  toolbar: {
    backgroundColor: colors.brand,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    gap: spacing.md,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 50,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    color: colors.ink,
    paddingVertical: spacing.sm,
  },
  clearIcon: {
    padding: spacing.xs,
  },
  chips: {
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: 110,
    flexGrow: 1,
  },
  resultText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
    marginBottom: spacing.md,
  },
  loader: {
    marginTop: spacing.xxl,
  },
  separator: {
    height: spacing.md,
  },
});
