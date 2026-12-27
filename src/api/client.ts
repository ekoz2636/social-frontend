import createClient from 'openapi-fetch';
import { ApiError, errorFromResponse, NETWORK_ERROR, UNKNOWN_ERROR } from '@/api/errors';
import type { paths } from '@/api/schema';
import { getCookie } from '@/lib/cookies';

const BASE_URL = new URL('/api', window.location.origin).href;
const CSRF_TOKEN_EXPIRED = 419;
const NO_CONTENT = 204;

async function send(request: Request): Promise<Response> {
  try {
    return await fetch(request);
  } catch (error) {
    if (request.signal.aborted) {
      throw error;
    }
    throw new ApiError({ status: 0, message: NETWORK_ERROR }, { cause: error });
  }
}

function sendWithToken(request: Request): Promise<Response> {
  const token = getCookie('XSRF-TOKEN');
  if (request.method !== 'GET' && token !== null) {
    request.headers.set('X-XSRF-TOKEN', token);
  }

  return send(request);
}

function isJson(response: Response): boolean {
  return response.headers.get('Content-Type')?.includes('json') ?? false;
}

async function apiFetch(request: Request): Promise<Response> {
  // the body can be read only once, the copy is for the second attempt
  const retry = request.clone();
  let response = await sendWithToken(request);

  if (response.status === CSRF_TOKEN_EXPIRED) {
    await send(new Request(`${BASE_URL}/csrf-cookie`, { credentials: 'same-origin' }));
    response = await sendWithToken(retry);
  }

  if (!response.ok) {
    throw await errorFromResponse(response);
  }
  if (response.status !== NO_CONTENT && !isJson(response)) {
    throw new ApiError({ status: response.status, message: UNKNOWN_ERROR });
  }

  return response;
}

/** Any response except 2xx is thrown as ApiError, so "error" of the result is never set. */
export const api = createClient<paths>({
  baseUrl: BASE_URL,
  credentials: 'same-origin',
  headers: { Accept: 'application/json' },
  fetch: apiFetch,
});

/** Takes "data" out of the envelope that all JSON responses of the backend have. */
export async function unwrap<T>(request: Promise<{ data?: { data: T } }>): Promise<T> {
  const { data } = await request;
  if (data === undefined) {
    throw new ApiError({ status: 0, message: UNKNOWN_ERROR });
  }

  return data.data;
}
