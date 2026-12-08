import { useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { SERVICE_CATEGORIES, getServicesByCategory } from '../constants/services';
import { colors } from '../theme/colors';
import { radius, spacing, TOUCH_SIZE } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { formatCurrency } from '../utils/format';

// Janela com o catálogo separado por categoria. Tocar em um serviço o adiciona.
export default function ServicePickerModal({ visible, onClose, onSelect, selectedKeys = [] }) {
  const [category, setCategory] = useState(SERVICE_CATEGORIES[0].key);
  const services = getServicesByCategory(category);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="pageSheet">
      <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Adicionar serviço</Text>
            <Text style={styles.subtitle}>Escolha a categoria e toque no serviço</Text>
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

        <View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
            {SERVICE_CATEGORIES.map((item) => {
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
                  <MaterialCommunityIcons name={item.icon} size={24} color={colors.brand} />
                </View>
                <View style={styles.texts}>
                  <Text style={styles.name}>{item.label}</Text>
                  <Text style={styles.description}>{item.description}</Text>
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
