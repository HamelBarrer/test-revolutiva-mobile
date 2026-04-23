import React from 'react';
import { View } from 'react-native';
import type { PayInStatus } from '@/features/payin/domain/entities/payin.entity';
import { StatusColors } from '@/features/payin/presentation/constants/status.constants';

interface Props {
  status: PayInStatus;
  size?: number;
}

export function StatusDot({ status, size = 7 }: Props) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: StatusColors[status].dot,
      }}
    />
  );
}
