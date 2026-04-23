export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const AMOUNT_REGEX = /^\d+(\.\d{1,2})?$/;

export interface CreatePayInFormValues {
  amount: string;
  currency: string;
  customer_id: string;
  customer_name: string;
  customer_email: string;
  payment_method: string;
  description: string;
}

export function validateCreatePayIn(values: CreatePayInFormValues): ValidationResult {
  const errors: Record<string, string> = {};

  const trimmedAmount = values.amount.trim();
  if (!trimmedAmount) {
    errors.amount = 'El monto es obligatorio.';
  } else if (!AMOUNT_REGEX.test(trimmedAmount)) {
    errors.amount = 'El monto debe ser un número válido mayor a 0 (ej: 100 o 100.50).';
  } else {
    const numAmount = parseFloat(trimmedAmount);
    if (numAmount <= 0) {
      errors.amount = 'El monto debe ser mayor a 0.';
    } else if (numAmount > 1_000_000) {
      errors.amount = 'El monto no puede superar 1,000,000.';
    }
  }

  if (!values.currency) {
    errors.currency = 'Selecciona una moneda.';
  }

  if (!values.customer_id.trim()) {
    errors.customer_id = 'El ID de cliente es obligatorio.';
  } else if (values.customer_id.trim().length < 3) {
    errors.customer_id = 'El ID debe tener al menos 3 caracteres.';
  }

  if (!values.customer_name.trim()) {
    errors.customer_name = 'El nombre del cliente es obligatorio.';
  } else if (values.customer_name.trim().length < 2) {
    errors.customer_name = 'El nombre debe tener al menos 2 caracteres.';
  }

  if (!values.customer_email.trim()) {
    errors.customer_email = 'El correo electrónico es obligatorio.';
  } else if (!EMAIL_REGEX.test(values.customer_email.trim())) {
    errors.customer_email = 'Ingresa un correo electrónico válido.';
  }

  if (!values.payment_method) {
    errors.payment_method = 'Selecciona un método de pago.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
