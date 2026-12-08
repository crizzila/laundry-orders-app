import { useEffect, useLayoutEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import FormField from '../components/FormField';
import OptionCard from '../components/OptionCard';
import PrimaryButton from '../components/PrimaryButton';
import StatusSelector from '../components/StatusSelector';
import { DEFAULT_STATUS } from '../constants/order-status';
import { SERVICES, calculateTotalPrice, getService } from '../constants/services';
import { createOrder, getOrderById, updateOrder } from '../storage/order-storage';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { brDateToIso, formatCurrency, formatPhone, isoDateToBr, maskDate, onlyDigits } from '../utils/format';
import { NOTES_MAX_LENGTH, parseQuantity, validateOrder } from '../utils/validate-order';

const EMPTY_FORM = {
  customerName: '',
  customerPhone: '',
  serviceType: SERVICES[0].key,
  quantity: '',
  dueDate: '',
  status: DEFAULT_STATUS,
  notes: '',
};

function orderToForm(order) {
  return {
    customerName: order.customerName,
    customerPhone: formatPhone(order.customerPhone),
    serviceType: order.serviceType,
    quantity: String(order.quantity).replace('.', ','),
    dueDate: isoDateToBr(order.dueDate),
    status: order.status,
    notes: order.notes || '',
  };
}

export default function OrderFormScreen({ route, navigation }) {
  const orderId = route.params?.orderId;
  const isEditing = Boolean(orderId);

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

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

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  }

  const service = getService(form.serviceType);
  const quantity = parseQuantity(form.quantity);
  const totalPrice = calculateTotalPrice(form.serviceType, quantity);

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
      serviceType: form.serviceType,
      quantity,
      dueDate: brDateToIso(form.dueDate),
      status: form.status,
      notes: form.notes.trim(),
      totalPrice,
    };

    try {
      setIsSaving(true);
      if (isEditing) {
        await updateOrder(orderId, orderData);
      } else {
        await createOrder(orderData);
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
            label="Telefone"
            required
            value={form.customerPhone}
            onChangeText={(text) => updateField('customerPhone', formatPhone(text))}
            error={errors.customerPhone}
            placeholder="(11) 98765-4321"
            keyboardType="phone-pad"
            maxLength={15}
          />
        </View>

        <Text style={styles.sectionTitle}>Serviço</Text>
        <View style={styles.optionsGrid}>
          {SERVICES.map((item) => (
            <View key={item.key} style={styles.optionCell}>
              <OptionCard
                icon={item.icon}
                title={item.label}
                subtitle={`${formatCurrency(item.price)} / ${item.unit}`}
                selected={form.serviceType === item.key}
                onPress={() => updateField('serviceType', item.key)}
              />
            </View>
          ))}
        </View>
        {errors.serviceType ? <Text style={styles.inlineError}>{errors.serviceType}</Text> : null}

        <Text style={styles.sectionTitle}>Quantidade e entrega</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <FormField
              style={styles.rowItem}
              label={`Quantidade (${service.unitPlural})`}
              required
              value={form.quantity}
              onChangeText={(text) => updateField('quantity', text.replace(/[^\d,.]/g, ''))}
              error={errors.quantity}
              placeholder={service.unit === 'kg' ? 'Ex.: 6,5' : 'Ex.: 12'}
              keyboardType={service.unit === 'kg' ? 'decimal-pad' : 'number-pad'}
              maxLength={6}
            />
            <FormField
              style={styles.rowItem}
              label="Entrega"
              required
              value={form.dueDate}
              onChangeText={(text) => updateField('dueDate', maskDate(text))}
              error={errors.dueDate}
              placeholder="DD/MM/AAAA"
              keyboardType="number-pad"
              maxLength={10}
            />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Status</Text>
        <StatusSelector value={form.status} onChange={(value) => updateField('status', value)} />

        <Text style={styles.sectionTitle}>Observações</Text>
        <View style={styles.card}>
          <FormField
            label="Cuidados com as peças"
            value={form.notes}
            onChangeText={(text) => updateField('notes', text)}
            error={errors.notes}
            hint={`${form.notes.length}/${NOTES_MAX_LENGTH} · Ex.: alérgico a amaciante, mancha na manga`}
            placeholder="Restrições, manchas ou pedidos especiais"
            multiline
            maxLength={NOTES_MAX_LENGTH + 20}
          />
        </View>

        <View style={styles.summary}>
          <View>
            <Text style={styles.summaryLabel}>Total estimado</Text>
            <Text style={styles.summaryDetail}>
              {Number.isFinite(quantity) && quantity > 0
                ? `${String(quantity).replace('.', ',')} ${service.unitPlural} × ${formatCurrency(service.price)}`
                : 'Informe a quantidade'}
            </Text>
          </View>
          <Text style={styles.summaryValue}>{formatCurrency(totalPrice)}</Text>
        </View>

        <PrimaryButton
          title={isSaving ? 'Salvando...' : isEditing ? 'Salvar alterações' : 'Cadastrar pedido'}
          icon="check"
          onPress={handleSubmit}
          disabled={isSaving}
        />
      </ScrollView>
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
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle,
    color: colors.brandDeep,
    marginTop: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.lg,
    borderWidth: 1,
    borderColor: colors.rule,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -spacing.xs,
  },
  optionCell: {
    width: '50%',
    padding: spacing.xs,
  },
  inlineError: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.caption,
    color: colors.danger,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  rowItem: {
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
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.small,
    color: colors.brandDeep,
  },
  summaryDetail: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.inkSoft,
    marginTop: 2,
  },
  summaryValue: {
    fontFamily: fonts.displayHeavy,
    fontSize: fontSizes.title,
    color: colors.brandDeep,
  },
});
