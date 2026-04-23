import { useCallback, useEffect, useState } from 'react';
import { usePayInStore } from '@/features/payin/application/payin.store';
import type { PayIn, PayInStatus } from '@/features/payin/domain/entities/payin.entity';

export type FilterStatus = PayInStatus | 'ALL';

export function usePayInList() {
  const { payins, listStatus, listError, fetchPayIns } = usePayInStore();
  const [filter, setFilter] = useState<FilterStatus>('ALL');

  useEffect(() => {
    if (listStatus === 'idle') fetchPayIns();
  }, [listStatus, fetchPayIns]);

  const refresh = useCallback(() => fetchPayIns(), [fetchPayIns]);

  const filtered: PayIn[] = filter === 'ALL' ? payins : payins.filter((p) => p.status === filter);

  return {
    payins: filtered,
    allPayins: payins,
    listStatus,
    listError,
    filter,
    setFilter,
    refresh,
    isLoading: listStatus === 'loading',
    isEmpty: listStatus === 'success' && filtered.length === 0,
  };
}
