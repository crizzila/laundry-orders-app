import { useEffect, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '../theme/colors';
import { radius, spacing, TOUCH_SIZE } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { formatDateTime } from '../utils/format';

// Mostra uma foto em tela cheia, com setas para passar entre as fotos do item.
export default function PhotoViewer({ photos = [], initialIndex = 0, title, visible, onClose }) {
  const [index, setIndex] = useState(initialIndex);

  useEffect(() => {
    if (visible) setIndex(initialIndex);
  }, [visible, initialIndex]);

  const photo = photos[index];
  if (!photo) return null;
  const hasMany = photos.length > 1;

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose} transparent={false}>
      <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <View style={styles.texts}>
            {title ? (
              <Text style={styles.title} numberOfLines={1}>
                {title}
              </Text>
            ) : null}
            <Text style={styles.subtitle}>
              Foto {index + 1} de {photos.length}
              {photo.createdAt ? ` · ${formatDateTime(photo.createdAt)}` : ''}
            </Text>
          </View>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Fechar foto" hitSlop={10} style={styles.close}>
            <MaterialCommunityIcons name="close" size={26} color={colors.white} />
          </Pressable>
        </View>

        <View style={styles.imageWrap}>
          <Image source={{ uri: photo.uri }} style={styles.image} resizeMode="contain" accessibilityLabel={`Foto ${index + 1} da peça`} />
        </View>

        {hasMany ? (
          <View style={styles.nav}>
            <Pressable
              onPress={() => setIndex((current) => (current - 1 + photos.length) % photos.length)}
              accessibilityRole="button"
              accessibilityLabel="Foto anterior"
              style={styles.navButton}
            >
              <MaterialCommunityIcons name="chevron-left" size={30} color={colors.white} />
            </Pressable>
            <Pressable
              onPress={() => setIndex((current) => (current + 1) % photos.length)}
              accessibilityRole="button"
              accessibilityLabel="Próxima foto"
              style={styles.navButton}
            >
              <MaterialCommunityIcons name="chevron-right" size={30} color={colors.white} />
            </Pressable>
          </View>
        ) : null}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0B1F1D',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  texts: {
    flex: 1,
  },
  title: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.body,
    color: colors.white,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    color: colors.mint,
  },
  close: {
    width: TOUCH_SIZE,
    height: TOUCH_SIZE,
    borderRadius: TOUCH_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  imageWrap: {
    flex: 1,
    padding: spacing.md,
  },
  image: {
    flex: 1,
    borderRadius: radius.md,
  },
  nav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.lg,
  },
  navButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
});
