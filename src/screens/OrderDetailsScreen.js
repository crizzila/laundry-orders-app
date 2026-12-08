import { ScrollView, StyleSheet, Text, View } from 'react-native';

import InfoRow from '../components/InfoRow';
import PrimaryButton from '../components/PrimaryButton';
import StatusBadge from '../components/StatusBadge';
import StatusTimeline from '../components/StatusTimeline';
import { MOCK_ORDERS } from '../data/mock-orders';
import { getService } from '../constants/services';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { formatCurrency, formatOrderCode, formatPhone, isoDateToBr } from '../utils/format';

export default function OrderDetailsScreen({ route, navigation }) {
  const { orderId } = route.params;
  const order = MOCK_ORDERS.find((item) => item.id === orderId) || MOCK_ORDERS[0];
  const service = getService(order.serviceType);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.name}>{order.customerName}</Text>
        <Text style={styles.code}>Pedido {formatOrderCode(order.code)}</Text>
        <StatusBadge status={order.status} large />
        <StatusTimeline status={order.status} />
      </View>

      <View style={styles.card}>
        <InfoRow icon="phone-outline" label="Telefone" value={formatPhone(order.customerPhone)} />
        <InfoRow icon={service.icon} label="Serviço" value={service.label} />
        <InfoRow icon="calendar-blank-outline" label="Entrega" value={isoDateToBr(order.dueDate)} />
        <InfoRow icon="cash" label="Valor" value={formatCurrency(order.totalPrice)} isLast />
      </View>

      <PrimaryButton title="Editar pedido" icon="pencil-outline" variant="secondary" onPress={() => navigation.navigate('OrderForm', { orderId })} />
      <PrimaryButton title="Excluir pedido" icon="trash-can-outline" variant="danger" onPress={() => {}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: fontSizes.title,
    color: colors.ink,
  },
  code: {
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
  },
});
