import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';

// Cartão selecionável, usado para escolher o tipo de serviço.
export default function OptionCard({ icon, title, subtitle, selected = false, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={`${title}, ${subtitle}`}
      style={({ pressed }) => [styles.card, selected && styles.cardSelected, pressed && styles.cardPressed]}
    >
      <View style={styles.header}>
        <View style={[styles.iconWrap, selected && styles.iconWrapSelected]}>
          <MaterialCommunityIcons name={icon} size={22} color={selected ? colors.white : colors.brand} />
        </View>
        <MaterialCommunityIcons
          name={selected ? 'check-circle' : 'checkbox-blank-circle-outline'}
          size={20}
          color={selected ? colors.brand : colors.rule}
        />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 112,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.rule,
    backgroundColor: colors.surface,
    gap: spacing.xs,
  },
  cardSelected: {
    borderColor: colors.brand,
    backgroundColor: colors.mintSoft,
  },
  cardPressed: {
    opacity: 0.85,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.xs,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapSelected: {
    backgroundColor: colors.brand,
  },
  title: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.small,
    color: colors.ink,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.inkSoft,
  },
});
