import { describe, it, expect } from 'vitest';
import { PaymentMethodLabels, PaymentMethodIcons } from './payin.format';
import { PaymentMethod } from '@/features/payin/domain/entities/payin.entity';

const ALL_METHODS = Object.values(PaymentMethod);

describe('PaymentMethodLabels', () => {
  it('covers every PaymentMethod with a unique label', () => {
    for (const method of ALL_METHODS) {
      expect(typeof PaymentMethodLabels[method]).toBe('string');
    }
    const labels = Object.values(PaymentMethodLabels);
    expect(new Set(labels).size).toBe(labels.length);
  });
});

describe('PaymentMethodIcons', () => {
  it('covers every PaymentMethod with an icon name', () => {
    for (const method of ALL_METHODS) {
      expect(typeof PaymentMethodIcons[method]).toBe('string');
    }
  });

  it('CREDIT_CARD and DEBIT_CARD have distinct icons', () => {
    expect(PaymentMethodIcons.CREDIT_CARD).not.toBe(PaymentMethodIcons.DEBIT_CARD);
  });
});
