import { useLayoutEffect } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import PrimaryButton from '../components/PrimaryButton';
import { SERVICES } from '../constants/services';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';

export default function OrderFormScreen({ route, navigation }) {
  const orderId = route.params?.orderId;

  useLayoutEffect(() => {
    navigation.setOptions({ title: orderId ? 'Editar pedido' : 'Novo pedido' });
  }, [navigation, orderId]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Nome do cliente</Text>
      <TextInput style={styles.input} placeholder="Ex.: Mariana Souza" />

      <Text style={styles.label}>Telefone</Text>
      <TextInput style={styles.input} placeholder="(11) 98765-4321" />

      <Text style={styles.label}>Serviço</Text>
      {SERVICES.map((service) => (
        <View key={service.key} style={styles.option}>
          <Text style={styles.optionText}>{service.label}</Text>
        </View>
      ))}

      <PrimaryButton title="Salvar pedido" icon="check" onPress={() => {}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  label: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.small,
    color: colors.ink,
  },
  input: {
    minHeight: 48,
    borderWidth: 1.5,
    borderColor: colors.rule,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.body,
  },
  option: {
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  optionText: {
    fontFamily: fonts.bodyMedium,
    color: colors.ink,
  },
});
