import { useState } from 'react';
import { ActivityIndicator, Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import PhotoViewer from './PhotoViewer';
import { PHOTOS_PER_ITEM_MAX, pickPhotos, takePhoto } from '../storage/photo-storage';
import { colors } from '../theme/colors';
import { radius, spacing } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';

// Fotos de um item do pedido. Opcional: serve para lembrar como a peça chegou
// (cor, modelo, manchas, estragos) e achar a peça certa na hora da entrega.
// Sem "onChange" (tela de detalhe), mostra as fotos só para ver.
export default function ItemPhotos({ item, photos = [], onChange }) {
  const [busy, setBusy] = useState(null);
  const [viewerIndex, setViewerIndex] = useState(null);
  const editable = Boolean(onChange);
  const remaining = PHOTOS_PER_ITEM_MAX - photos.length;

  async function addPhotos(source) {
    if (remaining <= 0) {
      Alert.alert('Limite de fotos', `Cada serviço pode ter até ${PHOTOS_PER_ITEM_MAX} fotos.`);
      return;
    }
    try {
      setBusy(source);
      const added = source === 'camera' ? await takePhoto() : await pickPhotos(remaining);
      if (added.length > 0) onChange([...photos, ...added].slice(0, PHOTOS_PER_ITEM_MAX));
    } catch (error) {
      if (error?.code === 'permission') {
        Alert.alert(
          source === 'camera' ? 'Câmera bloqueada' : 'Galeria bloqueada',
          'Libere o acesso nas configurações do celular para anexar fotos às peças.',
          [
            { text: 'Agora não', style: 'cancel' },
            { text: 'Abrir configurações', onPress: () => Linking.openSettings() },
          ]
        );
      } else {
        Alert.alert('Não foi possível anexar a foto', 'Tente novamente.');
      }
    } finally {
      setBusy(null);
    }
  }

  function removePhoto(photoId) {
    Alert.alert('Remover foto?', 'A foto sai deste serviço quando o pedido for salvo.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: () => onChange(photos.filter((photo) => photo.id !== photoId)) },
    ]);
  }

  if (!editable && photos.length === 0) return null;

  return (
    <View style={styles.wrap}>
      {photos.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbs}>
          {photos.map((photo, index) => (
            <View key={photo.id}>
              <Pressable
                onPress={() => setViewerIndex(index)}
                accessibilityRole="imagebutton"
                accessibilityLabel={`Ver foto ${index + 1} de ${item.label}`}
              >
                <Image source={{ uri: photo.uri }} style={styles.thumb} />
              </Pressable>
              {editable ? (
                <Pressable
                  onPress={() => removePhoto(photo.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Remover foto ${index + 1}`}
                  hitSlop={11}
                  style={styles.removeBadge}
                >
                  <MaterialCommunityIcons name="close" size={14} color={colors.white} />
                </Pressable>
              ) : null}
            </View>
          ))}
        </ScrollView>
      ) : null}

      {editable ? (
        <View style={styles.actions}>
          <PhotoButton icon="camera-outline" label="Câmera" loading={busy === 'camera'} disabled={Boolean(busy)} onPress={() => addPhotos('camera')} />
          <PhotoButton icon="image-multiple-outline" label="Galeria" loading={busy === 'library'} disabled={Boolean(busy)} onPress={() => addPhotos('library')} />
          <Text style={styles.counter}>
            {photos.length === 0 ? 'Foto opcional' : `${photos.length}/${PHOTOS_PER_ITEM_MAX}`}
          </Text>
        </View>
      ) : null}

      <PhotoViewer
        photos={photos}
        initialIndex={viewerIndex ?? 0}
        title={item.label}
        visible={viewerIndex !== null}
        onClose={() => setViewerIndex(null)}
      />
    </View>
  );
}

function PhotoButton({ icon, label, loading, disabled, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`Anexar foto pela ${label.toLowerCase()}`}
      style={({ pressed }) => [styles.button, (pressed || disabled) && styles.buttonPressed]}
    >
      {loading ? <ActivityIndicator size="small" color={colors.brand} /> : <MaterialCommunityIcons name={icon} size={18} color={colors.brand} />}
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  thumbs: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
    paddingRight: spacing.xs,
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: radius.sm,
    backgroundColor: colors.mint,
  },
  removeBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.danger,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 40,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.brandBright,
    backgroundColor: colors.surface,
  },
  buttonPressed: {
    opacity: 0.6,
  },
  buttonText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.small,
    color: colors.brand,
  },
  counter: {
    flex: 1,
    textAlign: 'right',
    fontFamily: fonts.body,
    fontSize: fontSizes.caption,
    color: colors.inkMuted,
  },
});
