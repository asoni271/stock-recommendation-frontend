export interface ValidationError {
  field: string;
  message: string;
  rejectedValue?: unknown;
}

export interface ErrorDetails {
  code: string;
  path?: string;
  validationErrors?: ValidationError[];
  metadata?: Record<string, unknown>;
}

export interface ApiResponse<T> {
  success: boolean;
  status: number;
  message: string;
  data: T;
  error?: ErrorDetails;
  timestamp: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface ApiErrorOptions {
  status: number;
  code: string;
  message: string;
  path?: string;
  validationErrors?: ValidationError[];
  metadata?: Record<string, unknown>;
  isNetworkError?: boolean;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly path?: string;
  readonly validationErrors: ValidationError[];
  readonly metadata?: Record<string, unknown>;
  readonly isNetworkError: boolean;

  constructor(options: ApiErrorOptions) {
    super(options.message);
    this.name = 'ApiError';
    this.status = options.status;
    this.code = options.code;
    this.path = options.path;
    this.validationErrors = options.validationErrors ?? [];
    this.metadata = options.metadata;
    this.isNetworkError = options.isNetworkError ?? false;
  }
}

export const isApiError = (error: unknown): error is ApiError =>
  error instanceof ApiError;

export const getErrorMessage = (
  error: unknown,
  fallback = 'An unexpected error occurred. Please try again.',
): string => {
  if (isApiError(error)) {
    return error.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
};
