import { ScrollView, StyleSheet, View } from 'react-native';

import FloatingActionButton from '../components/FloatingActionButton';
import OrderCard from '../components/OrderCard';
import { MOCK_ORDERS } from '../data/mock-orders';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        {MOCK_ORDERS.map((order) => (
          <View key={order.id} style={styles.item}>
            <OrderCard order={order} onPress={() => navigation.navigate('OrderDetails', { orderId: order.id })} />
          </View>
        ))}
      </ScrollView>
      <FloatingActionButton accessibilityLabel="Cadastrar novo pedido" onPress={() => navigation.navigate('OrderForm')} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
  },
  item: {
    marginBottom: spacing.md,
  },
});
