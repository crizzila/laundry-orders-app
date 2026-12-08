import { useEffect, useLayoutEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import FormField from '../components/FormField';
import OrderItemRow from '../components/OrderItemRow';
import PrimaryButton from '../components/PrimaryButton';
import SegmentedControl from '../components/SegmentedControl';
import ServicePickerModal from '../components/ServicePickerModal';
import StatusSelector from '../components/StatusSelector';
import { DEFAULT_STATUS } from '../constants/order-status';
import { DELIVERY_TYPES, PAYMENT_METHODS, PAYMENT_STATUSES } from '../constants/payment';
import { DELIVERY_FEE, calculateItemSubtotal, createItemFromService } from '../constants/services';
import { createOrder, getOrderById, updateOrder } from '../storage/order-storage';
import { getQuoteById, updateQuote } from '../storage/quote-storage';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { brDateToIso, formatCurrency, formatPhone, formatQuantity, isoDateToBr, maskDate, onlyDigits, parseDecimal } from '../utils/format';
import { quoteItemsToOrderItems } from '../utils/order-helpers';
import { cleanDetails } from '../utils/item-details';
import { NOTES_MAX_LENGTH, validateOrder } from '../utils/validate-order';

const EMPTY_FORM = {
  customerName: '',
  customerPhone: '',
  items: [],
  dueDate: '',
  status: DEFAULT_STATUS,
  deliveryType: 'pickup',
  deliveryAddress: '',
  paymentStatus: 'pending',
  paymentMethod: null,
  notes: '',
};

const PAYMENT_STATUS_OPTIONS = Object.values(PAYMENT_STATUSES);

// No formulário a quantidade fica como texto, para o usuário poder digitar "6,5".
function toFormItem(item) {
  return { ...item, details: item.details || [], photos: item.photos || [], quantityText: formatQuantity(item.quantity) };
}

function orderToForm(order) {
  return {
    customerName: order.customerName,
    customerPhone: formatPhone(order.customerPhone),
    items: order.items.map(toFormItem),
    dueDate: isoDateToBr(order.dueDate),
    status: order.status,
    deliveryType: order.deliveryType,
    deliveryAddress: order.deliveryAddress,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    notes: order.notes || '',
  };
}

export default function OrderFormScreen({ route, navigation }) {
  const orderId = route.params?.orderId;
  const prefill = route.params?.prefill;
  const fromQuoteId = route.params?.fromQuoteId;
  const isEditing = Boolean(orderId);

  const [form, setForm] = useState(() => ({
    ...EMPTY_FORM,
    customerName: prefill?.customerName || '',
    customerPhone: formatPhone(prefill?.customerPhone || ''),
    deliveryAddress: prefill?.deliveryAddress || '',
  }));
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({ title: isEditing ? 'Editar pedido' : 'Novo pedido' });
  }, [navigation, isEditing]);

  // Quando recebe um id, abre o formulário preenchido.
  useEffect(() => {
    if (!isEditing) return;

    async function loadOrder() {
      try {
        const order = await getOrderById(orderId);
        if (order) {
          setForm(orderToForm(order));
        } else {
          Alert.alert('Pedido não encontrado', 'Ele pode ter sido excluído.', [{ text: 'OK', onPress: () => navigation.goBack() }]);
        }
      } catch (error) {
        Alert.alert('Erro ao carregar', 'Não foi possível abrir este pedido. Tente novamente.');
      }
    }

    loadOrder();
  }, [isEditing, orderId, navigation]);

  // Quando vem de um orçamento aprovado, copia cliente e itens.
  useEffect(() => {
    if (!fromQuoteId) return;

    async function loadQuote() {
      try {
        const quote = await getQuoteById(fromQuoteId);
        if (!quote) return;
        setForm((current) => ({
          ...current,
          customerName: quote.clientName,
          customerPhone: formatPhone(quote.clientPhone || ''),
          deliveryAddress: quote.clientAddress || '',
          items: quoteItemsToOrderItems(quote.items).map(toFormItem),
          notes: (quote.notes || '').slice(0, NOTES_MAX_LENGTH),
        }));
      } catch (error) {
        Alert.alert('Erro ao carregar', 'Não foi possível ler o orçamento.');
      }
    }

    loadQuote();
  }, [fromQuoteId]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  function addService(service) {
    // Serviço avulso (sem key) sempre vira uma linha nova.
    const existingIndex = service.key ? form.items.findIndex((item) => item.serviceKey === service.key) : -1;
    if (existingIndex >= 0) {
      // Serviço já está no pedido: soma uma unidade em vez de duplicar a linha.
      const item = form.items[existingIndex];
      const current = parseDecimal(item.quantityText);
      updateItemQuantity(existingIndex, formatQuantity((Number.isFinite(current) ? current : 0) + 1));
    } else {
      setForm((current) => ({ ...current, items: [...current.items, toFormItem(createItemFromService(service))] }));
    }
    setErrors((current) => ({ ...current, items: undefined }));
    setIsPickerOpen(false);
  }

  function updateItemQuantity(index, quantityText) {
    setForm((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => (itemIndex === index ? { ...item, quantityText } : item)),
    }));
    if (errors.itemErrors?.[index]) {
      setErrors((current) => ({ ...current, itemErrors: { ...current.itemErrors, [index]: undefined } }));
    }
  }

  function updateItemDetails(index, details) {
    setForm((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => (itemIndex === index ? { ...item, details } : item)),
    }));
    if (errors.itemErrors?.[index]) {
      setErrors((current) => ({ ...current, itemErrors: { ...current.itemErrors, [index]: undefined } }));
    }
  }

  function updateItemPhotos(index, photos) {
    setForm((current) => ({
      ...current,
      items: current.items.map((item, itemIndex) => (itemIndex === index ? { ...item, photos } : item)),
    }));
  }

  function removeItem(index) {
    setForm((current) => ({ ...current, items: current.items.filter((_, itemIndex) => itemIndex !== index) }));
    setErrors((current) => ({ ...current, itemErrors: undefined }));
  }

  function changePaymentStatus(value) {
    updateField('paymentStatus', value);
    if (value === 'pending') updateField('paymentMethod', null);
  }

  const itemsForTotal = form.items.map((item) => ({ ...item, quantity: parseDecimal(item.quantityText) }));
  const itemsTotal = itemsForTotal.reduce((sum, item) => sum + calculateItemSubtotal(item), 0);
  const deliveryFee = form.deliveryType === 'delivery' ? DELIVERY_FEE : 0;
  const totalPrice = itemsTotal + deliveryFee;

  async function handleSubmit() {
    const validationErrors = validateOrder(form, { isNewOrder: !isEditing });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      Alert.alert('Confira os campos', 'Alguns dados precisam de ajuste antes de salvar.');
      return;
    }

    const orderData = {
      customerName: form.customerName.trim(),
      customerPhone: onlyDigits(form.customerPhone),
      items: itemsForTotal.map(({ quantityText, ...item }) => ({ ...item, details: cleanDetails(item.details, item.decimal) })),
      dueDate: brDateToIso(form.dueDate),
      status: form.status,
      deliveryType: form.deliveryType,
      deliveryAddress: form.deliveryType === 'delivery' ? form.deliveryAddress.trim() : '',
      deliveryFee,
      paymentStatus: form.paymentStatus,
      paymentMethod: form.paymentStatus === 'paid' ? form.paymentMethod : null,
      notes: form.notes.trim(),
      totalPrice,
    };

    try {
      setIsSaving(true);
      if (isEditing) {
        await updateOrder(orderId, orderData);
      } else {
        const created = await createOrder({ ...orderData, fromQuoteId: fromQuoteId || null });
        // Marca o orçamento de origem como "Virou pedido" e guarda o vínculo.
        if (fromQuoteId) {
          await updateQuote(fromQuoteId, { status: 'approved', orderId: created.id }).catch(() => {});
        }
      }
      Alert.alert(
        isEditing ? 'Pedido atualizado' : 'Pedido cadastrado',
        `${orderData.customerName} · ${formatCurrency(totalPrice)}`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (error) {
      Alert.alert('Erro ao salvar', 'Não foi possível salvar o pedido neste aparelho. Tente novamente.');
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
            label="Nome do cliente"
            required
            value={form.customerName}
            onChangeText={(text) => updateField('customerName', text)}
            error={errors.customerName}
            placeholder="Ex.: Mariana Souza"
            autoCapitalize="words"
            maxLength={60}
          />
          <FormField
            label="Telefone (WhatsApp)"
            required
            value={form.customerPhone}
            onChangeText={(text) => updateField('customerPhone', formatPhone(text))}
            error={errors.customerPhone}
            placeholder="(11) 98765-4321"
            keyboardType="phone-pad"
            maxLength={15}
          />
        </View>

        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Serviços</Text>
          {form.items.length > 0 ? (
            <Text style={styles.sectionCount}>
              {form.items.length} {form.items.length === 1 ? 'serviço' : 'serviços'}
            </Text>
          ) : null}
        </View>
        {form.items.map((item, index) => (
          <OrderItemRow
            key={`${item.serviceKey || item.label}-${index}`}
            item={item}
            error={errors.itemErrors?.[index]}
            onChangeQuantity={(text) => updateItemQuantity(index, text)}
            onChangeDetails={(details) => updateItemDetails(index, details)}
            onChangePhotos={(photos) => updateItemPhotos(index, photos)}
            onRemove={() => removeItem(index)}
          />
        ))}
        {errors.items ? (
          <View style={styles.inlineErrorRow}>
            <MaterialCommunityIcons name="alert-circle-outline" size={15} color={colors.danger} />
            <Text style={styles.inlineError}>{errors.items}</Text>
          </View>
        ) : null}
        <PrimaryButton
          title={form.items.length === 0 ? 'Escolher serviço' : 'Adicionar outro serviço'}
          icon="plus"
          variant="secondary"
          onPress={() => setIsPickerOpen(true)}
        />

        <Text style={styles.sectionTitle}>Entrega</Text>
        <View style={styles.card}>
          <SegmentedControl
            options={DELIVERY_TYPES}
            value={form.deliveryType}
            onChange={(value) => updateField('deliveryType', value)}
            accessibilityLabel="Como o cliente recebe o pedido"
          />
          {form.deliveryType === 'delivery' ? (
            <FormField
              label="Endereço da coleta e entrega"
              required
              value={form.deliveryAddress}
              onChangeText={(text) => updateField('deliveryAddress', text)}
              error={errors.deliveryAddress}
              hint={`Taxa de coleta e entrega: ${formatCurrency(DELIVERY_FEE)}`}
              placeholder="Rua, número, bairro"
              maxLength={120}
            />
          ) : null}
          <FormField
            label="Data de entrega"
            required
            value={form.dueDate}
            onChangeText={(text) => updateField('dueDate', maskDate(text))}
            error={errors.dueDate}
            placeholder="DD/MM/AAAA"
            keyboardType="number-pad"
            maxLength={10}
          />
        </View>

        <Text style={styles.sectionTitle}>Pagamento</Text>
        <View style={styles.card}>
          <SegmentedControl
            options={PAYMENT_STATUS_OPTIONS}
            value={form.paymentStatus}
            onChange={changePaymentStatus}
            accessibilityLabel="Situação do pagamento"
          />
          {form.paymentStatus === 'paid' ? (
            <View style={styles.methodBlock}>
              <Text style={styles.methodLabel}>
                Forma de pagamento<Text style={styles.required}> *</Text>
              </Text>
              <SegmentedControl
                options={PAYMENT_METHODS}
                value={form.paymentMethod}
                onChange={(value) => updateField('paymentMethod', value)}
                accessibilityLabel="Forma de pagamento"
              />
              {errors.paymentMethod ? (
                <View style={styles.inlineErrorRow}>
                  <MaterialCommunityIcons name="alert-circle-outline" size={15} color={colors.danger} />
                  <Text style={styles.inlineError}>{errors.paymentMethod}</Text>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>

        <Text style={styles.sectionTitle}>Status</Text>
        <StatusSelector value={form.status} onChange={(value) => updateField('status', value)} />

        <Text style={styles.sectionTitle}>Observações gerais</Text>
        <View style={styles.card}>
          <FormField
            label="Vale para o pedido inteiro"
            value={form.notes}
            onChangeText={(text) => updateField('notes', text)}
            error={errors.notes}
            hint={`${form.notes.length}/${NOTES_MAX_LENGTH} · Detalhes de cada peça ficam no próprio serviço, acima.`}
            placeholder="Ex.: cliente alérgico a amaciante, entregar após as 17h"
            multiline
            maxLength={NOTES_MAX_LENGTH + 20}
          />
        </View>

        <View style={styles.summary}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryDetail}>Serviços</Text>
            <Text style={styles.summaryDetail}>{formatCurrency(itemsTotal)}</Text>
          </View>
          {deliveryFee > 0 ? (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryDetail}>Coleta e entrega</Text>
              <Text style={styles.summaryDetail}>{formatCurrency(deliveryFee)}</Text>
            </View>
          ) : null}
          <View style={[styles.summaryRow, styles.summaryTotalRow]}>
            <Text style={styles.summaryLabel}>Total</Text>
            <Text style={styles.summaryValue}>{formatCurrency(totalPrice)}</Text>
          </View>
        </View>

        <PrimaryButton
          title={isSaving ? 'Salvando...' : isEditing ? 'Salvar alterações' : 'Cadastrar pedido'}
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
        onSelect={addService}
        selectedKeys={form.items.map((item) => item.serviceKey)}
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
    gap: spacing.lg,
    borderWidth: 1,
    borderColor: colors.rule,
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
  methodBlock: {
    gap: spacing.sm,
  },
  methodLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.small,
    color: colors.ink,
  },
  required: {
    color: colors.danger,
  },
  summary: {
    backgroundColor: colors.mint,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryTotalRow: {
    marginTop: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  summaryLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.brandDeep,
  },
  summaryDetail: {
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
  },
  summaryValue: {
    fontFamily: fonts.displayHeavy,
    fontSize: fontSizes.title,
    color: colors.brandDeep,
  },
});
