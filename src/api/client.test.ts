import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { api, unwrap } from '@/api/client';
import { ApiError, NETWORK_ERROR, UNKNOWN_ERROR } from '@/api/errors';

const fetchMock = vi.fn<(request: Request) => Promise<Response>>();
const credentials = { email: 'a@b.test', password: 'secret' };

function json(body: unknown, status = 200): Response {
  return Response.json(body, { status });
}

function sent(index: number): Request {
  const request = fetchMock.mock.calls[index]?.[0];
  if (!request) {
    throw new Error(`Request ${index} was not sent`);
  }

  return request;
}

async function errorOf(request: Promise<unknown>): Promise<ApiError> {
  const error: unknown = await request.then(
    () => null,
    (reason: unknown) => reason,
  );
  if (!(error instanceof ApiError)) {
    throw new Error('ApiError is expected', { cause: error });
  }

  return error;
}

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  document.cookie = 'XSRF-TOKEN=first%3D';
});

afterEach(() => {
  vi.unstubAllGlobals();
  fetchMock.mockReset();
  document.cookie = 'XSRF-TOKEN=; max-age=0';
});

test('returns the data of a successful response', async () => {
  fetchMock.mockResolvedValue(json({ data: { id: 5 }, status: 'success' }));

  const user = await unwrap(api.GET('/profiles/{id}', { params: { path: { id: 5 } } }));

  expect(user).toEqual({ id: 5 });
  expect(sent(0).url).toBe(`${window.location.origin}/api/profiles/5`);
  expect(sent(0).credentials).toBe('same-origin');
  expect(sent(0).headers.get('Accept')).toBe('application/json');
  expect(sent(0).headers.has('X-XSRF-TOKEN')).toBe(false);
});

test('sends the CSRF token with a changing request', async () => {
  fetchMock.mockResolvedValue(json({ data: {} }));

  await api.POST('/auth/login', { body: credentials });

  expect(sent(0).headers.get('X-XSRF-TOKEN')).toBe('first=');
  expect(await sent(0).json()).toEqual(credentials);
});

test('accepts an empty response', async () => {
  fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

  await expect(api.POST('/auth/logout')).resolves.toBeDefined();
});

test('refreshes an expired CSRF token and repeats the request once', async () => {
  fetchMock
    .mockResolvedValueOnce(json({ message: 'CSRF token mismatch.' }, 419))
    .mockImplementationOnce(async () => {
      document.cookie = 'XSRF-TOKEN=second';
      return new Response(null, { status: 204 });
    })
    .mockResolvedValueOnce(json({ data: { id: 1 } }));

  await expect(unwrap(api.POST('/auth/login', { body: credentials }))).resolves.toEqual({ id: 1 });

  expect(sent(1).url).toBe(`${window.location.origin}/api/csrf-cookie`);
  expect(sent(2).headers.get('X-XSRF-TOKEN')).toBe('second');
  expect(await sent(2).json()).toEqual(credentials);
});

test('does not repeat the request more than once', async () => {
  fetchMock.mockImplementation(async (request) =>
    request.url.endsWith('/csrf-cookie')
      ? new Response(null, { status: 204 })
      : json({ message: 'CSRF token mismatch.' }, 419),
  );

  const error = await errorOf(api.POST('/auth/login', { body: credentials }));

  expect(error.status).toBe(419);
  expect(fetchMock).toHaveBeenCalledTimes(3);
});

test('turns validation errors into ApiError', async () => {
  const errors = { email: ['The email has already been taken.'] };
  fetchMock.mockResolvedValue(json({ message: 'Invalid.', errors }, 422));

  const error = await errorOf(api.POST('/auth/login', { body: credentials }));

  expect(error).toMatchObject({ status: 422, message: 'Invalid.', code: null, errors });
});

test('keeps the code of an error', async () => {
  const body = { message: 'The account is deleted.', code: 'account_deleted' };
  fetchMock.mockResolvedValue(json(body, 403));

  expect(await errorOf(api.GET('/me'))).toMatchObject({ status: 403, ...body, errors: {} });
});

test.each([502, 200])('gives a general message if the response %i is not JSON', async (status) => {
  const headers = { 'Content-Type': 'text/html' };
  fetchMock.mockResolvedValue(new Response('<html></html>', { status, headers }));

  expect(await errorOf(api.GET('/me'))).toMatchObject({ status, message: UNKNOWN_ERROR });
});

test('turns a network failure into ApiError', async () => {
  fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

  expect(await errorOf(api.GET('/me'))).toMatchObject({ status: 0, message: NETWORK_ERROR });
});

test('does not hide the cancellation of a request', async () => {
  const controller = new AbortController();
  controller.abort();
  fetchMock.mockImplementation((request) => Promise.reject(request.signal.reason));

  const request = api.GET('/me', { signal: controller.signal });

  await expect(request).rejects.toHaveProperty('name', 'AbortError');
});

test('sends FormData as it is', async () => {
  fetchMock.mockResolvedValue(json({ data: {} }));
  const form = new FormData();
  form.set('firstName', 'Anna');

  await api.POST('/profile/edit/save', {
    body: { firstName: 'Anna', lastName: 'Sender' },
    bodySerializer: () => form,
  });

  expect(sent(0).headers.get('Content-Type')).toContain('multipart/form-data; boundary=');
});
