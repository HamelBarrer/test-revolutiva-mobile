import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/shared/constants/colors';
import { FormField } from '@/shared/molecules/FormField';
import { SelectField } from '@/shared/molecules/SelectField';
import { AppButton } from '@/shared/atoms/AppButton';
import type { Currency, PaymentMethod } from '@/features/payin/domain/entities/payin.entity';
import type { CreatePayInForm } from '@/features/payin/presentation/hooks/useCreatePayIn';

const CURRENCIES: { value: Currency; label: string }[] = [
  { value: 'USD', label: '🇺🇸 USD' },
  { value: 'EUR', label: '🇪🇺 EUR' },
  { value: 'COP', label: '🇨🇴 COP' },
  { value: 'MXN', label: '🇲🇽 MXN' },
];

const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'CREDIT_CARD', label: '💳  Tarjeta de crédito' },
  { value: 'DEBIT_CARD', label: '🪙  Tarjeta de débito' },
  { value: 'BANK_TRANSFER', label: '🏦  Transferencia bancaria' },
  { value: 'DIGITAL_WALLET', label: '📱  Billetera digital' },
];

interface Props {
  form: CreatePayInForm;
  fieldErrors: Record<string, string>;
  globalError?: string | null;
  isLoading: boolean;
  updateField: <K extends keyof CreatePayInForm>(key: K, value: CreatePayInForm[K]) => void;
  onSubmit: () => void;
}

export function PayInForm({
  form,
  fieldErrors,
  globalError,
  isLoading,
  updateField,
  onSubmit,
}: Props) {
  return (
    <View style={styles.container}>
      {globalError && (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={15} color={Colors.danger} />
          <Text style={styles.errorText}>{globalError}</Text>
        </View>
      )}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="card-outline" size={14} color={Colors.textMuted} />
          <Text style={styles.sectionTitle}>Pago</Text>
        </View>

        <View style={styles.amountRow}>
          <View style={styles.flex}>
            <FormField
              label="Monto"
              value={form.amount}
              required
              onChangeText={(v) => updateField('amount', v)}
              placeholder="0.00"
              keyboardType="decimal-pad"
              error={fieldErrors.amount}
            />
          </View>
          <View style={styles.currencyCol}>
            <SelectField
              label="Moneda"
              value={form.currency}
              required
              options={CURRENCIES}
              placeholder="—"
              error={fieldErrors.currency}
              onChange={(v) => updateField('currency', v as Currency)}
            />
          </View>
        </View>

        <SelectField
          label="Método de pago"
          value={form.payment_method}
          required
          options={PAYMENT_METHODS}
          placeholder="Selecciona un método"
          error={fieldErrors.payment_method}
          onChange={(v) => updateField('payment_method', v as PaymentMethod)}
        />

        <FormField
          label="Descripción"
          value={form.description}
          onChangeText={(v) => updateField('description', v)}
          placeholder="Opcional — ej. Pago de suscripción"
          multiline
          numberOfLines={3}
          style={styles.textArea}
        />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Ionicons name="person-outline" size={14} color={Colors.textMuted} />
          <Text style={styles.sectionTitle}>Cliente</Text>
        </View>
        <FormField
          label="ID de cliente"
          value={form.customer_id}
          required
          onChangeText={(v) => updateField('customer_id', v)}
          placeholder="Ej: CUST-001"
          autoCapitalize="characters"
          error={fieldErrors.customer_id}
        />
        <FormField
          label="Nombre completo"
          value={form.customer_name}
          required
          onChangeText={(v) => updateField('customer_name', v)}
          placeholder="Ej: Juan Pérez"
          error={fieldErrors.customer_name}
        />
        <FormField
          label="Correo electrónico"
          value={form.customer_email}
          required
          onChangeText={(v) => updateField('customer_email', v)}
          placeholder="Ej: juan@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          error={fieldErrors.customer_email}
        />
      </View>

      <AppButton
        label="Crear PayIn"
        onPress={onSubmit}
        icon="checkmark-circle"
        loading={isLoading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 14 },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.dangerLight,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.dangerMid,
  },
  errorText: { flex: 1, color: Colors.danger, fontSize: 13 },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    gap: 14,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  amountRow: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
  currencyCol: { width: 110 },
  textArea: { height: 76, textAlignVertical: 'top', paddingTop: 11 },
});
