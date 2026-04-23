import React, { useEffect, useRef } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '@/shared/constants/colors';
import { Routes } from '@/shared/constants/routes';
import { LoadingOverlay } from '@/shared/organisms/LoadingOverlay';
import { useCreatePayIn } from '@/features/payin/presentation/hooks/useCreatePayIn';
import { PayInForm } from '@/features/payin/presentation/organisms/PayInForm';

export function CreatePayInScreen() {
  const router = useRouter();
  const { form, fieldErrors, updateField, submit, reset, createStatus, createError, isLoading } =
    useCreatePayIn();
  const successHandled = useRef(false);

  useEffect(() => {
    if (createStatus === 'success' && !successHandled.current) {
      successHandled.current = true;
      Alert.alert('¡PayIn creado!', 'La transacción fue registrada exitosamente.', [
        {
          text: 'Ver listado',
          onPress: () => {
            reset();
            successHandled.current = false;
            router.push(Routes.HOME);
          },
        },
        {
          text: 'Crear otro',
          style: 'cancel',
          onPress: () => {
            reset();
            successHandled.current = false;
          },
        },
      ]);
    }
  }, [createStatus, reset, router]);

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <LoadingOverlay visible={isLoading} message="Creando transacción…" />

        <View style={styles.header}>
          <View>
            <Text style={styles.headerEyebrow}>Nueva operación</Text>
            <Text style={styles.headerTitle}>Nuevo PayIn</Text>
          </View>
          <View style={styles.headerBadge}>
            <Text style={styles.headerBadgeText}>DRAFT</Text>
          </View>
        </View>

        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <PayInForm
            form={form}
            fieldErrors={fieldErrors}
            globalError={createError}
            isLoading={isLoading}
            updateField={updateField}
            onSubmit={submit}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 18,
  },
  headerEyebrow: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '500',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  headerTitle: { fontSize: 28, fontWeight: '800', color: Colors.text, letterSpacing: -0.5 },
  headerBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: Colors.warningLight,
    borderWidth: 1,
    borderColor: Colors.warningMid,
  },
  headerBadgeText: { fontSize: 10, fontWeight: '800', color: Colors.warning, letterSpacing: 1 },
  content: { padding: 16, gap: 16, paddingBottom: 48 },
});
