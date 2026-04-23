import {
  PayInStatus,
  PaymentMethod,
  Currency,
  type CreatePayInDTO,
  type PayIn,
  type PayInListResponse,
} from '@/features/payin/domain/entities/payin.entity';
import { ApiErrorCode, HttpStatus } from '@/shared/api/api.types';

const DELAY = {
  LIST: { base: 600, jitter: 400 },
  DETAIL: { base: 400, jitter: 300 },
  CREATE: { base: 800, jitter: 600 },
  ADVANCE: { base: 700, jitter: 500 },
  FAIL: { base: 500, jitter: 300 },
  RECOVER: { base: 600, jitter: 400 },
} as const;

const INITIAL_CREATED_PROBABILITY = 0.6;

const delay = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));
const randomDelay = (d: { base: number; jitter: number }) =>
  delay(d.base + Math.random() * d.jitter);

const notFound = (id: string) => ({
  status: HttpStatus.NOT_FOUND,
  apiError: { code: ApiErrorCode.NOT_FOUND, message: `Transacción "${id}" no encontrada.` },
});

const invalidTransition = (message: string) => ({
  status: HttpStatus.BAD_REQUEST,
  apiError: { code: ApiErrorCode.INVALID_TRANSITION, message },
});

let mockStore: PayIn[] = [
  {
    id: 'PAY-2024-0001',
    amount: 1500.0,
    currency: 'USD',
    status: PayInStatus.PROCESSED,
    customer_id: 'CUST-001',
    customer_name: 'Carlos Ramírez',
    customer_email: 'carlos.ramirez@email.com',
    payment_method: 'CREDIT_CARD',
    description: 'Pago de suscripción mensual',
    reference: 'REF-2024-0001',
    created_at: '2024-04-20T08:30:00Z',
    updated_at: '2024-04-20T08:31:45Z',
  },
  {
    id: 'PAY-2024-0002',
    amount: 350.5,
    currency: 'USD',
    status: PayInStatus.VALIDATED,
    customer_id: 'CUST-002',
    customer_name: 'Laura Gómez',
    customer_email: 'laura.gomez@email.com',
    payment_method: 'BANK_TRANSFER',
    description: 'Pago de factura #INV-0089',
    reference: 'REF-2024-0002',
    created_at: '2024-04-21T11:00:00Z',
    updated_at: '2024-04-21T11:02:10Z',
  },
  {
    id: 'PAY-2024-0003',
    amount: 89.99,
    currency: 'EUR',
    status: PayInStatus.FAILED,
    customer_id: 'CUST-003',
    customer_name: 'Miguel Torres',
    customer_email: 'miguel.torres@email.com',
    payment_method: 'DEBIT_CARD',
    description: 'Compra online',
    reference: 'REF-2024-0003',
    error_message: 'Fondos insuficientes en la cuenta de origen.',
    created_at: '2024-04-21T14:15:00Z',
    updated_at: '2024-04-21T14:15:30Z',
  },
  {
    id: 'PAY-2024-0004',
    amount: 5000.0,
    currency: 'COP',
    status: PayInStatus.CREATED,
    customer_id: 'CUST-004',
    customer_name: 'Sofía Herrera',
    customer_email: 'sofia.herrera@email.com',
    payment_method: 'DIGITAL_WALLET',
    description: 'Transferencia de fondos',
    reference: 'REF-2024-0004',
    created_at: '2024-04-22T09:00:00Z',
    updated_at: '2024-04-22T09:00:00Z',
  },
  {
    id: 'PAY-2024-0005',
    amount: 2200.75,
    currency: 'MXN',
    status: PayInStatus.PROCESSED,
    customer_id: 'CUST-005',
    customer_name: 'Andrés Mendoza',
    customer_email: 'andres.mendoza@email.com',
    payment_method: 'CREDIT_CARD',
    description: 'Renovación anual de servicio',
    reference: 'REF-2024-0005',
    created_at: '2024-04-19T16:45:00Z',
    updated_at: '2024-04-19T16:46:30Z',
  },
];

let idCounter = mockStore.length + 1;

const TRANSITIONS: Partial<Record<PayInStatus, PayInStatus>> = {
  [PayInStatus.CREATED]: PayInStatus.VALIDATED,
  [PayInStatus.VALIDATED]: PayInStatus.PROCESSED,
};

function generateId(): string {
  return `PAY-2024-${String(idCounter++).padStart(4, '0')}`;
}

function pickInitialStatus(): PayInStatus {
  return Math.random() < INITIAL_CREATED_PROBABILITY ? PayInStatus.CREATED : PayInStatus.VALIDATED;
}

function findOrThrow(id: string): PayIn {
  const payin = mockStore.find((p) => p.id === id);
  if (!payin) throw notFound(id);
  return payin;
}

export const mockPayInApi = {
  async getAll(): Promise<PayInListResponse> {
    await randomDelay(DELAY.LIST);
    const sorted = [...mockStore].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
    return { data: sorted, total: sorted.length, page: 1, per_page: 50 };
  },

  async getById(id: string): Promise<PayIn> {
    await randomDelay(DELAY.DETAIL);
    return { ...findOrThrow(id) };
  },

  async create(dto: CreatePayInDTO): Promise<PayIn> {
    await randomDelay(DELAY.CREATE);
    const now = new Date().toISOString();
    const id = generateId();
    const newPayIn: PayIn = {
      id,
      amount: dto.amount,
      currency: dto.currency as Currency,
      status: pickInitialStatus(),
      customer_id: dto.customer_id,
      customer_name: dto.customer_name,
      customer_email: dto.customer_email,
      payment_method: dto.payment_method as PaymentMethod,
      description: dto.description,
      reference: `REF-${id.replace('PAY-', '')}`,
      created_at: now,
      updated_at: now,
    };
    mockStore = [newPayIn, ...mockStore];
    return { ...newPayIn };
  },

  async advanceStatus(id: string): Promise<PayIn> {
    await randomDelay(DELAY.ADVANCE);
    const current = findOrThrow(id);
    const nextStatus = TRANSITIONS[current.status];
    if (!nextStatus)
      throw invalidTransition(`No se puede avanzar desde el estado "${current.status}".`);
    const updated: PayIn = { ...current, status: nextStatus, updated_at: new Date().toISOString() };
    mockStore = mockStore.map((p) => (p.id === id ? updated : p));
    return { ...updated };
  },

  async failPayIn(id: string, errorMessage = 'Error de procesamiento manual.'): Promise<PayIn> {
    await randomDelay(DELAY.FAIL);
    const current = findOrThrow(id);
    if (current.status === PayInStatus.PROCESSED || current.status === PayInStatus.FAILED) {
      throw invalidTransition('Estado final — no se puede modificar.');
    }
    const updated: PayIn = {
      ...current,
      status: PayInStatus.FAILED,
      error_message: errorMessage,
      updated_at: new Date().toISOString(),
    };
    mockStore = mockStore.map((p) => (p.id === id ? updated : p));
    return { ...updated };
  },

  async recoverPayIn(id: string): Promise<PayIn> {
    await randomDelay(DELAY.RECOVER);
    const current = findOrThrow(id);
    if (current.status !== PayInStatus.FAILED) {
      throw invalidTransition('Solo se pueden recuperar transacciones fallidas.');
    }
    const { error_message: _, ...rest } = current;
    const updated: PayIn = {
      ...rest,
      status: PayInStatus.CREATED,
      updated_at: new Date().toISOString(),
    };
    mockStore = mockStore.map((p) => (p.id === id ? updated : p));
    return { ...updated };
  },
};
