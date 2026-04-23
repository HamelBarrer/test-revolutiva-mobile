import type { PaymentMethod } from '@/features/payin/domain/entities/payin.entity';

export const PaymentMethodLabels: Record<PaymentMethod, string> = {
  CREDIT_CARD: 'Tarjeta de crédito',
  DEBIT_CARD: 'Tarjeta de débito',
  BANK_TRANSFER: 'Transferencia bancaria',
  DIGITAL_WALLET: 'Billetera digital',
};

export const PaymentMethodIcons: Record<PaymentMethod, string> = {
  CREDIT_CARD: 'card',
  DEBIT_CARD: 'card-outline',
  BANK_TRANSFER: 'business',
  DIGITAL_WALLET: 'phone-portrait',
};
