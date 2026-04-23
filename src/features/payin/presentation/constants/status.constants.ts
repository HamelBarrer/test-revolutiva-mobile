import type { PayInStatus } from '@/features/payin/domain/entities/payin.entity';
import { Colors } from '@/shared/constants/colors';

export const StatusColors: Record<
  PayInStatus,
  { bg: string; text: string; dot: string; strip: string }
> = {
  CREATED: {
    bg: Colors.surfaceAlt,
    text: Colors.textSecondary,
    dot: Colors.textMuted,
    strip: Colors.textMuted,
  },
  VALIDATED: {
    bg: Colors.warningLight,
    text: Colors.warningDark,
    dot: Colors.warning,
    strip: Colors.warning,
  },
  PROCESSED: {
    bg: Colors.successLight,
    text: Colors.successDark,
    dot: Colors.success,
    strip: Colors.success,
  },
  FAILED: {
    bg: Colors.dangerLight,
    text: Colors.dangerDark,
    dot: Colors.danger,
    strip: Colors.danger,
  },
};

export const StatusLabels: Record<PayInStatus, string> = {
  CREATED: 'Creado',
  VALIDATED: 'Validado',
  PROCESSED: 'Procesado',
  FAILED: 'Fallido',
};
