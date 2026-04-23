export type { ApiError } from '@/shared/api/api.types';

export const PayInStatus = {
  CREATED: 'CREATED',
  VALIDATED: 'VALIDATED',
  PROCESSED: 'PROCESSED',
  FAILED: 'FAILED',
} as const;
export type PayInStatus = (typeof PayInStatus)[keyof typeof PayInStatus];

export const PaymentMethod = {
  CREDIT_CARD: 'CREDIT_CARD',
  DEBIT_CARD: 'DEBIT_CARD',
  BANK_TRANSFER: 'BANK_TRANSFER',
  DIGITAL_WALLET: 'DIGITAL_WALLET',
} as const;
export type PaymentMethod = (typeof PaymentMethod)[keyof typeof PaymentMethod];

export const Currency = {
  USD: 'USD',
  EUR: 'EUR',
  COP: 'COP',
  MXN: 'MXN',
} as const;
export type Currency = (typeof Currency)[keyof typeof Currency];

export interface PayIn {
  id: string;
  amount: number;
  currency: Currency;
  status: PayInStatus;
  customer_id: string;
  customer_name: string;
  customer_email: string;
  payment_method: PaymentMethod;
  description?: string;
  reference?: string;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface CreatePayInDTO {
  amount: number;
  currency: Currency;
  customer_id: string;
  customer_name: string;
  customer_email: string;
  payment_method: PaymentMethod;
  description?: string;
}

export interface PayInListResponse {
  data: PayIn[];
  total: number;
  page: number;
  per_page: number;
}
