import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import FormField from './FormField';
import PrimaryButton from './PrimaryButton';
import { UNITS, UNIT_OPTIONS, getUnitKey } from '../constants/services';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { parseMoney } from '../utils/validate-quote';

const PRICE_MAX = 10000;

function moneyText(value) {
  return Number.isFinite(value) ? Number(value).toFixed(2).replace('.', ',') : '';
}

// Formulário de um serviço: nome, descrição, unidade e preço.
// Usado no catálogo (serviço personalizado) e na janela de serviços (serviço avulso).
export default function ServiceForm({
  initialService,
  categories,
  initialCategory,
  showSaveToggle = false,
  submitLabel = 'Salvar serviço',
  onSubmit,
  onCancel,
}) {
  const [label, setLabel] = useState(initialService?.label || '');
  const [description, setDescription] = useState(initialService?.description || '');
  const [unitKey, setUnitKey] = useState(initialService ? getUnitKey(initialService.unit) : 'piece');
  const [priceText, setPriceText] = useState(moneyText(initialService?.price));
  const [category, setCategory] = useState(initialService?.category || initialCategory || categories?.[0]?.key || null);
  const [saveToCatalog, setSaveToCatalog] = useState(false);
  const [errors, setErrors] = useState({});

  function handleSubmit() {
    const price = parseMoney(priceText);
    const nextErrors = {};
    if (label.trim().length < 2) nextErrors.label = 'Dê um nome ao serviço (mínimo de 2 letras).';
    if (!priceText.trim()) nextErrors.price = 'Informe o preço.';
    else if (!Number.isFinite(price) || price < 0 || price > PRICE_MAX) nextErrors.price = 'Preço inválido. Ex.: 35,00';
    if (categories && (showSaveToggle ? saveToCatalog : true) && !category) nextErrors.category = 'Escolha a categoria.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSubmit({
      ...(initialService?.key ? { key: initialService.key } : {}),
      label: label.trim(),
      description: description.trim(),
      price,
      category,
      icon: initialService?.icon,
      ...UNITS[unitKey],
      saveToCatalog,
    });
  }

  const showCategory = categories && (!showSaveToggle || saveToCatalog);

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <FormField
        label="Nome do serviço"
        required
        value={label}
        onChangeText={(text) => {
          setLabel(text);
          if (errors.label) setErrors((current) => ({ ...current, label: undefined }));
        }}
        error={errors.label}
        placeholder="Ex.: Higienização de carrinho de bebê"
        maxLength={50}
      />
      <FormField
        label="Descrição"
        value={description}
        onChangeText={setDescription}
        placeholder="Ex.: Tecido e estrutura"
        maxLength={60}
      />

      <View style={styles.block}>
        <Text style={styles.label}>
          Cobrado por<Text style={styles.required}> *</Text>
        </Text>
        <View style={styles.chips}>
          {UNIT_OPTIONS.map((option) => {
            const selected = option.key === unitKey;
            return (
              <Pressable
                key={option.key}
                onPress={() => setUnitKey(option.key)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                style={[styles.chip, selected && styles.chipSelected]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{option.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FormField
        label={`Preço por ${UNITS[unitKey].unit}`}
        required
        value={priceText}
        onChangeText={(text) => {
          setPriceText(text.replace(/[^\d,.]/g, ''));
          if (errors.price) setErrors((current) => ({ ...current, price: undefined }));
        }}
        error={errors.price}
        placeholder="0,00"
        keyboardType="decimal-pad"
        maxLength={9}
      />

      {showSaveToggle ? (
        <View style={styles.toggleRow}>
          <View style={styles.toggleTexts}>
            <Text style={styles.toggleTitle}>Salvar no catálogo</Text>
            <Text style={styles.toggleHint}>Deixe desligado para um serviço só deste pedido.</Text>
          </View>
          <Switch
            value={saveToCatalog}
            onValueChange={setSaveToCatalog}
            trackColor={{ true: colors.brandBright, false: colors.rule }}
            thumbColor={saveToCatalog ? colors.brand : colors.surface}
            accessibilityLabel="Salvar este serviço no catálogo"
          />
        </View>
      ) : null}

      {showCategory ? (
        <View style={styles.block}>
          <Text style={styles.label}>
            Categoria<Text style={styles.required}> *</Text>
          </Text>
          <View style={styles.chips}>
            {categories.map((item) => {
              const selected = item.key === category;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => setCategory(item.key)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  style={[styles.chip, selected && styles.chipSelected]}
                >
                  <MaterialCommunityIcons name={item.icon} size={16} color={selected ? colors.white : colors.brand} />
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{item.label}</Text>
                </Pressable>
              );
            })}
          </View>
          {errors.category ? <Text style={styles.error}>{errors.category}</Text> : null}
        </View>
      ) : null}

      <View style={styles.actions}>
        {onCancel ? <PrimaryButton title="Cancelar" variant="secondary" style={styles.flex} onPress={onCancel} /> : null}
        <PrimaryButton title={submitLabel} icon="check" style={styles.flex} onPress={handleSubmit} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  block: {
    gap: spacing.sm,
  },
  label: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.small,
    color: colors.ink,
  },
  required: {
    color: colors.danger,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.rule,
    backgroundColor: colors.surface,
  },
  chipSelected: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  chipText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.small,
    color: colors.brandDeep,
  },
  chipTextSelected: {
    color: colors.white,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.mintSoft,
  },
  toggleTexts: {
    flex: 1,
  },
  toggleTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  toggleHint: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.inkSoft,
  },
  error: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: colors.danger,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  flex: {
    flex: 1,
  },
});
