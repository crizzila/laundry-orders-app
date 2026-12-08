import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { formatCurrency, parseDecimal } from '../utils/format';
import { parseMoney } from '../utils/validate-quote';

// Uma linha da tabela "Custo detalhado" do orçamento: item, cor, quantidade e preço.
export default function QuoteItemEditor({ item, index, error, onChange, onRemove }) {
  const quantity = parseDecimal(item.quantityText);
  const unitPrice = parseMoney(item.unitPriceText);
  const subtotal = Number.isFinite(quantity) && Number.isFinite(unitPrice) ? quantity * unitPrice : 0;

  return (
    <View style={[styles.card, error && styles.cardError]}>
      <View style={styles.header}>
        <Text style={styles.number}>Item {index + 1}</Text>
        <Pressable onPress={onRemove} accessibilityRole="button" accessibilityLabel={`Remover item ${index + 1}`} hitSlop={12}>
          <MaterialCommunityIcons name="trash-can-outline" size={20} color={colors.danger} />
        </Pressable>
      </View>

      <TextInput
        value={item.description}
        onChangeText={(text) => onChange({ description: text })}
        placeholder="Peça ou serviço (ex.: Camiseta)"
        placeholderTextColor={colors.inkMuted}
        accessibilityLabel={`Descrição do item ${index + 1}`}
        maxLength={60}
        style={styles.input}
      />

      <View style={styles.row}>
        <TextInput
          value={item.color}
          onChangeText={(text) => onChange({ color: text })}
          placeholder="Cor"
          placeholderTextColor={colors.inkMuted}
          accessibilityLabel={`Cor do item ${index + 1}`}
          maxLength={30}
          style={[styles.input, styles.flex2]}
        />
        <TextInput
          value={item.quantityText}
          onChangeText={(text) => onChange({ quantityText: text.replace(/[^\d,.]/g, '') })}
          placeholder="Qtd."
          placeholderTextColor={colors.inkMuted}
          keyboardType="decimal-pad"
          accessibilityLabel={`Quantidade do item ${index + 1}`}
          maxLength={7}
          style={[styles.input, styles.flex1, styles.center]}
        />
        <TextInput
          value={item.unitPriceText}
          onChangeText={(text) => onChange({ unitPriceText: text.replace(/[^\d,.]/g, '') })}
          placeholder="R$ unit."
          placeholderTextColor={colors.inkMuted}
          keyboardType="decimal-pad"
          accessibilityLabel={`Preço unitário do item ${index + 1}`}
          maxLength={9}
          style={[styles.input, styles.flex2, styles.right]}
        />
      </View>

      <View style={styles.footer}>
        {error ? (
          <View style={styles.errorRow}>
            <MaterialCommunityIcons name="alert-circle-outline" size={15} color={colors.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : (
          <Text style={styles.hint}>Preço final</Text>
        )}
        <Text style={styles.subtotal}>{formatCurrency(subtotal)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.rule,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  cardError: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  number: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.caption,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.brand,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  input: {
    minHeight: 46,
    borderWidth: 1.5,
    borderColor: colors.rule,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  flex1: {
    flex: 1,
  },
  flex2: {
    flex: 2,
  },
  center: {
    textAlign: 'center',
  },
  right: {
    textAlign: 'right',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  hint: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: colors.inkMuted,
  },
  errorRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  errorText: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: colors.danger,
  },
  subtotal: {
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle,
    color: colors.brandDeep,
  },
});
