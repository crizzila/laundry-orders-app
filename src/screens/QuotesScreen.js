import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import EmptyState from '../components/EmptyState';
import FloatingActionButton from '../components/FloatingActionButton';
import { getQuoteStatus } from '../constants/quote-status';
import { getQuotes } from '../storage/quote-storage';
import { colors } from '../theme/colors';
import { radius, shadow, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { formatCurrency, formatDateTime, formatOrderCode } from '../utils/format';
import { calculateQuoteTotal } from '../utils/quote-html';

export default function QuotesScreen({ navigation }) {
  const [quotes, setQuotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [search, setSearch] = useState('');

  async function loadQuotes() {
    try {
      setLoadError(null);
      setQuotes(await getQuotes());
    } catch (error) {
      setLoadError('Não foi possível carregar os orçamentos salvos.');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadQuotes);
    return unsubscribe;
  }, [navigation]);

  const visibleQuotes = useMemo(() => {
    const term = search.trim().toLowerCase();
    return quotes
      .filter((quote) => !term || quote.clientName.toLowerCase().includes(term) || String(quote.code) === term.replace(/\D/g, ''))
      .sort((a, b) => b.code - a.code);
  }, [quotes, search]);

  function openNewQuote() {
    navigation.navigate('QuoteForm');
  }

  return (
    <View style={styles.screen}>
      <View style={styles.toolbar}>
        <View style={styles.banner}>
          <MaterialCommunityIcons name="file-document-outline" size={22} color={colors.white} />
          <Text style={styles.bannerText}>Monte o orçamento, gere o PDF e envie pelo WhatsApp.</Text>
        </View>
        <View style={styles.searchBox}>
          <MaterialCommunityIcons name="magnify" size={22} color={colors.inkMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Buscar por cliente ou nº"
            placeholderTextColor={colors.inkMuted}
            style={styles.searchInput}
            returnKeyType="search"
            accessibilityLabel="Buscar orçamentos"
          />
        </View>
      </View>

      <FlatList
        data={visibleQuotes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => {
          const status = getQuoteStatus(item.status);
          return (
            <Pressable
              onPress={() => navigation.navigate('QuoteDetails', { quoteId: item.id })}
              accessibilityRole="button"
              accessibilityLabel={`Orçamento ${formatOrderCode(item.code)} de ${item.clientName}, ${status.label}`}
              style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
            >
              <View style={styles.iconWrap}>
                <MaterialCommunityIcons name="file-document-outline" size={24} color={colors.brand} />
              </View>
              <View style={styles.body}>
                <View style={styles.topRow}>
                  <Text style={styles.name} numberOfLines={1}>
                    {item.clientName}
                  </Text>
                  <Text style={styles.price}>{formatCurrency(calculateQuoteTotal(item.items))}</Text>
                </View>
                <Text style={styles.meta}>
                  {formatOrderCode(item.code)} · {item.items.length} {item.items.length === 1 ? 'item' : 'itens'} · {formatDateTime(item.createdAt)}
                </Text>
                <View style={[styles.statusBadge, { backgroundColor: status.softColor }]}>
                  <MaterialCommunityIcons name={status.icon} size={13} color={status.color} />
                  <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
                </View>
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator size="large" color={colors.brand} style={styles.loader} />
          ) : loadError ? (
            <EmptyState icon="alert-circle-outline" title="Algo deu errado" message={loadError} actionLabel="Tentar de novo" onAction={loadQuotes} />
          ) : search ? (
            <EmptyState icon="magnify" title="Nada encontrado" message="Nenhum orçamento corresponde à busca." />
          ) : (
            <EmptyState
              icon="file-document-edit-outline"
              title="Nenhum orçamento ainda"
              message="Crie um orçamento para empresas ou clientes com muitas peças e envie o PDF pelo WhatsApp."
              actionLabel="Criar orçamento"
              onAction={openNewQuote}
            />
          )
        }
      />

      <FloatingActionButton icon="file-document-edit-outline" accessibilityLabel="Criar novo orçamento" onPress={openNewQuote} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  toolbar: {
    backgroundColor: colors.brand,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    gap: spacing.md,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  bannerText: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.small,
    color: colors.mint,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 50,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    color: colors.ink,
    paddingVertical: spacing.sm,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: 110,
    flexGrow: 1,
  },
  separator: {
    height: spacing.md,
  },
  loader: {
    marginTop: spacing.xxl,
  },
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.rule,
    ...shadow,
  },
  cardPressed: {
    backgroundColor: colors.mintSoft,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  name: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle,
    color: colors.ink,
  },
  price: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.brandDeep,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    marginTop: spacing.xs,
  },
  statusText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.caption,
  },
});
