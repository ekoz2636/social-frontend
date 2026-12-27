import { QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { StrictMode } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { vi } from 'vitest';
import { createQueryClient } from '@/api/queryClient';
import type { User } from '@/api/types';
import { routes } from '@/router';

type Handler = (request: Request) => Response | Promise<Response>;

/** Replaces the backend. Keys look like "GET /me", a request without a handler fails the test. */
export function mockApi(handlers: Record<string, Handler>) {
  const fetchMock = vi.fn(async (request: Request) => {
    const path = new URL(request.url).pathname.replace(/^\/api/, '');
    const handler = handlers[`${request.method} ${path}`];
    if (!handler) {
      throw new Error(`Unexpected request: ${request.method} ${path}`);
    }

    return handler(request);
  });
  vi.stubGlobal('fetch', fetchMock);

  return fetchMock;
}

export function ok(data: unknown): Handler {
  return () => Response.json({ data, status: 'success' });
}

export function fail(status: number, body: object = { message: 'Error' }): Handler {
  return () => Response.json(body, { status });
}

export function makeUser(changes: Partial<User> = {}): User {
  return {
    id: 7,
    firstName: 'Anna',
    lastName: 'Sender',
    dayOfBirth: 6,
    monthOfBirth: 5,
    yearOfBirth: 1990,
    about: null,
    avatar: '/images/default_ava.png',
    email: 'an***@e**.test',
    visibilityMode: 2,
    deletedAt: null,
    ...changes,
  };
}

/** Renders the whole application at the given address. */
export function renderApp(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const queryClient = createQueryClient();
  render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>,
  );

  return {
    queryClient,
    location: () => router.state.location.pathname + router.state.location.search,
  };
}
