import { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import EmptyState from '../components/EmptyState';
import OrderCard from '../components/OrderCard';
import { getOrders } from '../storage/order-storage';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { buildWhatsAppUrl, firstName, formatCurrency, formatPhone } from '../utils/format';
import { buildClients } from '../utils/order-helpers';

export default function ClientDetailsScreen({ route, navigation }) {
  const { clientKey } = route.params;
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      try {
        setOrders(await getOrders());
      } catch (error) {
        Alert.alert('Erro ao carregar', 'Não foi possível ler os pedidos deste cliente.');
      } finally {
        setIsLoading(false);
      }
    }

    const unsubscribe = navigation.addListener('focus', loadOrders);
    return unsubscribe;
  }, [navigation]);

  const client = useMemo(() => buildClients(orders).find((item) => item.key === clientKey) || null, [orders, clientKey]);

  useLayoutEffect(() => {
    navigation.setOptions({ title: client ? firstName(client.name) : 'Cliente' });
  }, [navigation, client]);

  async function openUrl(url) {
    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert('Não foi possível abrir', 'Verifique se o app necessário está instalado.');
    }
  }

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.brand} />
      </View>
    );
  }

  if (!client) {
    return (
      <View style={styles.centered}>
        <EmptyState icon="account-question-outline" title="Cliente não encontrado" message="Os pedidos dele podem ter sido excluídos." />
      </View>
    );
  }

  const prefill = { customerName: client.name, customerPhone: client.phone, deliveryAddress: client.address };
  const averageTicket = client.orders.length > 0 ? client.totalSpent / client.orders.length : 0;

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={client.orders}
      keyExtractor={(item) => item.id}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListHeaderComponent={
        <View style={styles.header}>
          <View style={styles.profileCard}>
            <Text style={styles.name}>{client.name}</Text>
            <Text style={styles.phone}>{client.phone ? formatPhone(client.phone) : 'Sem telefone'}</Text>
            {client.address ? (
              <View style={styles.addressRow}>
                <MaterialCommunityIcons name="map-marker-outline" size={16} color={colors.mint} />
                <Text style={styles.address}>{client.address}</Text>
              </View>
            ) : null}

            <View style={styles.statsRow}>
              <Stat value={String(client.orders.length)} label={client.orders.length === 1 ? 'pedido' : 'pedidos'} />
              <Stat value={formatCurrency(client.totalSpent)} label="no total" />
              <Stat value={formatCurrency(averageTicket)} label="por pedido" />
            </View>
          </View>

          <View style={styles.actionsRow}>
            {client.phone ? (
              <>
                <QuickAction
                  icon="whatsapp"
                  label="WhatsApp"
                  color={colors.whatsapp}
                  onPress={() => openUrl(buildWhatsAppUrl(client.phone, `Olá, ${firstName(client.name)}! Aqui é da Lavanderia LavaSec.`))}
                />
                <QuickAction icon="phone-outline" label="Ligar" onPress={() => openUrl(`tel:${client.phone}`)} />
              </>
            ) : null}
            <QuickAction icon="plus" label="Pedido" onPress={() => navigation.navigate('OrderForm', { prefill })} />
            <QuickAction
              icon="file-document-outline"
              label="Orçamento"
              onPress={() =>
                navigation.navigate('QuoteForm', {
                  prefill: { clientName: client.name, clientPhone: client.phone, clientAddress: client.address },
                })
              }
            />
          </View>

          <Text style={styles.sectionTitle}>Histórico de pedidos</Text>
        </View>
      }
      renderItem={({ item }) => <OrderCard order={item} onPress={() => navigation.navigate('OrderDetails', { orderId: item.id })} />}
    />
  );
}

function Stat({ value, label }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function QuickAction({ icon, label, onPress, color = colors.brand }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.quickAction, pressed && styles.quickPressed]}
    >
      <View style={[styles.quickIcon, { backgroundColor: color }]}>
        <MaterialCommunityIcons name={icon} size={22} color={colors.white} />
      </View>
      <Text style={styles.quickLabel}>{label}</Text>
    </Pressable>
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
  },
  header: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  separator: {
    height: spacing.md,
  },
  profileCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.brandDeep,
    gap: spacing.xs,
  },
  name: {
    fontFamily: fonts.displayHeavy,
    fontSize: fontSizes.hero,
    color: colors.white,
  },
  phone: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.body,
    color: colors.mint,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  address: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    color: colors.mint,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  stat: {
    flex: 1,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  statValue: {
    fontFamily: fonts.display,
    fontSize: fontSizes.body,
    color: colors.white,
  },
  statLabel: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.mint,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.rule,
  },
  quickAction: {
    alignItems: 'center',
    gap: spacing.xs,
    minWidth: 64,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
  },
  quickPressed: {
    backgroundColor: colors.mintSoft,
  },
  quickIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.caption,
    color: colors.ink,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle,
    color: colors.brandDeep,
    marginTop: spacing.sm,
  },
});
