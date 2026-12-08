import { ScrollView, StyleSheet, View } from 'react-native';

import OrderCard from '../components/OrderCard';
import { MOCK_ORDERS } from '../data/mock-orders';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

export default function HomeScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {MOCK_ORDERS.map((order) => (
        <View key={order.id} style={styles.item}>
          <OrderCard order={order} onPress={() => {}} />
        </View>
      ))}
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
  },
  item: {
    marginBottom: spacing.md,
  },
});
