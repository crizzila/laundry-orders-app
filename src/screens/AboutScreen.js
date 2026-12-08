import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';

import { LAVASEC_INFO } from '../constants/lavasec-info';
import { SERVICES } from '../constants/services';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { formatCurrency } from '../utils/format';

const logo = require('../../assets/images/logo.png');

export default function AboutScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Image source={logo} style={styles.logo} accessibilityLabel="Logo da LavaSec" />
      <Text style={styles.title}>{LAVASEC_INFO.name}</Text>
      <Text style={styles.text}>{LAVASEC_INFO.street}</Text>

      {SERVICES.map((service) => (
        <View key={service.key} style={styles.row}>
          <Text style={styles.text}>{service.label}</Text>
          <Text style={styles.text}>{formatCurrency(service.price)}</Text>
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
    alignItems: 'center',
    gap: spacing.sm,
  },
  logo: {
    width: 120,
    height: 120,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: fontSizes.title,
    color: colors.ink,
  },
  text: {
    fontFamily: fonts.body,
    color: colors.inkSoft,
  },
  row: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
});
