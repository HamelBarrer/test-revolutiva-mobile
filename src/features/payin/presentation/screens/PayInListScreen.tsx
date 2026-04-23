import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { PayInStatus, type PayIn } from '@/features/payin/domain/entities/payin.entity';
import { Colors } from '@/shared/constants/colors';
import { Routes } from '@/shared/constants/routes';
import {
  StatusColors,
  StatusLabels,
} from '@/features/payin/presentation/constants/status.constants';
import { usePayInList, type FilterStatus } from '@/features/payin/presentation/hooks/usePayInList';
import { PayInCard } from '@/features/payin/presentation/organisms/PayInCard';
import { EmptyState } from '@/shared/organisms/EmptyState';
import { ErrorView } from '@/shared/organisms/ErrorView';

const FILTERS: { key: FilterStatus; label: string }[] = [
  { key: 'ALL', label: 'Todos' },
  { key: PayInStatus.CREATED, label: StatusLabels.CREATED },
  { key: PayInStatus.VALIDATED, label: StatusLabels.VALIDATED },
  { key: PayInStatus.PROCESSED, label: StatusLabels.PROCESSED },
  { key: PayInStatus.FAILED, label: StatusLabels.FAILED },
];

const METRICS = [
  { key: 'total', label: 'Total', icon: 'layers-outline' as const, color: Colors.primary },
  {
    key: 'processed',
    label: 'Procesados',
    icon: 'checkmark-circle-outline' as const,
    color: Colors.success,
  },
  { key: 'failed', label: 'Fallidos', icon: 'close-circle-outline' as const, color: Colors.danger },
];

export function PayInListScreen() {
  const router = useRouter();
  const {
    payins,
    allPayins,
    listStatus,
    listError,
    filter,
    setFilter,
    refresh,
    isLoading,
    isEmpty,
  } = usePayInList();

  const handlePress = (payin: PayIn) => router.push(Routes.transactionDetail(payin.id) as never);

  const metricValues: Record<string, number> = {
    total: allPayins.length,
    processed: allPayins.filter((p) => p.status === PayInStatus.PROCESSED).length,
    failed: allPayins.filter((p) => p.status === PayInStatus.FAILED).length,
  };

  if (listStatus === 'loading' && allPayins.length === 0) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Cargando transacciones…</Text>
      </SafeAreaView>
    );
  }

  if (listStatus === 'error') {
    return (
      <SafeAreaView style={styles.flex}>
        <ErrorView message={listError ?? 'Error al cargar transacciones.'} onRetry={refresh} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.flex} edges={['top']}>
      <View style={styles.topSection}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerEyebrow}>Bienvenido</Text>
            <Text style={styles.headerTitle}>Transacciones</Text>
          </View>
          <View style={styles.headerAvatar}>
            <Ionicons name="analytics-outline" size={20} color={Colors.primary} />
          </View>
        </View>

        {allPayins.length > 0 && (
          <View style={styles.metricsRow}>
            {METRICS.map((m, i) => (
              <View key={m.key} style={[styles.metricCard, i === 0 && styles.metricCardFirst]}>
                <View style={[styles.metricIcon, { backgroundColor: `${m.color}18` }]}>
                  <Ionicons name={m.icon} size={16} color={m.color} />
                </View>
                <Text style={[styles.metricValue, { color: m.color }]}>{metricValues[m.key]}</Text>
                <Text style={styles.metricLabel}>{m.label}</Text>
              </View>
            ))}
          </View>
        )}

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersRow}>
          {FILTERS.map((f) => {
            const isActive = filter === f.key;
            const sc = f.key !== 'ALL' ? StatusColors[f.key as PayInStatus] : null;
            return (
              <TouchableOpacity
                key={f.key}
                style={[
                  styles.chip,
                  isActive && {
                    backgroundColor: sc?.bg ?? Colors.primaryLight,
                    borderColor: sc?.dot ?? Colors.primary,
                  },
                ]}
                onPress={() => setFilter(f.key)}
                activeOpacity={0.7}>
                {isActive && sc && <View style={[styles.chipDot, { backgroundColor: sc.dot }]} />}
                <Text
                  style={[
                    styles.chipLabel,
                    isActive && { color: sc?.text ?? Colors.primary, fontWeight: '700' },
                  ]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {filter === 'ALL' ? 'Recientes' : StatusLabels[filter as PayInStatus]}
          </Text>
          <Text style={styles.sectionCount}>{payins.length}</Text>
        </View>
      </View>

      <FlatList
        style={styles.listFlex}
        data={payins}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <PayInCard payin={item} onPress={handlePress} />}
        contentContainerStyle={[styles.list, isEmpty && styles.listEmpty]}
        ListEmptyComponent={
          <EmptyState
            title="Sin resultados"
            message={
              filter === 'ALL'
                ? 'Aún no hay transacciones. Crea tu primer PayIn.'
                : `Sin transacciones "${StatusLabels[filter as PayInStatus]}".`
            }
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={isLoading && allPayins.length > 0}
            onRefresh={refresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.background },
  topSection: { flexShrink: 0 },
  listFlex: { flex: 1 },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: Colors.background,
  },
  loadingText: { color: Colors.textSecondary, fontSize: 14 },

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
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.primaryMid,
  },

  metricsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginBottom: 16 },
  metricCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 12,
    gap: 4,
    alignItems: 'flex-start',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  metricCardFirst: {},
  metricIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  metricValue: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  metricLabel: { fontSize: 11, color: Colors.textMuted, fontWeight: '500' },

  filtersRow: {
    paddingHorizontal: 16,
    paddingBottom: 4,
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 100,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    height: 34,
  },
  chipDot: { width: 5, height: 5, borderRadius: 3 },
  chipLabel: { fontSize: 12, color: Colors.textSecondary, fontWeight: '500' },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 8,
  },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: Colors.text, letterSpacing: 0.2 },
  sectionCount: {
    fontSize: 12,
    color: Colors.textInverse,
    backgroundColor: Colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 100,
    fontWeight: '700',
    overflow: 'hidden',
  },

  list: { paddingTop: 2, paddingBottom: 40 },
  listEmpty: { flex: 1 },
});
