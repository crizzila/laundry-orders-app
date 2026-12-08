import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { MOCK_ORDERS } from '../data/mock-orders';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';

export default function StatsScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.tile}>
        <Text style={styles.value}>{MOCK_ORDERS.length}</Text>
        <Text style={styles.label}>Pedidos cadastrados</Text>
      </View>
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
  tile: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  value: {
    fontFamily: fonts.displayHeavy,
    fontSize: fontSizes.hero,
    color: colors.brand,
  },
  label: {
    fontFamily: fonts.body,
    color: colors.inkSoft,
  },
});
