import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { PayIn } from '@/features/payin/domain/entities/payin.entity';
import { Colors } from '@/shared/constants/colors';
import { formatCurrency, formatDateShort } from '@/shared/utils/format.utils';
import { StatusColors } from '@/features/payin/presentation/constants/status.constants';
import { PaymentMethodIcons } from '@/features/payin/presentation/utils/payin.format';
import { StatusBadge } from '@/features/payin/presentation/molecules/StatusBadge';

interface Props {
  payin: PayIn;
  onPress: (payin: PayIn) => void;
}

export function PayInCard({ payin, onPress }: Props) {
  const iconName = PaymentMethodIcons[payin.payment_method] as React.ComponentProps<
    typeof Ionicons
  >['name'];
  const stripColor = StatusColors[payin.status].strip;

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(payin)} activeOpacity={0.75}>
      <View style={[styles.strip, { backgroundColor: stripColor }]} />

      <View style={styles.body}>
        <View style={[styles.iconWrap, { backgroundColor: Colors.primaryLight }]}>
          <Ionicons name={iconName} size={18} color={Colors.primary} />
        </View>

        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {payin.customer_name}
          </Text>
          <Text style={styles.id}>{payin.id}</Text>
          <Text style={styles.date}>{formatDateShort(payin.created_at)}</Text>
        </View>

        <View style={styles.right}>
          <Text style={styles.amount}>{formatCurrency(payin.amount, payin.currency)}</Text>
          <StatusBadge status={payin.status} size="sm" />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    marginHorizontal: 16,
    marginVertical: 5,
    flexDirection: 'row',
    overflow: 'hidden',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  strip: { width: 4 },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 12,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, gap: 3 },
  name: { fontSize: 14, fontWeight: '700', color: Colors.text, letterSpacing: -0.1 },
  id: { fontSize: 11, color: Colors.textMuted, fontFamily: 'monospace', letterSpacing: 0.2 },
  date: { fontSize: 11, color: Colors.textDisabled },
  right: { alignItems: 'flex-end', gap: 7 },
  amount: { fontSize: 15, fontWeight: '800', color: Colors.text, letterSpacing: -0.3 },
});
