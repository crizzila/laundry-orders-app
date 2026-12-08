import { useEffect, useLayoutEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import FormField from '../components/FormField';
import PrimaryButton from '../components/PrimaryButton';
import QuoteItemEditor from '../components/QuoteItemEditor';
import ServicePickerModal from '../components/ServicePickerModal';
import { getOrderById } from '../storage/order-storage';
import { createQuote, getQuoteById, updateQuote } from '../storage/quote-storage';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { formatCurrency, formatPhone, formatQuantity, onlyDigits, parseDecimal } from '../utils/format';
import { orderItemsToQuoteItems } from '../utils/order-helpers';
import { DEFAULT_QUOTE_SERVICES } from '../utils/quote-html';
import { parseMoney, validateQuote } from '../utils/validate-quote';

const NOTES_MAX_LENGTH = 400;

function newItemId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function moneyText(value) {
  return Number(value).toFixed(2).replace('.', ',');
}

// No formulário, quantidade e preço ficam como texto para aceitar vírgula.
function toFormItem(item) {
  return {
    id: item.id || newItemId(),
    serviceKey: item.serviceKey || null,
    unit: item.unit || 'peça',
    description: item.description || '',
    color: item.color || '',
    quantityText: item.quantity ? formatQuantity(item.quantity) : '',
    unitPriceText: item.unitPrice || item.unitPrice === 0 ? moneyText(item.unitPrice) : '',
  };
}

const EMPTY_FORM = {
  clientName: '',
  clientPhone: '',
  clientAddress: '',
  clientReference: '',
  services: [...DEFAULT_QUOTE_SERVICES],
  items: [toFormItem({})],
  notes: '',
};

export default function QuoteFormScreen({ route, navigation }) {
  const quoteId = route.params?.quoteId;
  const fromOrderId = route.params?.fromOrderId;
  const prefill = route.params?.prefill;
  const isEditing = Boolean(quoteId);

  const [form, setForm] = useState(() => ({
    ...EMPTY_FORM,
    clientName: prefill?.clientName || '',
    clientPhone: formatPhone(prefill?.clientPhone || ''),
    clientAddress: prefill?.clientAddress || '',
  }));
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({ title: isEditing ? 'Editar orçamento' : 'Novo orçamento' });
  }, [navigation, isEditing]);

  useEffect(() => {
    async function load() {
      try {
        if (isEditing) {
          const quote = await getQuoteById(quoteId);
          if (!quote) {
            Alert.alert('Orçamento não encontrado', 'Ele pode ter sido excluído.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
            return;
          }
          setForm({
            clientName: quote.clientName,
            clientPhone: formatPhone(quote.clientPhone || ''),
            clientAddress: quote.clientAddress || '',
            clientReference: quote.clientReference || '',
            services: quote.services?.length ? quote.services : [''],
            items: quote.items.map(toFormItem),
            notes: quote.notes || '',
          });
        } else if (fromOrderId) {
          // Orçamento gerado a partir de um pedido já cadastrado.
          const order = await getOrderById(fromOrderId);
          if (!order) return;
          const services = [...DEFAULT_QUOTE_SERVICES];
          if (order.deliveryType !== 'delivery') services.pop();
          setForm((current) => ({
            ...current,
            clientName: order.customerName,
            clientPhone: formatPhone(order.customerPhone),
            clientAddress: order.deliveryAddress || '',
            services,
            items: [
              ...orderItemsToQuoteItems(order.items).map(toFormItem),
              ...(order.deliveryFee > 0
                ? [toFormItem({ description: 'Coleta e entrega', quantity: 1, unitPrice: order.deliveryFee, unit: 'serviço' })]
                : []),
            ],
            notes: order.notes || '',
          }));
        }
      } catch (error) {
        Alert.alert('Erro ao carregar', 'Não foi possível abrir os dados. Tente novamente.');
      }
    }

    load();
  }, [isEditing, quoteId, fromOrderId, navigation]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function updateItem(index, changes) {
    setForm((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => (itemIndex === index ? { ...item, ...changes } : item)),
    }));
    if (errors.itemErrors?.[index]) {
      setErrors((current) => ({ ...current, itemErrors: { ...current.itemErrors, [index]: undefined } }));
    }
  }

  function removeItem(index) {
    setForm((current) => ({ ...current, items: current.items.filter((_, itemIndex) => itemIndex !== index) }));
    setErrors((current) => ({ ...current, itemErrors: undefined }));
  }

  function addBlankItem() {
    setForm((current) => ({ ...current, items: [...current.items, toFormItem({})] }));
    setErrors((current) => ({ ...current, items: undefined }));
  }

  function addFromCatalog(service) {
    setForm((current) => {
      // Se a única linha está vazia, preenche ela em vez de criar outra.
      const items = current.items.length === 1 && !current.items[0].description.trim() ? [] : current.items;
      return {
        ...current,
        items: [...items, toFormItem({ serviceKey: service.key, description: service.label, quantity: 1, unitPrice: service.price, unit: service.unit })],
      };
    });
    setErrors((current) => ({ ...current, items: undefined }));
    setIsPickerOpen(false);
  }

  function updateService(index, text) {
    setForm((current) => ({ ...current, services: current.services.map((item, itemIndex) => (itemIndex === index ? text : item)) }));
  }

  function removeService(index) {
    setForm((current) => ({ ...current, services: current.services.filter((_, itemIndex) => itemIndex !== index) }));
  }

  const parsedItems = form.items.map((item) => ({
    id: item.id,
    serviceKey: item.serviceKey,
    unit: item.unit,
    description: item.description.trim(),
    color: item.color.trim(),
    quantity: parseDecimal(item.quantityText),
    unitPrice: parseMoney(item.unitPriceText),
  }));
  const total = parsedItems.reduce(
    (sum, item) => sum + (Number.isFinite(item.quantity) && Number.isFinite(item.unitPrice) ? item.quantity * item.unitPrice : 0),
    0
  );

  async function handleSubmit() {
    const validationErrors = validateQuote(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      Alert.alert('Confira os campos', 'Alguns dados precisam de ajuste antes de salvar.');
      return;
    }

    const quoteData = {
      clientName: form.clientName.trim(),
      clientPhone: onlyDigits(form.clientPhone),
      clientAddress: form.clientAddress.trim(),
      clientReference: form.clientReference.trim(),
      services: form.services.map((service) => service.trim()).filter(Boolean),
      items: parsedItems,
      notes: form.notes.trim(),
    };

    try {
      setIsSaving(true);
      if (isEditing) {
        await updateQuote(quoteId, quoteData);
        navigation.goBack();
      } else {
        const created = await createQuote({ ...quoteData, status: 'draft', fromOrderId: fromOrderId || null });
        navigation.replace('QuoteDetails', { quoteId: created.id });
      }
    } catch (error) {
      Alert.alert('Erro ao salvar', 'Não foi possível salvar o orçamento neste aparelho. Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.sectionTitle}>Cliente</Text>
        <View style={styles.card}>
          <FormField
            label="Nome do cliente ou empresa"
            required
            value={form.clientName}
            onChangeText={(text) => updateField('clientName', text)}
            error={errors.clientName}
            placeholder="Ex.: Busca Busca – Santo Amaro"
            autoCapitalize="words"
            maxLength={60}
          />
          <FormField
            label="Telefone (WhatsApp)"
            value={form.clientPhone}
            onChangeText={(text) => updateField('clientPhone', formatPhone(text))}
            error={errors.clientPhone}
            placeholder="(11) 98765-4321"
            keyboardType="phone-pad"
            maxLength={15}
          />
          <FormField
            label="Endereço"
            value={form.clientAddress}
            onChangeText={(text) => updateField('clientAddress', text)}
            placeholder="Rua, número, bairro, cidade"
            multiline
            maxLength={160}
          />
          <FormField
            label="Referência"
            value={form.clientReference}
            onChangeText={(text) => updateField('clientReference', text)}
            placeholder="Shopping, bloco, setor…"
            maxLength={80}
          />
        </View>

        <Text style={styles.sectionTitle}>Descrição dos serviços</Text>
        <View style={styles.card}>
          {form.services.map((service, index) => (
            <View key={`service-${index}`} style={styles.serviceRow}>
              <MaterialCommunityIcons name="check-circle" size={20} color={colors.brand} />
              <TextInput
                value={service}
                onChangeText={(text) => updateService(index, text)}
                placeholder="Descreva o serviço"
                placeholderTextColor={colors.inkMuted}
                accessibilityLabel={`Serviço ${index + 1}`}
                maxLength={80}
                style={styles.serviceInput}
              />
              <Pressable onPress={() => removeService(index)} accessibilityRole="button" accessibilityLabel={`Remover serviço ${index + 1}`} hitSlop={12}>
                <MaterialCommunityIcons name="close" size={20} color={colors.inkMuted} />
              </Pressable>
            </View>
          ))}
          <Pressable
            onPress={() => setForm((current) => ({ ...current, services: [...current.services, ''] }))}
            accessibilityRole="button"
            style={styles.addLink}
          >
            <MaterialCommunityIcons name="plus" size={18} color={colors.brand} />
            <Text style={styles.addLinkText}>Adicionar linha</Text>
          </Pressable>
        </View>

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Custo detalhado</Text>
          <Text style={styles.sectionCount}>
            {form.items.length} {form.items.length === 1 ? 'item' : 'itens'}
          </Text>
        </View>
        {form.items.map((item, index) => (
          <QuoteItemEditor
            key={item.id}
            item={item}
            index={index}
            error={errors.itemErrors?.[index]}
            onChange={(changes) => updateItem(index, changes)}
            onRemove={() => removeItem(index)}
          />
        ))}
        {errors.items ? (
          <View style={styles.inlineErrorRow}>
            <MaterialCommunityIcons name="alert-circle-outline" size={15} color={colors.danger} />
            <Text style={styles.inlineError}>{errors.items}</Text>
          </View>
        ) : null}
        <View style={styles.addRow}>
          <PrimaryButton title="Do catálogo" icon="format-list-bulleted" variant="secondary" style={styles.flex} onPress={() => setIsPickerOpen(true)} />
          <PrimaryButton title="Item livre" icon="plus" variant="secondary" style={styles.flex} onPress={addBlankItem} />
        </View>

        <Text style={styles.sectionTitle}>Observações</Text>
        <View style={styles.card}>
          <FormField
            label="Prazo, forma de pagamento, validade…"
            value={form.notes}
            onChangeText={(text) => updateField('notes', text)}
            hint={`${form.notes.length}/${NOTES_MAX_LENGTH} · Ex.: Prazo de 3 dias úteis. Orçamento válido por 15 dias.`}
            placeholder="Aparece no fim do PDF"
            multiline
            maxLength={NOTES_MAX_LENGTH}
          />
        </View>

        <View style={styles.summary}>
          <Text style={styles.summaryLabel}>Total do orçamento</Text>
          <Text style={styles.summaryValue}>{formatCurrency(total)}</Text>
        </View>

        <PrimaryButton
          title={isSaving ? 'Salvando...' : isEditing ? 'Salvar alterações' : 'Salvar e ver o orçamento'}
          icon="check"
          onPress={handleSubmit}
          disabled={isSaving}
        />
      </ScrollView>

      <ServicePickerModal
        visible={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onManage={() => {
          setIsPickerOpen(false);
          navigation.navigate('Catalog');
        }}
        onSelect={addFromCatalog}
        selectedKeys={form.items.map((item) => item.serviceKey).filter(Boolean)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl * 2,
    gap: spacing.md,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle,
    color: colors.brandDeep,
    marginTop: spacing.sm,
  },
  sectionCount: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.rule,
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  serviceInput: {
    flex: 1,
    minHeight: 44,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.rule,
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  addLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    minHeight: 40,
  },
  addLinkText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.small,
    color: colors.brand,
  },
  inlineErrorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  inlineError: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: colors.danger,
  },
  addRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.mint,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.sm,
  },
  summaryLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.brandDeep,
  },
  summaryValue: {
    fontFamily: fonts.displayHeavy,
    fontSize: fontSizes.title,
    color: colors.brandDeep,
  },
});
