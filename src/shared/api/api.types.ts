export interface ApiError {
  code: string;
  message: string;
  errors?: Record<string, string>;
}

export const ApiErrorCode = {
  NOT_FOUND: 'NOT_FOUND',
  INVALID_TRANSITION: 'INVALID_TRANSITION',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
} as const;

export const HttpStatus = {
  OK: 200,
  BAD_REQUEST: 400,
  NOT_FOUND: 404,
  INTERNAL_SERVER_ERROR: 500,
} as const;
