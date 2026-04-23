import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { PayInStatus } from '@/features/payin/domain/entities/payin.entity';
import {
  StatusColors,
  StatusLabels,
} from '@/features/payin/presentation/constants/status.constants';
import { StatusDot } from '@/features/payin/presentation/atoms/StatusDot';

interface Props {
  status: PayInStatus;
  size?: 'sm' | 'md' | 'lg';
}

const tokens = {
  sm: { px: 8, py: 3, gap: 5, dot: 5, font: 11, weight: '600' as const },
  md: { px: 10, py: 4, gap: 6, dot: 6, font: 12, weight: '600' as const },
  lg: { px: 14, py: 7, gap: 8, dot: 8, font: 13, weight: '700' as const },
};

export function StatusBadge({ status, size = 'md' }: Props) {
  const colors = StatusColors[status];
  const t = tokens[size];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: colors.bg, paddingHorizontal: t.px, paddingVertical: t.py, gap: t.gap },
      ]}>
      <StatusDot status={status} size={t.dot} />
      <Text style={[styles.label, { color: colors.text, fontSize: t.font, fontWeight: t.weight }]}>
        {StatusLabels[status]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { flexDirection: 'row', alignItems: 'center', borderRadius: 100, alignSelf: 'flex-start' },
  label: { letterSpacing: 0.1 },
});
