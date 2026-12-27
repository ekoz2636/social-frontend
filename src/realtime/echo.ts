import { configureEcho } from '@laravel/echo-react';
import { getCookie } from '@/lib/cookies';

/** Reverb is available at the address of the site. Without the key messages appear only after a reload. */
export function configureRealtime(key: string | undefined, { hostname, port, protocol }: Location) {
  if (!key) {
    return;
  }
  const isSecure = protocol === 'https:';
  const portNumber = Number(port) || (isSecure ? 443 : 80);

  configureEcho({
    broadcaster: 'reverb',
    key,
    wsHost: hostname,
    wsPort: portNumber,
    wssPort: portNumber,
    forceTLS: isSecure,
    enabledTransports: ['ws', 'wss'],
    channelAuthorization: {
      endpoint: '/broadcasting/auth',
      transport: 'ajax',
      // the token is read before each request because it changes with the session
      headersProvider: () => ({ 'X-XSRF-TOKEN': getCookie('XSRF-TOKEN') ?? '' }),
    },
  });
}
