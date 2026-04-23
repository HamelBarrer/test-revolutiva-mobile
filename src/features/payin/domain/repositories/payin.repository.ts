import type {
  CreatePayInDTO,
  PayIn,
  PayInListResponse,
} from '@/features/payin/domain/entities/payin.entity';

export interface IPayInRepository {
  getAll(): Promise<PayInListResponse>;
  getById(id: string): Promise<PayIn>;
  create(dto: CreatePayInDTO): Promise<PayIn>;
  advanceStatus(id: string): Promise<PayIn>;
  failPayIn(id: string, errorMessage?: string): Promise<PayIn>;
  recoverPayIn(id: string): Promise<PayIn>;
}
