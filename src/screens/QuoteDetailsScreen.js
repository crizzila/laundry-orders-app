import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import EmptyState from '../components/EmptyState';
import InfoRow from '../components/InfoRow';
import PrimaryButton from '../components/PrimaryButton';
import { getQuoteStatus } from '../constants/quote-status';
import { deleteQuote, getQuoteById, updateQuote } from '../storage/quote-storage';
import { colors } from '../theme/colors';
import { radius, shadow, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { formatCurrency, formatDateTime, formatOrderCode, formatPhone, formatQuantity } from '../utils/format';
import { calculateQuoteItemTotal, calculateQuoteTotal } from '../utils/quote-html';
import { printQuote, shareQuotePdf } from '../utils/quote-pdf';

export default function QuoteDetailsScreen({ route, navigation }) {
  const { quoteId } = route.params;
  const [quote, setQuote] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [busyAction, setBusyAction] = useState(null);

  async function loadQuote() {
    try {
      setQuote(await getQuoteById(quoteId));
    } catch (error) {
      Alert.alert('Erro ao carregar', 'Não foi possível ler este orçamento no aparelho.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadQuote);
    return unsubscribe;
  }, [navigation, quoteId]);

  async function handleShare() {
    try {
      setBusyAction('share');
      await shareQuotePdf(quote);
      // Depois de compartilhar, o rascunho passa a "Enviado".
      if (quote.status === 'draft') {
        setQuote(await updateQuote(quoteId, { status: 'sent', sentAt: new Date().toISOString() }));
      }
    } catch (error) {
      Alert.alert('Não foi possível gerar o PDF', error?.message || 'Tente novamente.');
    } finally {
      setBusyAction(null);
    }
  }

  async function handlePrint() {
    try {
      setBusyAction('print');
      await printQuote(quote);
    } catch (error) {
      Alert.alert('Não foi possível abrir a visualização', 'Tente novamente.');
    } finally {
      setBusyAction(null);
    }
  }

  async function confirmDelete() {
    try {
      await deleteQuote(quoteId);
      navigation.goBack();
    } catch (error) {
      Alert.alert('Erro ao excluir', 'Não foi possível excluir o orçamento. Tente novamente.');
    }
  }

  function handleDelete() {
    Alert.alert('Excluir orçamento?', `O orçamento ${formatOrderCode(quote.code)} de ${quote.clientName} será apagado deste aparelho.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: confirmDelete },
    ]);
  }

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.brand} />
      </View>
    );
  }

  if (!quote) {
    return (
      <View style={styles.centered}>
        <EmptyState icon="file-question-outline" title="Orçamento não encontrado" message="Ele pode ter sido excluído." />
      </View>
    );
  }

  const status = getQuoteStatus(quote.status);
  const total = calculateQuoteTotal(quote.items);
  const isBusy = Boolean(busyAction);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View style={styles.heroTexts}>
            <Text style={styles.code}>Orçamento {formatOrderCode(quote.code)}</Text>
            <Text style={styles.name}>{quote.clientName}</Text>
            <Text style={styles.created}>Criado em {formatDateTime(quote.createdAt)}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: status.softColor }]}>
            <MaterialCommunityIcons name={status.icon} size={15} color={status.color} />
            <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
          </View>
        </View>
      </View>

      <Pressable
        onPress={handleShare}
        disabled={isBusy}
        accessibilityRole="button"
        accessibilityLabel="Gerar PDF e enviar pelo WhatsApp"
        style={({ pressed }) => [styles.whatsButton, (pressed || isBusy) && styles.whatsPressed]}
      >
        {busyAction === 'share' ? (
          <ActivityIndicator color={colors.white} />
        ) : (
          <MaterialCommunityIcons name="whatsapp" size={24} color={colors.white} />
        )}
        <View style={styles.whatsTexts}>
          <Text style={styles.whatsTitle}>{busyAction === 'share' ? 'Gerando PDF...' : 'Enviar PDF pelo WhatsApp'}</Text>
          <Text style={styles.whatsSubtitle}>Abre o menu de compartilhar: escolha o WhatsApp e o contato</Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={22} color={colors.white} />
      </Pressable>

      <PrimaryButton
        title={busyAction === 'print' ? 'Abrindo...' : 'Visualizar / imprimir PDF'}
        icon="printer-outline"
        variant="secondary"
        onPress={handlePrint}
        disabled={isBusy}
      />

      <Text style={styles.sectionTitle}>Cliente</Text>
      <View style={styles.card}>
        <InfoRow icon="account-outline" label="Nome" value={quote.clientName} isLast={!quote.clientPhone && !quote.clientAddress && !quote.clientReference} />
        {quote.clientPhone ? (
          <InfoRow icon="phone-outline" label="Telefone" value={formatPhone(quote.clientPhone)} isLast={!quote.clientAddress && !quote.clientReference} />
        ) : null}
        {quote.clientAddress ? <InfoRow icon="map-marker-outline" label="Endereço" value={quote.clientAddress} isLast={!quote.clientReference} /> : null}
        {quote.clientReference ? <InfoRow icon="map-marker-radius-outline" label="Referência" value={quote.clientReference} isLast /> : null}
      </View>

      {quote.services?.length ? (
        <>
          <Text style={styles.sectionTitle}>Descrição dos serviços</Text>
          <View style={[styles.card, styles.cardPadded]}>
            {quote.services.map((service, index) => (
              <View key={`service-${index}`} style={styles.serviceRow}>
                <MaterialCommunityIcons name="check-circle" size={18} color={colors.brand} />
                <Text style={styles.serviceText}>{service}</Text>
              </View>
            ))}
          </View>
        </>
      ) : null}

      <Text style={styles.sectionTitle}>Custo detalhado</Text>
      <View style={styles.card}>
        {quote.items.map((item, index) => (
          <View key={item.id || index} style={[styles.itemRow, index > 0 && styles.itemDivider]}>
            <View style={styles.itemTexts}>
              <Text style={styles.itemName}>
                {item.description}
                {item.color ? <Text style={styles.itemColor}> · {item.color}</Text> : null}
              </Text>
              <Text style={styles.itemDetail}>
                {formatQuantity(item.quantity)} × {formatCurrency(item.unitPrice)}
              </Text>
            </View>
            <Text style={styles.itemValue}>{formatCurrency(calculateQuoteItemTotal(item))}</Text>
          </View>
        ))}
      </View>

      {quote.notes ? (
        <View style={styles.notesCard}>
          <MaterialCommunityIcons name="note-text-outline" size={20} color={colors.warning} />
          <View style={styles.notesTexts}>
            <Text style={styles.notesTitle}>Observações</Text>
            <Text style={styles.notesText}>{quote.notes}</Text>
          </View>
        </View>
      ) : null}

      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total do orçamento</Text>
        <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
      </View>

      <View style={styles.actions}>
        {quote.status === 'approved' && quote.orderId ? (
          <PrimaryButton
            title="Ver pedido gerado"
            icon="clipboard-text-outline"
            onPress={() => navigation.navigate('OrderDetails', { orderId: quote.orderId })}
          />
        ) : (
          <PrimaryButton
            title="Cliente aprovou: virar pedido"
            icon="clipboard-check-outline"
            onPress={() => navigation.navigate('OrderForm', { fromQuoteId: quoteId })}
          />
        )}
        <View style={styles.actionRow}>
          <PrimaryButton
            title="Editar"
            icon="pencil-outline"
            variant="secondary"
            style={styles.actionHalf}
            onPress={() => navigation.navigate('QuoteForm', { quoteId })}
          />
          <PrimaryButton title="Excluir" icon="trash-can-outline" variant="danger" style={styles.actionHalf} onPress={handleDelete} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl * 2,
    gap: spacing.md,
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.rule,
    ...shadow,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  heroTexts: {
    flex: 1,
  },
  code: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.caption,
    color: colors.brand,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  name: {
    fontFamily: fonts.display,
    fontSize: fontSizes.hero,
    color: colors.ink,
    marginTop: spacing.xs,
  },
  created: {
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
  },
  statusText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.small,
  },
  whatsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 64,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.whatsapp,
  },
  whatsPressed: {
    opacity: 0.85,
  },
  whatsTexts: {
    flex: 1,
  },
  whatsTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.white,
  },
  whatsSubtitle: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: 'rgba(255, 255, 255, 0.85)',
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
    paddingHorizontal: spacing.lg,
    borderWidth: 1,
    borderColor: colors.rule,
  },
  cardPadded: {
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  serviceText: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  itemDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  itemTexts: {
    flex: 1,
  },
  itemName: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  itemColor: {
    fontFamily: fonts.body,
    color: colors.inkSoft,
  },
  itemDetail: {
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
  },
  itemValue: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.brandDeep,
  },
  notesCard: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.warningSoft,
  },
  notesTexts: {
    flex: 1,
  },
  notesTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.small,
    color: colors.warning,
  },
  notesText: {
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    color: colors.ink,
    marginTop: spacing.xs,
    lineHeight: 21,
  },
  totalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.brandDeep,
  },
  totalLabel: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.body,
    color: colors.mint,
  },
  totalValue: {
    fontFamily: fonts.displayHeavy,
    fontSize: fontSizes.title + 4,
    color: colors.white,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionHalf: {
    flex: 1,
  },
});
