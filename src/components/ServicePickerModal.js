import { useEffect, useState } from 'react';
import { Alert, FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import ServiceForm from './ServiceForm';
import { CUSTOM_SERVICE_ICON, getServicesByCategory } from '../constants/services';
import useCatalog from '../hooks/use-catalog';
import { saveService } from '../storage/catalog-storage';
import { colors } from '../theme/colors';
import { radius, spacing, TOUCH_SIZE } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { formatCurrency } from '../utils/format';

// Janela com o catálogo (fixo + personalizado) separado por categoria.
// Tocar em um serviço o adiciona. "Serviço avulso" cria um item só para este pedido,
// com a opção de salvá-lo no catálogo. "onManage" (opcional) abre a tela do catálogo.
export default function ServicePickerModal({ visible, onClose, onSelect, onManage, selectedKeys = [] }) {
  const { categories, services: allServices } = useCatalog(visible);
  const [category, setCategory] = useState(categories[0].key);
  const [mode, setMode] = useState('list');
  const services = getServicesByCategory(category, allServices);

  useEffect(() => {
    if (visible) setMode('list');
  }, [visible]);

  useEffect(() => {
    if (!categories.some((item) => item.key === category)) setCategory(categories[0].key);
  }, [categories, category]);

  async function handleOneOff({ saveToCatalog, ...values }) {
    if (!saveToCatalog) {
      onSelect({ ...values, key: null, icon: CUSTOM_SERVICE_ICON });
      return;
    }
    try {
      const saved = await saveService({ ...values, icon: CUSTOM_SERVICE_ICON });
      onSelect(saved);
    } catch (error) {
      Alert.alert('Erro ao salvar', 'Não foi possível salvar o serviço no catálogo. Tente novamente.');
    }
  }

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet">
      <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>{mode === 'oneoff' ? 'Serviço avulso' : 'Adicionar serviço'}</Text>
            <Text style={styles.subtitle}>
              {mode === 'oneoff' ? 'Para algo fora da tabela ou especial' : 'Escolha a categoria e toque no serviço'}
            </Text>
          </View>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Fechar lista de serviços"
            hitSlop={10}
            style={styles.closeButton}
          >
            <MaterialCommunityIcons name="close" size={24} color={colors.white} />
          </Pressable>
        </View>

        {mode === 'oneoff' ? (
          <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ServiceForm
              categories={categories}
              initialCategory={category}
              showSaveToggle
              submitLabel="Adicionar"
              onSubmit={handleOneOff}
              onCancel={() => setMode('list')}
            />
          </KeyboardAvoidingView>
        ) : (
        <>
        <View style={styles.quickRow}>
          <Pressable
            onPress={() => setMode('oneoff')}
            accessibilityRole="button"
            accessibilityLabel="Adicionar serviço avulso"
            style={({ pressed }) => [styles.quickButton, pressed && styles.rowPressed]}
          >
            <MaterialCommunityIcons name="lightning-bolt-outline" size={18} color={colors.brandDeep} />
            <Text style={styles.quickText}>Serviço avulso</Text>
          </Pressable>
          {onManage ? (
            <Pressable
              onPress={onManage}
              accessibilityRole="button"
              accessibilityLabel="Gerenciar catálogo e categorias"
              style={({ pressed }) => [styles.quickButton, pressed && styles.rowPressed]}
            >
              <MaterialCommunityIcons name="playlist-edit" size={18} color={colors.brandDeep} />
              <Text style={styles.quickText}>Gerenciar catálogo</Text>
            </Pressable>
          ) : null}
        </View>

        <View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
            {categories.map((item) => {
              const selected = item.key === category;
              return (
                <Pressable
                  key={item.key}
                  onPress={() => setCategory(item.key)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected }}
                  style={[styles.tab, selected && styles.tabSelected]}
                >
                  <MaterialCommunityIcons name={item.icon} size={18} color={selected ? colors.white : colors.brand} />
                  <Text style={[styles.tabText, selected && styles.tabTextSelected]}>{item.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <FlatList
          data={services}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <MaterialCommunityIcons name="tag-plus-outline" size={36} color={colors.inkMuted} />
              <Text style={styles.emptyText}>Nenhum serviço nesta categoria ainda.</Text>
              <Pressable onPress={() => setMode('oneoff')} accessibilityRole="button" hitSlop={12}>
                <Text style={styles.emptyLink}>Criar um serviço</Text>
              </Pressable>
            </View>
          }
          renderItem={({ item }) => {
            const alreadyAdded = selectedKeys.includes(item.key);
            return (
              <Pressable
                onPress={() => onSelect(item)}
                accessibilityRole="button"
                accessibilityLabel={`Adicionar ${item.label}, ${formatCurrency(item.price)} por ${item.unit}`}
                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
              >
                <View style={styles.iconWrap}>
                  <MaterialCommunityIcons name={item.icon || CUSTOM_SERVICE_ICON} size={24} color={colors.brand} />
                </View>
                <View style={styles.texts}>
                  <Text style={styles.name}>{item.label}</Text>
                  {item.description ? <Text style={styles.description}>{item.description}</Text> : null}
                  {item.custom ? <Text style={styles.customTag}>Personalizado</Text> : null}
                </View>
                <View style={styles.priceBox}>
                  <Text style={styles.price}>{formatCurrency(item.price)}</Text>
                  <Text style={styles.unit}>por {item.unit}</Text>
                </View>
                <MaterialCommunityIcons
                  name={alreadyAdded ? 'check-circle' : 'plus-circle'}
                  size={28}
                  color={alreadyAdded ? colors.brandBright : colors.brand}
                />
              </Pressable>
            );
          }}
        />
        </>
        )}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    backgroundColor: colors.brand,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: fontSizes.title,
    color: colors.white,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    color: colors.mint,
  },
  closeButton: {
    width: TOUCH_SIZE,
    height: TOUCH_SIZE,
    borderRadius: TOUCH_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  flex: {
    flex: 1,
  },
  quickRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  quickButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: TOUCH_SIZE,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.brandBright,
    borderStyle: 'dashed',
    backgroundColor: colors.surface,
  },
  quickText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.small,
    color: colors.brandDeep,
  },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    color: colors.inkSoft,
  },
  emptyLink: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.brand,
    textDecorationLine: 'underline',
  },
  customTag: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.caption,
    color: colors.info,
  },
  tabs: {
    gap: spacing.sm,
    padding: spacing.lg,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 42,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.rule,
    backgroundColor: colors.surface,
  },
  tabSelected: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  tabText: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.small,
    color: colors.brandDeep,
  },
  tabTextSelected: {
    color: colors.white,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  separator: {
    height: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.rule,
  },
  rowPressed: {
    backgroundColor: colors.mintSoft,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
  },
  name: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  description: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.inkSoft,
  },
  priceBox: {
    alignItems: 'flex-end',
  },
  price: {
    fontFamily: fonts.display,
    fontSize: fontSizes.body,
    color: colors.brandDeep,
  },
  unit: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.inkMuted,
  },
});
