import { Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import PrimaryButton from '../components/PrimaryButton';
import { LAVASEC_INFO } from '../constants/lavasec-info';
import { SERVICES } from '../constants/services';
import { colors } from '../theme/colors';
import { radius, shadow, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { formatCurrency } from '../utils/format';

const logo = require('../../assets/images/logo.png');

async function openLink(url) {
  try {
    await Linking.openURL(url);
  } catch (error) {
    Alert.alert('Não foi possível abrir', 'Verifique se há um navegador ou app compatível instalado.');
  }
}

export default function AboutScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.logoRing}>
          <Image source={logo} style={styles.logo} accessibilityLabel="Logo da Lavanderia LavaSec" />
        </View>
        <Text style={styles.tagline}>{LAVASEC_INFO.tagline.toUpperCase()}</Text>
        <Text style={styles.brandName}>{LAVASEC_INFO.name}</Text>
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
          title="Como chegar"
          icon="navigation-variant-outline"
          onPress={() => openLink(LAVASEC_INFO.mapsUrl)}
          accessibilityLabel="Abrir o endereço da LavaSec no Google Maps"
        />
      </View>

      <Pressable
        onPress={() => openLink(LAVASEC_INFO.instagramUrl)}
        accessibilityRole="link"
        accessibilityLabel={`Abrir o Instagram ${LAVASEC_INFO.instagramHandle}`}
        style={({ pressed }) => [styles.instagramCard, pressed && styles.pressed]}
      >
        <View style={styles.instagramIcon}>
          <MaterialCommunityIcons name="instagram" size={26} color={colors.white} />
        </View>
        <View style={styles.instagramTexts}>
          <Text style={styles.instagramLabel}>Siga no Instagram</Text>
          <Text style={styles.instagramHandle}>{LAVASEC_INFO.instagramHandle}</Text>
        </View>
        <MaterialCommunityIcons name="chevron-right" size={24} color={colors.inkMuted} />
      </Pressable>

      <Text style={styles.sectionTitle}>Tabela de preços</Text>
      <View style={styles.card}>
        {SERVICES.map((service, index) => (
          <View key={service.key} style={[styles.priceRow, index < SERVICES.length - 1 && styles.priceDivider]}>
            <View style={styles.priceIcon}>
              <MaterialCommunityIcons name={service.icon} size={20} color={colors.brand} />
            </View>
            <View style={styles.priceTexts}>
              <Text style={styles.priceName}>{service.label}</Text>
              <Text style={styles.priceDescription}>{service.description}</Text>
            </View>
            <View style={styles.priceValueBox}>
              <Text style={styles.priceValue}>{formatCurrency(service.price)}</Text>
              <Text style={styles.priceUnit}>por {service.unit}</Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.footer}>
        <MaterialCommunityIcons name="cellphone-lock" size={16} color={colors.inkMuted} />
        <Text style={styles.footerText}>Os pedidos ficam salvos apenas neste aparelho.</Text>
      </View>
    </ScrollView>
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
    paddingBottom: spacing.xxl,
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
  card: {
    marginHorizontal: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.rule,
    gap: spacing.lg,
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
    marginBottom: spacing.xs,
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
  instagramCard: {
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
  instagramIcon: {
    width: 46,
    height: 46,
    borderRadius: radius.md,
    backgroundColor: colors.brandDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  instagramTexts: {
    flex: 1,
  },
  instagramLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
  },
  instagramHandle: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.subtitle,
    color: colors.ink,
  },
  sectionTitle: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    fontFamily: fonts.display,
    fontSize: fontSizes.subtitle,
    color: colors.brandDeep,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingBottom: spacing.md,
  },
  priceDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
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
    fontFamily: fonts.bodyBold,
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
