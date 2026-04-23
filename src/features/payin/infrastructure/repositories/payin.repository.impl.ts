import type { IPayInRepository } from '@/features/payin/domain/repositories/payin.repository';
import type {
  CreatePayInDTO,
  PayIn,
  PayInListResponse,
} from '@/features/payin/domain/entities/payin.entity';
import { mockPayInApi } from '@/features/payin/infrastructure/mock/payin.mock';
import { HttpError, NetworkError } from '@/shared/api/http-client';

function normalizeError(err: unknown): Error {
  if (err instanceof HttpError || err instanceof NetworkError) return err;
  if (err && typeof err === 'object' && 'apiError' in err) {
    const raw = err as { status: number; apiError: { code: string; message: string } };
    return new HttpError(raw.status, raw.apiError);
  }
  if (err instanceof Error) return err;
  return new Error('Error inesperado');
}

export class PayInRepositoryImpl implements IPayInRepository {
  async getAll(): Promise<PayInListResponse> {
    try {
      return await mockPayInApi.getAll();
    } catch (err) {
      throw normalizeError(err);
    }
  }

  async getById(id: string): Promise<PayIn> {
    try {
      return await mockPayInApi.getById(id);
    } catch (err) {
      throw normalizeError(err);
    }
  }

  async create(dto: CreatePayInDTO): Promise<PayIn> {
    try {
      return await mockPayInApi.create(dto);
    } catch (err) {
      throw normalizeError(err);
    }
  }

  async advanceStatus(id: string): Promise<PayIn> {
    try {
      return await mockPayInApi.advanceStatus(id);
    } catch (err) {
      throw normalizeError(err);
    }
  }

  async failPayIn(id: string, errorMessage?: string): Promise<PayIn> {
    try {
      return await mockPayInApi.failPayIn(id, errorMessage);
    } catch (err) {
      throw normalizeError(err);
    }
  }

  async recoverPayIn(id: string): Promise<PayIn> {
    try {
      return await mockPayInApi.recoverPayIn(id);
    } catch (err) {
      throw normalizeError(err);
    }
  }
}

export const payInRepository = new PayInRepositoryImpl();
