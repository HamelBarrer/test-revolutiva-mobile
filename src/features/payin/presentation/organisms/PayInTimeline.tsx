import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PayInStatus } from '@/features/payin/domain/entities/payin.entity';
import { Colors } from '@/shared/constants/colors';
import { StatusLabels } from '@/features/payin/presentation/constants/status.constants';

const STEPS: PayInStatus[] = [PayInStatus.CREATED, PayInStatus.VALIDATED, PayInStatus.PROCESSED];

type StepState = 'done' | 'active' | 'pending';

function resolveStepState(step: PayInStatus, current: PayInStatus): StepState {
  if (current === PayInStatus.FAILED) {
    return STEPS.indexOf(step) <= STEPS.indexOf(PayInStatus.CREATED) ? 'done' : 'pending';
  }
  const stepIdx = STEPS.indexOf(step);
  const currentIdx = STEPS.indexOf(current);
  if (stepIdx < currentIdx) return 'done';
  if (stepIdx === currentIdx) return 'active';
  return 'pending';
}

interface Props {
  status: PayInStatus;
  errorMessage?: string;
}

export function PayInTimeline({ status, errorMessage }: Props) {
  if (status === PayInStatus.FAILED) {
    return (
      <View style={styles.failedBanner}>
        <Ionicons name="close-circle" size={20} color={Colors.danger} />
        <View style={styles.failedText}>
          <Text style={styles.failedTitle}>Transacción fallida</Text>
          {errorMessage && <Text style={styles.failedMessage}>{errorMessage}</Text>}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.timeline}>
      {STEPS.map((step, idx) => {
        const state = resolveStepState(step, status);
        const isLast = idx === STEPS.length - 1;
        return (
          <View key={step} style={styles.row}>
            <View style={styles.left}>
              <View
                style={[
                  styles.dot,
                  state === 'done' && styles.dotDone,
                  state === 'active' && styles.dotActive,
                ]}>
                {state === 'done' && (
                  <Ionicons name="checkmark" size={12} color={Colors.textInverse} />
                )}
                {state === 'active' && <View style={styles.dotInner} />}
              </View>
              {!isLast && (
                <View
                  style={[styles.line, state === 'done' && { backgroundColor: Colors.success }]}
                />
              )}
            </View>
            <Text
              style={[
                styles.stepLabel,
                state === 'active' && styles.stepLabelActive,
                state === 'done' && styles.stepLabelDone,
              ]}>
              {StatusLabels[step]}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  timeline: { gap: 0, marginTop: 8 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  left: { alignItems: 'center', width: 24 },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotDone: { backgroundColor: Colors.success },
  dotActive: { backgroundColor: Colors.primary },
  dotInner: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.textInverse },
  line: { width: 2, height: 28, backgroundColor: Colors.border, marginVertical: 2 },
  stepLabel: { fontSize: 14, color: Colors.textDisabled, paddingTop: 4, flex: 1 },
  stepLabelActive: { color: Colors.primary, fontWeight: '700' },
  stepLabelDone: { color: Colors.text, fontWeight: '500' },
  failedBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.dangerLight,
    borderRadius: 10,
    padding: 14,
    gap: 10,
    marginTop: 4,
  },
  failedText: { flex: 1 },
  failedTitle: { fontSize: 14, fontWeight: '700', color: Colors.danger, marginBottom: 4 },
  failedMessage: { fontSize: 13, color: Colors.danger, lineHeight: 19, opacity: 0.8 },
});
