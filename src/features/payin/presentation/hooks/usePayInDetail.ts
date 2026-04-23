import { useCallback, useEffect, useRef, useState } from 'react';
import { usePayInStore } from '@/features/payin/application/payin.store';
import { PayInStatus } from '@/features/payin/domain/entities/payin.entity';
import { AUTO_ADVANCE_SECONDS } from '@/features/payin/presentation/constants/simulation.constants';

export function usePayInDetail(id: string) {
  const {
    selectedPayIn,
    detailStatus,
    detailError,
    transitionStatus,
    transitionError,
    fetchPayInById,
    clearSelectedPayIn,
    advancePayInStatus,
    markPayInFailed,
    recoverPayIn: storeRecover,
  } = usePayInStore();

  const [autoSecondsLeft, setAutoSecondsLeft] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const cancelledRef = useRef(false);

  useEffect(() => {
    fetchPayInById(id);
    return () => clearSelectedPayIn();
  }, [id, fetchPayInById, clearSelectedPayIn]);

  const refresh = useCallback(() => fetchPayInById(id), [id, fetchPayInById]);

  const cancelAuto = useCallback(() => {
    cancelledRef.current = true;
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setAutoSecondsLeft(null);
  }, []);

  const advance = useCallback(async () => {
    cancelAuto();
    await advancePayInStatus(id);
  }, [id, advancePayInStatus, cancelAuto]);

  const fail = useCallback(
    async (errorMessage?: string) => {
      cancelAuto();
      await markPayInFailed(id, errorMessage);
    },
    [id, markPayInFailed, cancelAuto],
  );

  const recover = useCallback(async () => {
    await storeRecover(id);
  }, [id, storeRecover]);

  useEffect(() => {
    const canAdvance =
      (selectedPayIn?.status === PayInStatus.CREATED ||
        selectedPayIn?.status === PayInStatus.VALIDATED) &&
      transitionStatus !== 'loading';

    if (!canAdvance) {
      cancelAuto();
      return;
    }

    cancelledRef.current = false;
    setAutoSecondsLeft(AUTO_ADVANCE_SECONDS);

    intervalRef.current = setInterval(() => {
      setAutoSecondsLeft((prev) => (prev !== null && prev > 1 ? prev - 1 : null));
    }, 1000);

    timerRef.current = setTimeout(async () => {
      if (!cancelledRef.current) {
        await advancePayInStatus(id);
      }
    }, AUTO_ADVANCE_SECONDS * 1000);

    return cancelAuto;
  }, [
    selectedPayIn?.id,
    selectedPayIn?.status,
    transitionStatus,
    id,
    advancePayInStatus,
    cancelAuto,
  ]);

  return {
    payin: selectedPayIn,
    detailStatus,
    detailError,
    refresh,
    isLoading: detailStatus === 'loading',
    advance,
    fail,
    recover,
    isTransitioning: transitionStatus === 'loading',
    transitionError,
    autoSecondsLeft,
    cancelAuto,
  };
}
