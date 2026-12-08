import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { colors } from '../theme/colors';
import { radius, spacing, TOUCH_SIZE } from '../theme/spacing';
import { fonts, fontSizes } from '../theme/typography';
import { buildPixMessage, getPixKey, getPixKeyLabel } from '../utils/pix';

// Cartão com a chave Pix da loja: copia só a chave ou uma mensagem pronta
// para colar no WhatsApp. Com "order", a mensagem leva o número e o valor do pedido.
// "onSendWhatsApp" (opcional) mostra um terceiro botão que já abre a conversa.
export default function PixCard({ order, onSendWhatsApp, compact = false }) {
  const [copied, setCopied] = useState(null);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  if (!getPixKey()) return null;

  const message = buildPixMessage(
    order ? { customerName: order.customerName, orderCode: order.code, amount: order.totalPrice } : undefined
  );

  async function copy(kind, text) {
    try {
      await Clipboard.setStringAsync(text);
      setCopied(kind);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(null), 2000);
    } catch (error) {
      Alert.alert('Não foi possível copiar', 'Tente novamente.');
    }
  }

  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
      <View style={styles.header}>
        <View style={styles.iconWrap}>
          <MaterialCommunityIcons name="qrcode" size={22} color={colors.white} />
        </View>
        <View style={styles.texts}>
          <Text style={styles.label}>Chave Pix · celular</Text>
          <Text style={styles.key} selectable>
            {getPixKeyLabel()}
          </Text>
        </View>
      </View>

      {!compact ? (
        <View style={styles.preview}>
          <Text style={styles.previewText} numberOfLines={4}>
            {message}
          </Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        <CopyButton
          icon="content-copy"
          label={copied === 'key' ? 'Copiada!' : 'Copiar chave'}
          done={copied === 'key'}
          onPress={() => copy('key', getPixKey())}
          accessibilityLabel="Copiar a chave Pix"
        />
        <CopyButton
          icon="message-text-outline"
          label={copied === 'message' ? 'Copiada!' : 'Copiar mensagem'}
          done={copied === 'message'}
          onPress={() => copy('message', message)}
          accessibilityLabel="Copiar mensagem com a chave Pix"
        />
      </View>

      {onSendWhatsApp ? (
        <Pressable
          onPress={() => onSendWhatsApp(message)}
          accessibilityRole="button"
          accessibilityLabel="Enviar a chave Pix pelo WhatsApp"
          style={({ pressed }) => [styles.whatsButton, pressed && styles.pressed]}
        >
          <MaterialCommunityIcons name="whatsapp" size={20} color={colors.white} />
          <Text style={styles.whatsText}>Enviar Pix no WhatsApp do cliente</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function CopyButton({ icon, label, done, onPress, accessibilityLabel }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.copyButton, done && styles.copyButtonDone, pressed && styles.pressed]}
    >
      <MaterialCommunityIcons name={done ? 'check' : icon} size={18} color={done ? colors.white : colors.brandDeep} />
      <Text style={[styles.copyText, done && styles.copyTextDone]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.brandBright,
    gap: spacing.md,
  },
  cardCompact: {
    padding: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.brand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.caption,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.brand,
  },
  key: {
    fontFamily: fonts.display,
    fontSize: fontSizes.title,
    color: colors.ink,
  },
  preview: {
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.mintSoft,
  },
  previewText: {
    fontFamily: fonts.body,
    fontSize: fontSizes.small,
    color: colors.inkSoft,
    lineHeight: 19,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  copyButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    minHeight: TOUCH_SIZE,
    borderRadius: radius.md,
    backgroundColor: colors.mint,
  },
  copyButtonDone: {
    backgroundColor: colors.brand,
  },
  copyText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.small,
    color: colors.brandDeep,
  },
  copyTextDone: {
    color: colors.white,
  },
  whatsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    minHeight: TOUCH_SIZE,
    borderRadius: radius.md,
    backgroundColor: colors.whatsapp,
  },
  whatsText: {
    fontFamily: fonts.bodyBold,
    fontSize: fontSizes.small,
    color: colors.white,
  },
  pressed: {
    opacity: 0.85,
  },
});
