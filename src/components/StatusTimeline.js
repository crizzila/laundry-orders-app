import { StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

import { getStatusIndex, ORDER_STATUSES } from '../constants/order-status';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { fonts } from '../theme/typography';

export default function StatusTimeline({ status }) {
  const currentIndex = getStatusIndex(status);

  return (
    <View style={styles.container} accessibilityLabel={`Etapa ${currentIndex + 1} de ${ORDER_STATUSES.length}`}>
      {ORDER_STATUSES.map((step, index) => {
        const isDone = index <= currentIndex;
        const isCurrent = index === currentIndex;
        const isLast = index === ORDER_STATUSES.length - 1;

        return (
          <View key={step.key} style={styles.step}>
            <View style={styles.track}>
              <View style={[styles.dot, isDone && styles.dotDone, isCurrent && styles.dotCurrent]}>
                <MaterialCommunityIcons name={step.icon} size={isCurrent ? 18 : 15} color={isDone ? colors.white : colors.inkMuted} />
              </View>
              {!isLast ? <View style={[styles.line, index < currentIndex && styles.lineDone]} /> : null}
            </View>
            <Text style={[styles.label, isDone && styles.labelDone]} numberOfLines={1}>
              {step.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
  },
  step: {
    flex: 1,
    alignItems: 'center',
  },
  track: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    height: 40,
  },
  dot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.mintSoft,
    borderWidth: 1.5,
    borderColor: colors.rule,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  dotDone: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  dotCurrent: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.brandBright,
    borderColor: colors.mint,
    borderWidth: 3,
  },
  line: {
    position: 'absolute',
    left: '50%',
    right: '-50%',
    height: 3,
    backgroundColor: colors.rule,
  },
  lineDone: {
    backgroundColor: colors.brand,
  },
  label: {
    marginTop: spacing.xs,
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: colors.inkMuted,
  },
  labelDone: {
    color: colors.brandDeep,
    fontFamily: fonts.bodyBold,
  },
});
