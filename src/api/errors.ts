export type FieldErrors = Record<string, string[]>;

interface ApiErrorDetails {
  status: number;
  message: string;
  code?: string | null;
  errors?: FieldErrors;
}

/** The only error that API requests end with, except for the cancellation of a request. */
export class ApiError extends Error {
  /** HTTP status, 0 if there was no response */
  readonly status: number;
  /** machine-readable reason, for example "account_deleted" */
  readonly code: string | null;
  /** validation errors by field */
  readonly errors: FieldErrors;

  constructor(
    { status, message, code = null, errors = {} }: ApiErrorDetails,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

export const NETWORK_ERROR = 'Could not connect to the server. Check the connection and try again.';
export const UNKNOWN_ERROR = 'Something went wrong. Try again later.';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toFieldErrors(value: unknown): FieldErrors {
  if (!isRecord(value)) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(value).map(([field, messages]) => [field, [messages].flat().map(String)]),
  );
}

export async function errorFromResponse(response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null);
  const { message, code, errors } = isRecord(body) ? body : {};

  return new ApiError({
    status: response.status,
    message: typeof message === 'string' && message !== '' ? message : UNKNOWN_ERROR,
    code: typeof code === 'string' ? code : null,
    errors: toFieldErrors(errors),
  });
}
