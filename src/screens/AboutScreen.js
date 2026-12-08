import { useState } from 'react';
import { Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';

import PixCard from '../components/PixCard';
import PrimaryButton from '../components/PrimaryButton';
import { LAVASEC_INFO, getOpenStatus, getOpeningHoursRows } from '../constants/lavasec-info';
import { DELIVERY_FEE, getServicesByCategory } from '../constants/services';
import useCatalog from '../hooks/use-catalog';
import { colors } from '../theme/colors';
import { radius, shadow, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { buildWhatsAppUrl, formatCurrency } from '../utils/format';

const logo = require('../../assets/images/logo.png');

async function openLink(url) {
  try {
    await Linking.openURL(url);
  } catch (error) {
    Alert.alert('Não foi possível abrir', 'Verifique se há um navegador ou app compatível instalado.');
  }
}

export default function AboutScreen({ navigation }) {
  const isFocused = useIsFocused();
  const { categories, services: allServices } = useCatalog(isFocused);
  const [openCategory, setOpenCategory] = useState(categories[0].key);
  const openStatus = getOpenStatus();
  const hoursRows = getOpeningHoursRows();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.logoRing}>
          <Image source={logo} style={styles.logo} accessibilityLabel="Logo da Lavanderia LavaSec" />
        </View>
        <Text style={styles.tagline}>{LAVASEC_INFO.tagline.toUpperCase()}</Text>
        <Text style={styles.brandName}>{LAVASEC_INFO.name}</Text>
        <View style={[styles.openPill, !openStatus.isOpen && styles.closedPill]}>
          <View style={[styles.openDot, !openStatus.isOpen && styles.closedDot]} />
          <Text style={[styles.openText, !openStatus.isOpen && styles.closedText]}>{openStatus.text}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.mapArt} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={[styles.street, styles.streetOne]} />
          <View style={[styles.street, styles.streetTwo]} />
          <View style={[styles.street, styles.streetThree]} />
          <View style={styles.pin}>
            <MaterialCommunityIcons name="map-marker-radius-outline" size={30} color={colors.white} />
          </View>
        </View>

        <View style={styles.addressBlock}>
          <Text style={styles.cardTitle}>Onde estamos</Text>
          <Text style={styles.addressMain}>{LAVASEC_INFO.street}</Text>
          <Text style={styles.addressSub}>
            {LAVASEC_INFO.district} · {LAVASEC_INFO.city}
          </Text>
          <Text style={styles.addressSub}>{LAVASEC_INFO.zipCode}</Text>
        </View>

        <PrimaryButton
          title="Ver no Google Maps"
          icon="google-maps"
          onPress={() => openLink(LAVASEC_INFO.mapsUrl)}
          accessibilityLabel="Abrir a página da LavaSec no Google Maps"
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Horário de funcionamento</Text>
        {hoursRows.map((row) => (
          <View key={row.days} style={styles.hoursRow}>
            <Text style={styles.hoursDays}>{row.days}</Text>
            <Text style={[styles.hoursText, row.text === 'Fechado' && styles.hoursClosed]}>{row.text}</Text>
          </View>
        ))}
        <View style={styles.deliveryInfo}>
          <MaterialCommunityIcons name="truck-delivery-outline" size={20} color={colors.info} />
          <Text style={styles.deliveryText}>Coleta e entrega na região por {formatCurrency(DELIVERY_FEE)}</Text>
        </View>
      </View>

      {LAVASEC_INFO.whatsapp ? (
        <ContactCard
          icon="whatsapp"
          iconColor={colors.whatsapp}
          label="Fale com a gente"
          value="WhatsApp da LavaSec"
          onPress={() => openLink(buildWhatsAppUrl(LAVASEC_INFO.whatsapp, 'Olá! Gostaria de fazer um orçamento.'))}
        />
      ) : null}

      <Text style={styles.sectionTitle}>Pix da LavaSec</Text>
      <Text style={styles.sectionHint}>Copie a chave ou a mensagem pronta e cole na conversa do cliente.</Text>
      <View style={styles.pixWrap}>
        <PixCard />
      </View>

      <ContactCard
        icon="instagram"
        iconColor={colors.brandDeep}
        label="Siga no Instagram"
        value={LAVASEC_INFO.instagramHandle}
        onPress={() => openLink(LAVASEC_INFO.instagramUrl)}
      />

      <Text style={styles.sectionTitle}>Tabela de preços</Text>
      <View style={styles.card}>
        {categories.map((category, categoryIndex) => {
          const isOpen = openCategory === category.key;
          const services = getServicesByCategory(category.key, allServices);
          return (
            <View key={category.key} style={categoryIndex > 0 && styles.categoryDivider}>
              <Pressable
                onPress={() => setOpenCategory(isOpen ? null : category.key)}
                accessibilityRole="button"
                accessibilityState={{ expanded: isOpen }}
                accessibilityLabel={`${category.label}, ${services.length} serviços`}
                style={styles.categoryHeader}
              >
                <View style={styles.priceIcon}>
                  <MaterialCommunityIcons name={category.icon} size={20} color={colors.brand} />
                </View>
                <Text style={styles.categoryName}>{category.label}</Text>
                <Text style={styles.categoryCount}>{services.length}</Text>
                <MaterialCommunityIcons name={isOpen ? 'chevron-up' : 'chevron-down'} size={22} color={colors.inkMuted} />
              </Pressable>

              {isOpen
                ? services.map((service) => (
                    <View key={service.key} style={styles.priceRow}>
                      <View style={styles.priceTexts}>
                        <Text style={styles.priceName}>{service.label}</Text>
                        {service.description ? <Text style={styles.priceDescription}>{service.description}</Text> : null}
                      </View>
                      <View style={styles.priceValueBox}>
                        <Text style={styles.priceValue}>{formatCurrency(service.price)}</Text>
                        <Text style={styles.priceUnit}>por {service.unit}</Text>
                      </View>
                    </View>
                  ))
                : null}
            </View>
          );
        })}
      </View>

      <View style={styles.pixWrap}>
        <PrimaryButton
          title="Gerenciar catálogo e categorias"
          icon="playlist-edit"
          variant="secondary"
          onPress={() => navigation.navigate('Catalog')}
        />
      </View>

      <View style={styles.footer}>
        <MaterialCommunityIcons name="cellphone-lock" size={16} color={colors.inkMuted} />
        <Text style={styles.footerText}>Pedidos e orçamentos ficam salvos apenas neste aparelho.</Text>
      </View>
    </ScrollView>
  );
}

function ContactCard({ icon, iconColor, label, value, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="link"
      accessibilityLabel={`${label}: ${value}`}
      style={({ pressed }) => [styles.contactCard, pressed && styles.pressed]}
    >
      <View style={[styles.contactIcon, { backgroundColor: iconColor }]}>
        <MaterialCommunityIcons name={icon} size={26} color={colors.white} />
      </View>
      <View style={styles.contactTexts}>
        <Text style={styles.contactLabel}>{label}</Text>
        <Text style={styles.contactValue}>{value}</Text>
      </View>
      <MaterialCommunityIcons name="chevron-right" size={24} color={colors.inkMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
  hero: {
    alignItems: 'center',
    backgroundColor: colors.brand,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    marginBottom: spacing.sm,
  },
  logoRing: {
    width: 132,
    height: 132,
    borderRadius: 66,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 116,
    height: 116,
  },
  tagline: {
    marginTop: spacing.lg,
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.caption,
    letterSpacing: 2,
    color: colors.mint,
  },
  brandName: {
    marginTop: spacing.xs,
    fontFamily: fonts.displayHeavy,
    fontSize: fontSizes.hero,
    color: colors.white,
  },
  openPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.mint,
  },
  closedPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  openDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.brandBright,
  },
  closedDot: {
    backgroundColor: '#F4B9B5',
  },
  openText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.small,
    color: colors.brandDeep,
  },
  closedText: {
    color: colors.white,
  },
  card: {
    marginHorizontal: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.rule,
    gap: spacing.md,
    ...shadow,
  },
  mapArt: {
    height: 120,
    borderRadius: radius.md,
    backgroundColor: colors.mint,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  street: {
    position: 'absolute',
    backgroundColor: colors.white,
    height: 14,
    width: '160%',
  },
  streetOne: {
    top: 28,
    transform: [{ rotate: '-8deg' }],
  },
  streetTwo: {
    top: 78,
    transform: [{ rotate: '6deg' }],
  },
  streetThree: {
    width: 14,
    height: '200%',
    left: '62%',
    transform: [{ rotate: '18deg' }],
  },
  pin: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.brand,
    borderWidth: 4,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressBlock: {
    gap: 2,
  },
  cardTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.caption,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.brand,
  },
  addressMain: {
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle + 1,
    color: colors.ink,
  },
  addressSub: {
    fontFamily: fonts.body,
    fontSize: fontSizes.body,
    color: colors.inkSoft,
  },
  hoursRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  hoursDays: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  hoursText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.brandDeep,
  },
  hoursClosed: {
    color: colors.danger,
  },
  deliveryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.infoSoft,
  },
  deliveryText: {
    flex: 1,
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.small,
    color: colors.info,
  },
  contactCard: {
    marginHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 72,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.rule,
  },
  pressed: {
    backgroundColor: colors.mintSoft,
  },
  contactIcon: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contactTexts: {
    flex: 1,
  },
  contactLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
  },
  contactValue: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.subtitle,
    color: colors.ink,
  },
  pixWrap: {
    marginHorizontal: spacing.lg,
  },
  sectionHint: {
    marginHorizontal: spacing.lg,
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
    marginTop: -spacing.sm,
  },
  sectionTitle: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle,
    color: colors.brandDeep,
  },
  categoryDivider: {
    borderTopWidth: 1,
    borderTopColor: colors.rule,
    paddingTop: spacing.md,
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: 44,
  },
  categoryName: {
    flex: 1,
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  categoryCount: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.small,
    color: colors.inkMuted,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingLeft: 38 + spacing.md,
  },
  priceIcon: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceTexts: {
    flex: 1,
  },
  priceName: {
    fontFamily: fonts.bodySemiBold,
    fontSize: fontSizes.body,
    color: colors.ink,
  },
  priceDescription: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.inkSoft,
  },
  priceValueBox: {
    alignItems: 'flex-end',
  },
  priceValue: {
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle,
    color: colors.brandDeep,
  },
  priceUnit: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.inkMuted,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  footerText: {
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.inkMuted,
  },
});
