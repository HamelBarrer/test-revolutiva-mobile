import { vi, describe, it, expect, beforeEach } from 'vitest';
import { usePayInStore } from './payin.store';
import { payInRepository } from '@/features/payin/infrastructure/repositories/payin.repository.impl';
import type { PayIn, PayInListResponse } from '@/features/payin/domain/entities/payin.entity';

vi.mock('@/features/payin/infrastructure/repositories/payin.repository.impl', () => ({
  payInRepository: {
    getAll: vi.fn(),
    getById: vi.fn(),
    create: vi.fn(),
    advanceStatus: vi.fn(),
    failPayIn: vi.fn(),
    recoverPayIn: vi.fn(),
  },
}));

const repo = payInRepository as {
  getAll: ReturnType<typeof vi.fn>;
  getById: ReturnType<typeof vi.fn>;
  create: ReturnType<typeof vi.fn>;
  advanceStatus: ReturnType<typeof vi.fn>;
  failPayIn: ReturnType<typeof vi.fn>;
  recoverPayIn: ReturnType<typeof vi.fn>;
};

const PAYIN: PayIn = {
  id: 'PI-001',
  amount: 150,
  currency: 'USD',
  status: 'CREATED',
  customer_id: 'CUST-001',
  customer_name: 'Juan Pérez',
  customer_email: 'juan@example.com',
  payment_method: 'CREDIT_CARD',
  description: '',
  created_at: '2024-06-15T10:00:00Z',
  updated_at: '2024-06-15T10:00:00Z',
};

const LIST: PayInListResponse = { data: [PAYIN], total: 1, page: 1, per_page: 10 };

const INITIAL = {
  payins: [] as PayIn[],
  selectedPayIn: null as PayIn | null,
  listStatus: 'idle' as const,
  detailStatus: 'idle' as const,
  createStatus: 'idle' as const,
  transitionStatus: 'idle' as const,
  listError: null as string | null,
  detailError: null as string | null,
  createError: null as string | null,
  transitionError: null as string | null,
};

beforeEach(() => {
  usePayInStore.setState((s) => ({ ...s, ...INITIAL }));
  vi.clearAllMocks();
});

describe('fetchPayIns', () => {
  it('populates payins and sets listStatus=success on resolve', async () => {
    repo.getAll.mockResolvedValue(LIST);
    await usePayInStore.getState().fetchPayIns();

    const { payins, listStatus } = usePayInStore.getState();
    expect(listStatus).toBe('success');
    expect(payins[0].id).toBe('PI-001');
  });

  it('sets listStatus=error with message on reject', async () => {
    repo.getAll.mockRejectedValue(new Error('Network failure'));
    await usePayInStore.getState().fetchPayIns();

    const { listStatus, listError } = usePayInStore.getState();
    expect(listStatus).toBe('error');
    expect(listError).toBe('Network failure');
  });
});

describe('createPayIn', () => {
  const DTO = {
    amount: 150,
    currency: 'USD' as const,
    customer_id: 'CUST-001',
    customer_name: 'Juan Pérez',
    customer_email: 'juan@example.com',
    payment_method: 'CREDIT_CARD' as const,
  };

  it('prepends new item to list and sets createStatus=success', async () => {
    const existing: PayIn = { ...PAYIN, id: 'PI-000' };
    repo.create.mockResolvedValue(PAYIN);
    usePayInStore.setState({ payins: [existing] });

    await usePayInStore.getState().createPayIn(DTO);
    const { payins, createStatus } = usePayInStore.getState();

    expect(createStatus).toBe('success');
    expect(payins[0].id).toBe('PI-001');
    expect(payins[1].id).toBe('PI-000');
  });
});

describe('advancePayInStatus', () => {
  it('updates selectedPayIn and the matching list item in sync', async () => {
    const validated: PayIn = { ...PAYIN, status: 'VALIDATED' };
    repo.advanceStatus.mockResolvedValue(validated);
    usePayInStore.setState({ payins: [PAYIN], selectedPayIn: PAYIN });

    await usePayInStore.getState().advancePayInStatus('PI-001');
    const { selectedPayIn, payins } = usePayInStore.getState();

    expect(selectedPayIn?.status).toBe('VALIDATED');
    expect(payins[0].status).toBe('VALIDATED');
  });
});

describe('recoverPayIn', () => {
  it('restores FAILED→CREATED in selectedPayIn and list', async () => {
    const failed: PayIn = { ...PAYIN, status: 'FAILED' };
    const recovered: PayIn = { ...PAYIN, status: 'CREATED' };
    repo.recoverPayIn.mockResolvedValue(recovered);
    usePayInStore.setState({ payins: [failed], selectedPayIn: failed });

    await usePayInStore.getState().recoverPayIn('PI-001');
    const { selectedPayIn, payins } = usePayInStore.getState();

    expect(selectedPayIn?.status).toBe('CREATED');
    expect(payins[0].status).toBe('CREATED');
  });
});
