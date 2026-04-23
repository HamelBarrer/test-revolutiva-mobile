import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/shared/constants/colors';
import { PayInStatus } from '@/features/payin/domain/entities/payin.entity';
import { StatusColors } from '@/features/payin/presentation/constants/status.constants';
import { AppButton } from '@/shared/atoms/AppButton';
import { ErrorView } from '@/shared/organisms/ErrorView';
import { formatCurrency, formatDate } from '@/shared/utils/format.utils';
import { PaymentMethodLabels } from '@/features/payin/presentation/utils/payin.format';
import { usePayInDetail } from '@/features/payin/presentation/hooks/usePayInDetail';
import { StatusBadge } from '@/features/payin/presentation/molecules/StatusBadge';
import { PayInTimeline } from '@/features/payin/presentation/organisms/PayInTimeline';
import { AUTO_ADVANCE_SECONDS } from '@/features/payin/presentation/constants/simulation.constants';

function InfoRow({
  label,
  value,
  mono,
  highlight,
  last,
}: {
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
  last?: boolean;
}) {
  return (
    <View style={[rowStyles.row, last && rowStyles.last]}>
      <Text style={rowStyles.label}>{label}</Text>
      <Text style={[rowStyles.value, mono && rowStyles.mono, highlight && rowStyles.highlight]}>
        {value}
      </Text>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    gap: 16,
  },
  last: { borderBottomWidth: 0, paddingBottom: 0 },
  label: { fontSize: 13, color: Colors.textSecondary, flex: 1 },
  value: { fontSize: 13, color: Colors.text, fontWeight: '600', flex: 2, textAlign: 'right' },
  mono: { fontFamily: 'monospace', fontSize: 12, letterSpacing: 0.3 },
  highlight: { color: Colors.primary },
});

export function PayInDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const {
    payin,
    detailStatus,
    detailError,
    refresh,
    isLoading,
    advance,
    fail,
    recover,
    isTransitioning,
    transitionError,
    autoSecondsLeft,
    cancelAuto,
  } = usePayInDetail(id);

  const progressAnimRef = useRef(new Animated.Value(0));
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    const canAdvance =
      payin?.status === PayInStatus.CREATED || payin?.status === PayInStatus.VALIDATED;
    animRef.current?.stop();
    progressAnimRef.current.setValue(0);
    if (!canAdvance || isTransitioning) return;

    animRef.current = Animated.timing(progressAnimRef.current, {
      toValue: 1,
      duration: AUTO_ADVANCE_SECONDS * 1000,
      useNativeDriver: false,
    });
    animRef.current.start();
    return () => animRef.current?.stop();
  }, [payin?.status, isTransitioning]);

  const handleFail = () => {
    Alert.alert('Marcar como fallido', '¿Confirmas que esta transacción debe fallar?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sí, fallar',
        style: 'destructive',
        onPress: () => fail('Error simulado manualmente.'),
      },
    ]);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Cargando transacción…</Text>
      </SafeAreaView>
    );
  }

  if (detailStatus === 'error') {
    return (
      <SafeAreaView style={styles.flex}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color={Colors.text} />
        </TouchableOpacity>
        <ErrorView message={detailError ?? 'Error al cargar la transacción.'} onRetry={refresh} />
      </SafeAreaView>
    );
  }

  if (!payin) return null;

  const stripColor = StatusColors[payin.status].strip;
  const canAdvance = payin.status === PayInStatus.CREATED || payin.status === PayInStatus.VALIDATED;
  const nextLabel = payin.status === PayInStatus.CREATED ? 'Validar' : 'Procesar';
  const nextIcon =
    payin.status === PayInStatus.CREATED ? 'checkmark-circle-outline' : 'rocket-outline';

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={20} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Detalle</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={[styles.heroAccent, { backgroundColor: stripColor }]} />
          <View style={styles.heroBody}>
            <Text style={styles.heroAmount}>{formatCurrency(payin.amount, payin.currency)}</Text>
            <View style={styles.heroMeta}>
              <Text style={styles.heroId}>{payin.id}</Text>
              <StatusBadge status={payin.status} size="lg" />
            </View>
          </View>
        </View>

        {canAdvance && (
          <View style={styles.simCard}>
            <View style={styles.cardHeader}>
              <Ionicons name="flash-outline" size={14} color={Colors.warning} />
              <Text style={[styles.cardTitle, { color: Colors.warning }]}>Simular transición</Text>
            </View>

            {!isTransitioning && autoSecondsLeft !== null && (
              <View style={styles.autoSection}>
                <View style={styles.progressTrack}>
                  <Animated.View
                    style={[
                      styles.progressBar,
                      {
                        width: progressAnimRef.current.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0%', '100%'],
                        }),
                      },
                    ]}
                  />
                </View>
                <View style={styles.autoRow}>
                  <Text style={styles.autoText}>
                    Avanzando automáticamente en {autoSecondsLeft}s…
                  </Text>
                  <TouchableOpacity onPress={cancelAuto} activeOpacity={0.7}>
                    <Text style={styles.cancelText}>Cancelar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {isTransitioning && (
              <View style={styles.transitioningRow}>
                <ActivityIndicator size="small" color={Colors.primary} />
                <Text style={styles.transitioningText}>Procesando cambio de estado…</Text>
              </View>
            )}

            {transitionError && !isTransitioning && (
              <View style={styles.errorRow}>
                <Ionicons name="alert-circle" size={14} color={Colors.danger} />
                <Text style={styles.errorText}>{transitionError}</Text>
              </View>
            )}

            {!isTransitioning && (
              <View style={styles.actionRow}>
                <View style={styles.flex}>
                  <AppButton
                    label={nextLabel}
                    icon={nextIcon}
                    onPress={advance}
                    variant="primary"
                  />
                </View>
                <View style={styles.flex}>
                  <AppButton
                    label="Fallar"
                    icon="close-circle-outline"
                    onPress={handleFail}
                    variant="danger"
                  />
                </View>
              </View>
            )}
          </View>
        )}

        {payin.status === PayInStatus.FAILED && (
          <View style={styles.recoveryCard}>
            <View style={styles.cardHeader}>
              <Ionicons name="refresh-circle-outline" size={14} color={Colors.danger} />
              <Text style={[styles.cardTitle, { color: Colors.danger }]}>
                Recuperar transacción
              </Text>
            </View>
            <Text style={styles.recoveryDesc}>
              Esta transacción falló. Puedes reiniciarla al estado{' '}
              <Text style={styles.recoveryBold}>CREADO</Text> para reintentarla.
            </Text>

            {isTransitioning && (
              <View style={styles.transitioningRow}>
                <ActivityIndicator size="small" color={Colors.danger} />
                <Text style={styles.transitioningText}>Recuperando transacción…</Text>
              </View>
            )}

            {transitionError && !isTransitioning && (
              <View style={styles.errorRow}>
                <Ionicons name="alert-circle" size={14} color={Colors.danger} />
                <Text style={styles.errorText}>{transitionError}</Text>
              </View>
            )}

            {!isTransitioning && (
              <AppButton
                label="Reintentar transacción"
                icon="refresh-outline"
                onPress={recover}
                variant="danger"
              />
            )}
          </View>
        )}

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="git-branch-outline" size={14} color={Colors.textMuted} />
            <Text style={styles.cardTitle}>Estado del proceso</Text>
          </View>
          <PayInTimeline status={payin.status} errorMessage={payin.error_message} />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="card-outline" size={14} color={Colors.textMuted} />
            <Text style={styles.cardTitle}>Información del pago</Text>
          </View>
          <InfoRow label="Referencia" value={payin.reference ?? '—'} mono />
          <InfoRow label="Método" value={PaymentMethodLabels[payin.payment_method]} />
          <InfoRow label="Moneda" value={payin.currency} />
          {payin.description ? <InfoRow label="Descripción" value={payin.description} /> : null}
          <InfoRow label="Creado" value={formatDate(payin.created_at)} />
          <InfoRow label="Actualizado" value={formatDate(payin.updated_at)} last />
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="person-outline" size={14} color={Colors.textMuted} />
            <Text style={styles.cardTitle}>Datos del cliente</Text>
          </View>
          <InfoRow label="ID" value={payin.customer_id} mono highlight />
          <InfoRow label="Nombre" value={payin.customer_name} />
          <InfoRow label="Correo" value={payin.customer_email} last />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: Colors.background,
  },
  loadingText: { color: Colors.textSecondary, fontSize: 14 },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 12,
  },
  topBarTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, letterSpacing: -0.2 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 2,
  },

  content: { padding: 16, gap: 12, paddingBottom: 48 },

  hero: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    overflow: 'hidden',
    flexDirection: 'row',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },
  heroAccent: { width: 6 },
  heroBody: { flex: 1, padding: 24, gap: 14 },
  heroAmount: { fontSize: 34, fontWeight: '800', color: Colors.text, letterSpacing: -1 },
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  heroId: { fontSize: 12, color: Colors.textMuted, fontFamily: 'monospace', letterSpacing: 0.4 },

  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  cardTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  simCard: {
    backgroundColor: Colors.warningLight,
    borderRadius: 16,
    padding: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.warningMid,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },

  autoSection: { gap: 8 },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.warningMid,
    overflow: 'hidden',
  },
  progressBar: { height: 4, borderRadius: 2, backgroundColor: Colors.warning },
  autoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  autoText: { fontSize: 12, color: Colors.warning, fontWeight: '600' },
  cancelText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },

  transitioningRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  transitioningText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },

  errorRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  errorText: { fontSize: 12, color: Colors.danger, flex: 1 },

  actionRow: { flexDirection: 'row', gap: 10 },

  recoveryCard: {
    backgroundColor: Colors.dangerLight,
    borderRadius: 16,
    padding: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.dangerMid,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  recoveryDesc: { fontSize: 13, color: Colors.textSecondary, lineHeight: 20 },
  recoveryBold: { fontWeight: '700', color: Colors.text },
});
