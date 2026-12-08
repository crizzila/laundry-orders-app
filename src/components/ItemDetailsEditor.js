import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import {
  DETAIL_FIELDS,
  DETAIL_TEXT_MAX,
  countDetailUnits,
  createDetailId,
  formatDetail,
  hasDetailContent,
} from '../utils/item-details';

// Lista de detalhes de um item (cor, marca, modelo, tamanho...) com edição no próprio card.
// Para itens contados por unidade (peça, par, jogo), cada detalhe diz a quantas unidades se aplica.
export default function ItemDetailsEditor({ item, itemQuantity, details = [], onChange }) {
  const [draft, setDraft] = useState(null); // detalhe em edição
  const [draftError, setDraftError] = useState(null);
  const countsUnits = !item.decimal;
  const describedUnits = countDetailUnits(details);
  const remainingUnits = Number.isFinite(itemQuantity) ? Math.max(0, itemQuantity - describedUnits) : 0;

  function startNew() {
    setDraftError(null);
    setDraft({ id: createDetailId(), quantity: countsUnits ? Math.max(1, remainingUnits) : null, isNew: true });
  }

  function startEdit(detail) {
    setDraftError(null);
    setDraft({ ...detail });
  }

  function saveDraft() {
    if (!hasDetailContent(draft)) {
      setDraftError('Preencha pelo menos um campo.');
      return;
    }
    const { isNew, ...detail } = draft;
    onChange(isNew ? [...details, detail] : details.map((item) => (item.id === detail.id ? detail : item)));
    setDraft(null);
  }

  function removeDetail(detailId) {
    onChange(details.filter((detail) => detail.id !== detailId));
  }

  function stepQuantity(delta) {
    setDraft((current) => ({ ...current, quantity: Math.max(1, (Number(current.quantity) || 1) + delta) }));
  }

  return (
    <View style={styles.wrap}>
      {details.map((detail) =>
        draft && draft.id === detail.id ? null : (
          <View key={detail.id} style={styles.detailRow}>
            {countsUnits ? <Text style={styles.qtyBadge}>{detail.quantity}×</Text> : null}
            <Text style={styles.detailText}>{formatDetail(detail)}</Text>
            <Pressable onPress={() => startEdit(detail)} accessibilityRole="button" accessibilityLabel="Editar detalhe" hitSlop={13}>
              <MaterialCommunityIcons name="pencil-outline" size={18} color={colors.brandDeep} />
            </Pressable>
            <Pressable onPress={() => removeDetail(detail.id)} accessibilityRole="button" accessibilityLabel="Remover detalhe" hitSlop={13}>
              <MaterialCommunityIcons name="close" size={18} color={colors.danger} />
            </Pressable>
          </View>
        )
      )}

      {draft ? (
        <View style={styles.editor}>
          {countsUnits ? (
            <View style={styles.qtyRow}>
              <Text style={styles.fieldLabel}>Vale para quantos {item.unitPlural}?</Text>
              <View style={styles.stepper}>
                <Pressable onPress={() => stepQuantity(-1)} accessibilityRole="button" accessibilityLabel="Diminuir" hitSlop={5} style={styles.stepButton}>
                  <MaterialCommunityIcons name="minus" size={16} color={colors.brandDeep} />
                </Pressable>
                <Text style={styles.stepValue}>{draft.quantity}</Text>
                <Pressable onPress={() => stepQuantity(1)} accessibilityRole="button" accessibilityLabel="Aumentar" hitSlop={5} style={styles.stepButton}>
                  <MaterialCommunityIcons name="plus" size={16} color={colors.brandDeep} />
                </Pressable>
              </View>
            </View>
          ) : null}

          {DETAIL_FIELDS.map((field) => (
            <View key={field.key} style={styles.field}>
              <Text style={styles.fieldLabel}>{field.label}</Text>
              <TextInput
                value={draft[field.key] || ''}
                onChangeText={(text) => {
                  setDraft((current) => ({ ...current, [field.key]: text }));
                  setDraftError(null);
                }}
                placeholder={field.placeholder}
                placeholderTextColor={colors.inkMuted}
                maxLength={DETAIL_TEXT_MAX}
                accessibilityLabel={`${field.label} de ${item.label}`}
                style={styles.input}
              />
            </View>
          ))}

          {draftError ? <Text style={styles.error}>{draftError}</Text> : null}

          <View style={styles.editorActions}>
            <Pressable onPress={() => setDraft(null)} accessibilityRole="button" style={[styles.smallButton, styles.smallSecondary]}>
              <Text style={styles.smallSecondaryText}>Cancelar</Text>
            </Pressable>
            <Pressable onPress={saveDraft} accessibilityRole="button" style={[styles.smallButton, styles.smallPrimary]}>
              <MaterialCommunityIcons name="check" size={16} color={colors.white} />
              <Text style={styles.smallPrimaryText}>Salvar detalhe</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          onPress={startNew}
          accessibilityRole="button"
          accessibilityLabel={`Adicionar detalhes de ${item.label}`}
          style={styles.addButton}
        >
          <MaterialCommunityIcons name="text-box-plus-outline" size={18} color={colors.brand} />
          <Text style={styles.addText}>
            {details.length === 0 ? 'Adicionar detalhes (cor, marca, modelo, tamanho)' : 'Adicionar outro detalhe'}
          </Text>
        </Pressable>
      )}

      {countsUnits && details.length > 0 && !draft && Number.isFinite(itemQuantity) ? (
        <Text style={[styles.coverage, describedUnits > itemQuantity && styles.coverageError]}>
          {describedUnits > itemQuantity
            ? `Os detalhes somam ${describedUnits} ${item.unitPlural}, mas o item tem ${itemQuantity}.`
            : `${describedUnits} de ${itemQuantity} ${item.unitPlural} com detalhes`}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    backgroundColor: colors.mintSoft,
  },
  qtyBadge: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.small,
    color: colors.brand,
  },
  detailText: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.small,
    color: colors.ink,
  },
  editor: {
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.mintSoft,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  stepButton: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: {
    minWidth: 24,
    textAlign: 'center',
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  field: {
    gap: 2,
  },
  fieldLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.caption,
    color: colors.inkSoft,
  },
  input: {
    minHeight: 42,
    borderWidth: 1.5,
    borderColor: colors.rule,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  error: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: colors.danger,
  },
  editorActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  smallButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: 42,
    borderRadius: radius.sm,
  },
  smallSecondary: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.rule,
  },
  smallSecondaryText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.small,
    color: colors.brandDeep,
  },
  smallPrimary: {
    backgroundColor: colors.brand,
  },
  smallPrimaryText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.small,
    color: colors.white,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 40,
  },
  addText: {
    flex: 1,
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.small,
    color: colors.brand,
  },
  coverage: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.inkMuted,
  },
  coverageError: {
    fontFamily: fonts.bodyBold,
    color: colors.danger,
  },
});
