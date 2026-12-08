import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import EmptyState from '../components/EmptyState';
import { getOrders } from '../storage/order-storage';
import { colors } from '../theme/colors';
import { radius, shadow, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { formatCurrency, formatDateTime, formatPhone, onlyDigits } from '../utils/format';
import { buildClients } from '../utils/order-helpers';

function initials(name) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

export default function ClientsScreen({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [search, setSearch] = useState('');

  async function loadOrders() {
    try {
      setLoadError(null);
      setOrders(await getOrders());
    } catch (error) {
      setLoadError('Não foi possível carregar os clientes.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadOrders);
    return unsubscribe;
  }, [navigation]);

  const clients = useMemo(() => buildClients(orders), [orders]);

  const visibleClients = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return clients;
    const digits = onlyDigits(term);
    return clients.filter(
      (client) => client.name.toLowerCase().includes(term) || (digits.length > 0 && client.phone.includes(digits))
    );
  }, [clients, search]);

  return (
    <View style={styles.screen}>
      <View style={styles.toolbar}>
        <View style={styles.searchBox}>
          <MaterialCommunityIcons name="magnify" size={22} color={colors.inkMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar por nome ou telefone"
            placeholderTextColor={colors.inkMuted}
            style={styles.searchInput}
            returnKeyType="search"
            accessibilityLabel="Buscar clientes"
          />
        </View>
      </View>

      <FlatList
        data={visibleClients}
        keyExtractor={(item) => item.key}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          visibleClients.length > 0 ? (
            <Text style={styles.resultText}>
              {visibleClients.length} {visibleClients.length === 1 ? 'cliente' : 'clientes'}
            </Text>
          ) : null
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => navigation.navigate('ClientDetails', { clientKey: item.key })}
            accessibilityRole="button"
            accessibilityLabel={`${item.name}, ${item.orders.length} pedidos, ${formatCurrency(item.totalSpent)} no total`}
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials(item.name)}</Text>
            </View>
            <View style={styles.body}>
              <Text style={styles.name} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.meta}>{item.phone ? formatPhone(item.phone) : 'Sem telefone'}</Text>
              <Text style={styles.meta}>
                {item.orders.length} {item.orders.length === 1 ? 'pedido' : 'pedidos'} · último em {formatDateTime(item.lastOrderAt)}
              </Text>
            </View>
            <View style={styles.right}>
              <Text style={styles.total}>{formatCurrency(item.totalSpent)}</Text>
              {item.openCount > 0 ? (
                <View style={styles.openTag}>
                  <Text style={styles.openText}>{item.openCount} em aberto</Text>
                </View>
              ) : null}
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator size="large" color={colors.brand} style={styles.loader} />
          ) : loadError ? (
            <EmptyState icon="alert-circle-outline" title="Algo deu errado" message={loadError} actionLabel="Tentar de novo" onAction={loadOrders} />
          ) : search ? (
            <EmptyState icon="account-search-outline" title="Nenhum cliente encontrado" message="Confira o nome ou o telefone digitado." />
          ) : (
            <EmptyState
              icon="account-group-outline"
              title="Nenhum cliente ainda"
              message="Os clientes aparecem aqui automaticamente a partir dos pedidos cadastrados."
              actionLabel="Cadastrar pedido"
              onAction={() => navigation.navigate('OrderForm')}
            />
          )
        }
      />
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
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
  resultText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
    marginBottom: spacing.md,
  },
  separator: {
    height: spacing.md,
  },
  loader: {
    marginTop: spacing.xxl,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.rule,
    ...shadow,
  },
  cardPressed: {
    backgroundColor: colors.mintSoft,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: fonts.displayHeavy,
    fontSize: fontSizes.subtitle,
    color: colors.white,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle,
    color: colors.ink,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.inkSoft,
  },
  right: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  total: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.brandDeep,
  },
  openTag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.warningSoft,
  },
  openText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 11,
    color: colors.warning,
  },
});
