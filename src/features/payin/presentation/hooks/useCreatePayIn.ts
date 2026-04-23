import { useCallback, useState } from 'react';
import { usePayInStore } from '@/features/payin/application/payin.store';
import type { Currency, PaymentMethod } from '@/features/payin/domain/entities/payin.entity';
import { validateCreatePayIn } from '@/features/payin/domain/validation/payin.validation';

export interface CreatePayInForm {
  amount: string;
  currency: Currency | '';
  customer_id: string;
  customer_name: string;
  customer_email: string;
  payment_method: PaymentMethod | '';
  description: string;
}

const initialForm: CreatePayInForm = {
  amount: '',
  currency: '',
  customer_id: '',
  customer_name: '',
  customer_email: '',
  payment_method: '',
  description: '',
};

export function useCreatePayIn() {
  const { createStatus, createError, createPayIn, resetCreateStatus } = usePayInStore();
  const [form, setForm] = useState<CreatePayInForm>(initialForm);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const updateField = useCallback(
    <K extends keyof CreatePayInForm>(key: K, value: CreatePayInForm[K]) => {
      setForm((prev) => ({ ...prev, [key]: value }));
      setFieldErrors((prev) => ({ ...prev, [key]: '' }));
    },
    [],
  );

  const submit = useCallback(async () => {
    const validation = validateCreatePayIn({
      amount: form.amount,
      currency: form.currency,
      customer_id: form.customer_id,
      customer_name: form.customer_name,
      customer_email: form.customer_email,
      payment_method: form.payment_method,
      description: form.description,
    });

    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return null;
    }

    const result = await createPayIn({
      amount: parseFloat(form.amount),
      currency: form.currency as Currency,
      customer_id: form.customer_id.trim(),
      customer_name: form.customer_name.trim(),
      customer_email: form.customer_email.trim(),
      payment_method: form.payment_method as PaymentMethod,
      description: form.description.trim() || undefined,
    });

    if (result) {
      setForm(initialForm);
      setFieldErrors({});
    }
    return result;
  }, [form, createPayIn]);

  const reset = useCallback(() => {
    setForm(initialForm);
    setFieldErrors({});
    resetCreateStatus();
  }, [resetCreateStatus]);

  return {
    form,
    fieldErrors,
    updateField,
    submit,
    reset,
    createStatus,
    createError,
    isLoading: createStatus === 'loading',
  };
}
