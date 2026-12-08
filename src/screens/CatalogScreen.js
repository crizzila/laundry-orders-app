import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import FormField from '../components/FormField';
import PrimaryButton from '../components/PrimaryButton';
import ServiceForm from '../components/ServiceForm';
import { CATEGORY_ICON_OPTIONS, CUSTOM_SERVICE_ICON, getServicesByCategory } from '../constants/services';
import useCatalog from '../hooks/use-catalog';
import { createCategory, deleteCategory, deleteService, saveService, updateCategory } from '../storage/catalog-storage';
import { colors } from '../theme/colors';
import { radius, spacing, TOUCH_SIZE } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { formatCurrency } from '../utils/format';

// Catálogo de serviços: mostra a tabela fixa da LavaSec e permite criar
// categorias e serviços próprios para o que a tabela não cobre.
export default function CatalogScreen({ navigation }) {
  const [isFocused, setIsFocused] = useState(true);
  const { categories, services, reload } = useCatalog(isFocused);
  const [categoryForm, setCategoryForm] = useState(null); // { key?, label, icon }
  const [categoryError, setCategoryError] = useState(null);
  const [serviceEditor, setServiceEditor] = useState(null); // { service?, category }

  useEffect(() => {
    const onFocus = navigation.addListener('focus', () => setIsFocused(true));
    const onBlur = navigation.addListener('blur', () => setIsFocused(false));
    return () => {
      onFocus();
      onBlur();
    };
  }, [navigation]);

  async function handleSaveCategory() {
    const label = categoryForm.label.trim();
    if (label.length < 2) {
      setCategoryError('Dê um nome à categoria (mínimo de 2 letras).');
      return;
    }
    const duplicated = categories.some((item) => item.key !== categoryForm.key && item.label.toLowerCase() === label.toLowerCase());
    if (duplicated) {
      setCategoryError('Já existe uma categoria com esse nome.');
      return;
    }
    try {
      if (categoryForm.key) {
        await updateCategory(categoryForm.key, { label, icon: categoryForm.icon });
      } else {
        await createCategory({ label, icon: categoryForm.icon });
      }
      setCategoryForm(null);
      reload();
    } catch (error) {
      Alert.alert('Erro ao salvar', 'Não foi possível salvar a categoria. Tente novamente.');
    }
  }

  function handleDeleteCategory(category) {
    const count = getServicesByCategory(category.key, services).length;
    Alert.alert(
      'Excluir categoria?',
      count > 0
        ? `"${category.label}" e os ${count} serviços dela saem do catálogo. Pedidos já feitos não mudam.`
        : `"${category.label}" sai do catálogo.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteCategory(category.key);
              reload();
            } catch (error) {
              Alert.alert('Erro ao excluir', 'Tente novamente.');
            }
          },
        },
      ]
    );
  }

  async function handleSaveService({ saveToCatalog, ...values }) {
    try {
      await saveService({ ...values, icon: values.icon || CUSTOM_SERVICE_ICON });
      setServiceEditor(null);
      reload();
    } catch (error) {
      Alert.alert('Erro ao salvar', 'Não foi possível salvar o serviço. Tente novamente.');
    }
  }

  function handleDeleteService(service) {
    Alert.alert('Excluir serviço?', `"${service.label}" sai do catálogo. Pedidos já feitos não mudam.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteService(service.key);
            reload();
          } catch (error) {
            Alert.alert('Erro ao excluir', 'Tente novamente.');
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.banner}>
          <MaterialCommunityIcons name="tag-multiple-outline" size={22} color={colors.brandDeep} />
          <Text style={styles.bannerText}>
            Crie categorias e serviços para o que a tabela não cobre. Eles aparecem na hora de montar pedidos e orçamentos.
          </Text>
        </View>

        {categoryForm ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{categoryForm.key ? 'Editar categoria' : 'Nova categoria'}</Text>
            <FormField
              label="Nome da categoria"
              required
              value={categoryForm.label}
              onChangeText={(text) => {
                setCategoryForm((current) => ({ ...current, label: text }));
                setCategoryError(null);
              }}
              error={categoryError}
              placeholder="Ex.: Artigos de bebê"
              maxLength={30}
            />
            <Text style={styles.label}>Ícone</Text>
            <View style={styles.iconGrid}>
              {CATEGORY_ICON_OPTIONS.map((icon) => {
                const selected = icon === categoryForm.icon;
                return (
                  <Pressable
                    key={icon}
                    onPress={() => setCategoryForm((current) => ({ ...current, icon }))}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    accessibilityLabel={`Ícone ${icon}`}
                    style={[styles.iconOption, selected && styles.iconOptionSelected]}
                  >
                    <MaterialCommunityIcons name={icon} size={22} color={selected ? colors.white : colors.brand} />
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.row}>
              <PrimaryButton title="Cancelar" variant="secondary" style={styles.flex} onPress={() => setCategoryForm(null)} />
              <PrimaryButton title="Salvar" icon="check" style={styles.flex} onPress={handleSaveCategory} />
            </View>
          </View>
        ) : (
          <PrimaryButton
            title="Nova categoria"
            icon="folder-plus-outline"
            variant="secondary"
            onPress={() => {
              setCategoryError(null);
              setCategoryForm({ label: '', icon: CATEGORY_ICON_OPTIONS[0] });
            }}
          />
        )}

        {categories.map((category) => {
          const categoryServices = getServicesByCategory(category.key, services);
          return (
            <View key={category.key} style={styles.card}>
              <View style={styles.categoryHeader}>
                <View style={styles.categoryIcon}>
                  <MaterialCommunityIcons name={category.icon} size={20} color={colors.brand} />
                </View>
                <View style={styles.flex}>
                  <Text style={styles.categoryName}>{category.label}</Text>
                  <Text style={styles.categoryMeta}>
                    {category.custom ? 'Categoria personalizada' : 'Tabela LavaSec'} · {categoryServices.length}{' '}
                    {categoryServices.length === 1 ? 'serviço' : 'serviços'}
                  </Text>
                </View>
                {category.custom ? (
                  <>
                    <IconButton
                      icon="pencil-outline"
                      label={`Editar categoria ${category.label}`}
                      onPress={() => {
                        setCategoryError(null);
                        setCategoryForm({ key: category.key, label: category.label, icon: category.icon });
                      }}
                    />
                    <IconButton
                      icon="trash-can-outline"
                      color={colors.danger}
                      label={`Excluir categoria ${category.label}`}
                      onPress={() => handleDeleteCategory(category)}
                    />
                  </>
                ) : null}
              </View>

              {categoryServices.map((service) => (
                <View key={service.key} style={styles.serviceRow}>
                  <View style={styles.flex}>
                    <Text style={styles.serviceName}>{service.label}</Text>
                    {service.description ? <Text style={styles.serviceDescription}>{service.description}</Text> : null}
                  </View>
                  <View style={styles.priceBox}>
                    <Text style={styles.price}>{formatCurrency(service.price)}</Text>
                    <Text style={styles.unit}>por {service.unit}</Text>
                  </View>
                  {service.custom ? (
                    <>
                      <IconButton
                        icon="pencil-outline"
                        label={`Editar ${service.label}`}
                        onPress={() => setServiceEditor({ service, category: service.category })}
                      />
                      <IconButton
                        icon="trash-can-outline"
                        color={colors.danger}
                        label={`Excluir ${service.label}`}
                        onPress={() => handleDeleteService(service)}
                      />
                    </>
                  ) : null}
                </View>
              ))}

              <Pressable
                onPress={() => setServiceEditor({ category: category.key })}
                accessibilityRole="button"
                accessibilityLabel={`Adicionar serviço em ${category.label}`}
                style={styles.addLink}
              >
                <MaterialCommunityIcons name="plus" size={18} color={colors.brand} />
                <Text style={styles.addLinkText}>Adicionar serviço</Text>
              </Pressable>
            </View>
          );
        })}

        <Text style={styles.footnote}>
          Os serviços da tabela LavaSec ficam fixos no app. Os personalizados podem ser editados ou excluídos sem afetar
          pedidos já cadastrados, porque cada pedido guarda uma cópia do nome e do preço.
        </Text>
      </ScrollView>

      <Modal
        visible={Boolean(serviceEditor)}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setServiceEditor(null)}
      >
        <SafeAreaView style={styles.modal} edges={['top', 'bottom']}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{serviceEditor?.service ? 'Editar serviço' : 'Novo serviço'}</Text>
          </View>
          <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            {serviceEditor ? (
              <ServiceForm
                initialService={serviceEditor.service}
                categories={categories}
                initialCategory={serviceEditor.category}
                onSubmit={handleSaveService}
                onCancel={() => setServiceEditor(null)}
              />
            ) : null}
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

function IconButton({ icon, label, onPress, color = colors.brandDeep }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={6} style={styles.iconButton}>
      <MaterialCommunityIcons name={icon} size={20} color={color} />
    </Pressable>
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
  flex: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.mint,
  },
  bannerText: {
    flex: 1,
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.small,
    color: colors.brandDeep,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.rule,
  },
  cardTitle: {
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle,
    color: colors.brandDeep,
  },
  label: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.small,
    color: colors.ink,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  iconOption: {
    width: TOUCH_SIZE,
    height: TOUCH_SIZE,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.mint,
  },
  iconOptionSelected: {
    backgroundColor: colors.brand,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  categoryIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryName: {
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle,
    color: colors.ink,
  },
  categoryMeta: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.inkSoft,
  },
  iconButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  serviceName: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  serviceDescription: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.inkSoft,
  },
  priceBox: {
    alignItems: 'flex-end',
  },
  price: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.brandDeep,
  },
  unit: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.inkMuted,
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
  footnote: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.inkMuted,
    lineHeight: 18,
  },
  modal: {
    flex: 1,
    backgroundColor: colors.background,
  },
  modalHeader: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
    backgroundColor: colors.brand,
  },
  modalTitle: {
    fontFamily: fonts.display,
    fontSize: fontSizes.title,
    color: colors.white,
  },
});
