import { create } from 'zustand';
import type { CreatePayInDTO, PayIn } from '@/features/payin/domain/entities/payin.entity';
import { payInRepository } from '@/features/payin/infrastructure/repositories/payin.repository.impl';

type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';

interface PayInState {
  payins: PayIn[];
  selectedPayIn: PayIn | null;

  listStatus: AsyncStatus;
  detailStatus: AsyncStatus;
  createStatus: AsyncStatus;
  transitionStatus: AsyncStatus;

  listError: string | null;
  detailError: string | null;
  createError: string | null;
  transitionError: string | null;

  fetchPayIns: () => Promise<void>;
  fetchPayInById: (id: string) => Promise<void>;
  createPayIn: (dto: CreatePayInDTO) => Promise<PayIn | null>;
  advancePayInStatus: (id: string) => Promise<void>;
  markPayInFailed: (id: string, errorMessage?: string) => Promise<void>;
  recoverPayIn: (id: string) => Promise<void>;
  resetCreateStatus: () => void;
  clearSelectedPayIn: () => void;
}

const extractMessage = (err: unknown): string =>
  err instanceof Error ? err.message : 'Ocurrió un error inesperado.';

const syncPayIn = (payins: PayIn[], updated: PayIn): PayIn[] =>
  payins.map((p) => (p.id === updated.id ? updated : p));

export const usePayInStore = create<PayInState>((set) => ({
  payins: [],
  selectedPayIn: null,

  listStatus: 'idle',
  detailStatus: 'idle',
  createStatus: 'idle',
  transitionStatus: 'idle',

  listError: null,
  detailError: null,
  createError: null,
  transitionError: null,

  fetchPayIns: async () => {
    set({ listStatus: 'loading', listError: null });
    try {
      const response = await payInRepository.getAll();
      set({ payins: response.data, listStatus: 'success' });
    } catch (err) {
      set({ listStatus: 'error', listError: extractMessage(err) });
    }
  },

  fetchPayInById: async (id) => {
    set({ detailStatus: 'loading', detailError: null, selectedPayIn: null });
    try {
      const payin = await payInRepository.getById(id);
      set({ selectedPayIn: payin, detailStatus: 'success' });
    } catch (err) {
      set({ detailStatus: 'error', detailError: extractMessage(err) });
    }
  },

  createPayIn: async (dto) => {
    set({ createStatus: 'loading', createError: null });
    try {
      const newPayIn = await payInRepository.create(dto);
      set((state) => ({ payins: [newPayIn, ...state.payins], createStatus: 'success' }));
      return newPayIn;
    } catch (err) {
      set({ createStatus: 'error', createError: extractMessage(err) });
      return null;
    }
  },

  advancePayInStatus: async (id) => {
    set({ transitionStatus: 'loading', transitionError: null });
    try {
      const updated = await payInRepository.advanceStatus(id);
      set((state) => ({
        selectedPayIn: updated,
        payins: syncPayIn(state.payins, updated),
        transitionStatus: 'success',
      }));
    } catch (err) {
      set({ transitionStatus: 'error', transitionError: extractMessage(err) });
    }
  },

  markPayInFailed: async (id, errorMessage) => {
    set({ transitionStatus: 'loading', transitionError: null });
    try {
      const updated = await payInRepository.failPayIn(id, errorMessage);
      set((state) => ({
        selectedPayIn: updated,
        payins: syncPayIn(state.payins, updated),
        transitionStatus: 'success',
      }));
    } catch (err) {
      set({ transitionStatus: 'error', transitionError: extractMessage(err) });
    }
  },

  recoverPayIn: async (id) => {
    set({ transitionStatus: 'loading', transitionError: null });
    try {
      const updated = await payInRepository.recoverPayIn(id);
      set((state) => ({
        selectedPayIn: updated,
        payins: syncPayIn(state.payins, updated),
        transitionStatus: 'success',
      }));
    } catch (err) {
      set({ transitionStatus: 'error', transitionError: extractMessage(err) });
    }
  },

  resetCreateStatus: () => set({ createStatus: 'idle', createError: null }),
  clearSelectedPayIn: () =>
    set({
      selectedPayIn: null,
      detailStatus: 'idle',
      detailError: null,
      transitionStatus: 'idle',
      transitionError: null,
    }),
}));
