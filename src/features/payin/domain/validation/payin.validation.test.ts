import { describe, it, expect } from 'vitest';
import { validateCreatePayIn, type CreatePayInFormValues } from './payin.validation';

const VALID: CreatePayInFormValues = {
  amount: '150.00',
  currency: 'USD',
  customer_id: 'CUST-001',
  customer_name: 'Juan Pérez',
  customer_email: 'juan@example.com',
  payment_method: 'CREDIT_CARD',
  description: '',
};

describe('validateCreatePayIn', () => {
  it('returns valid=true with no errors for a correct form', () => {
    const { valid, errors } = validateCreatePayIn(VALID);
    expect(valid).toBe(true);
    expect(Object.keys(errors)).toHaveLength(0);
  });

  it('returns all 6 required field errors for a completely empty form', () => {
    const { valid, errors } = validateCreatePayIn({
      amount: '',
      currency: '',
      customer_id: '',
      customer_name: '',
      customer_email: '',
      payment_method: '',
      description: '',
    });
    expect(valid).toBe(false);
    expect(Object.keys(errors)).toHaveLength(6);
  });

  it('rejects empty, zero, and negative amounts', () => {
    for (const amount of ['', '0', '-1']) {
      expect(validateCreatePayIn({ ...VALID, amount }).errors.amount).toBeDefined();
    }
  });

  it('rejects non-standard numeric formats (scientific notation, multiple dots)', () => {
    for (const amount of ['1e5', '1.2.3', 'abc']) {
      expect(validateCreatePayIn({ ...VALID, amount }).errors.amount).toBeDefined();
    }
  });

  it('accepts 1,000,000 but rejects 1,000,001', () => {
    expect(validateCreatePayIn({ ...VALID, amount: '1000000' }).errors.amount).toBeUndefined();
    expect(validateCreatePayIn({ ...VALID, amount: '1000001' }).errors.amount).toBeDefined();
  });

  it('rejects malformed emails and accepts valid ones', () => {
    for (const email of ['notanemail', 'missing@', '@nodomain.com']) {
      expect(
        validateCreatePayIn({ ...VALID, customer_email: email }).errors.customer_email,
      ).toBeDefined();
    }
    expect(
      validateCreatePayIn({ ...VALID, customer_email: 'user@example.com' }).errors.customer_email,
    ).toBeUndefined();
  });

  it('rejects customer_id shorter than 3 chars, accepts at exactly 3', () => {
    expect(validateCreatePayIn({ ...VALID, customer_id: 'AB' }).errors.customer_id).toBeDefined();
    expect(
      validateCreatePayIn({ ...VALID, customer_id: 'ABC' }).errors.customer_id,
    ).toBeUndefined();
  });
});
