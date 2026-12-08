import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import ItemDetailsEditor from './ItemDetailsEditor';
import ItemPhotos from './ItemPhotos';

import { colors } from '../theme/colors';
import { radius, spacing, TOUCH_SIZE } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { formatCurrency, parseDecimal } from '../utils/format';

// Linha de um serviço dentro do formulário de pedido: quantidade, subtotal, detalhes, fotos e remover.
export default function OrderItemRow({ item, error, onChangeQuantity, onChangeDetails, onChangePhotos, onRemove }) {
  const quantity = parseDecimal(item.quantityText);
  const subtotal = Number.isFinite(quantity) ? quantity * item.unitPrice : 0;

  function step(delta) {
    const current = Number.isFinite(quantity) ? quantity : 0;
    const next = Math.max(item.decimal ? 0.5 : 1, current + delta);
    onChangeQuantity(String(next).replace('.', ','));
  }

  return (
    <View style={[styles.row, error && styles.rowError]}>
      <View style={styles.top}>
        <View style={styles.texts}>
          <Text style={styles.label}>{item.label}</Text>
          <Text style={styles.unitPrice}>
            {formatCurrency(item.unitPrice)} por {item.unit}
            {item.serviceKey ? '' : ' · avulso'}
          </Text>
        </View>
        <Pressable
          onPress={onRemove}
          accessibilityRole="button"
          accessibilityLabel={`Remover ${item.label}`}
          hitSlop={8}
          style={styles.remove}
        >
          <MaterialCommunityIcons name="trash-can-outline" size={20} color={colors.danger} />
        </Pressable>
      </View>

      <View style={styles.bottom}>
        <View style={styles.stepper}>
          <Pressable
            onPress={() => step(item.decimal ? -0.5 : -1)}
            accessibilityRole="button"
            accessibilityLabel={`Diminuir quantidade de ${item.label}`}
            style={styles.stepButton}
          >
            <MaterialCommunityIcons name="minus" size={20} color={colors.brandDeep} />
          </Pressable>
          <TextInput
            value={item.quantityText}
            onChangeText={(text) => onChangeQuantity(text.replace(/[^\d,.]/g, ''))}
            keyboardType={item.decimal ? 'decimal-pad' : 'number-pad'}
            maxLength={6}
            accessibilityLabel={`Quantidade de ${item.label} em ${item.unitPlural}`}
            style={styles.input}
          />
          <Pressable
            onPress={() => step(item.decimal ? 0.5 : 1)}
            accessibilityRole="button"
            accessibilityLabel={`Aumentar quantidade de ${item.label}`}
            style={styles.stepButton}
          >
            <MaterialCommunityIcons name="plus" size={20} color={colors.brandDeep} />
          </Pressable>
          <Text style={styles.unit}>{item.unitPlural}</Text>
        </View>
        <Text style={styles.subtotal}>{formatCurrency(subtotal)}</Text>
      </View>

      {onChangeDetails ? (
        <ItemDetailsEditor item={item} itemQuantity={quantity} details={item.details || []} onChange={onChangeDetails} />
      ) : null}

      {onChangePhotos ? <ItemPhotos item={item} photos={item.photos || []} onChange={onChangePhotos} /> : null}

      {error ? (
        <View style={styles.errorRow}>
          <MaterialCommunityIcons name="alert-circle-outline" size={15} color={colors.danger} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.rule,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  rowError: {
    borderColor: colors.danger,
    backgroundColor: colors.dangerSoft,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  texts: {
    flex: 1,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  unitPrice: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.inkSoft,
  },
  remove: {
    padding: spacing.xs,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  stepButton: {
    width: TOUCH_SIZE - 4,
    height: TOUCH_SIZE - 4,
    borderRadius: radius.sm,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    width: 64,
    minHeight: TOUCH_SIZE - 4,
    borderWidth: 1.5,
    borderColor: colors.rule,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    textAlign: 'center',
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  unit: {
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
    marginLeft: spacing.xs,
  },
  subtotal: {
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle,
    color: colors.brandDeep,
  },
  errorRow: {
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
});
