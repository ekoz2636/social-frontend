export const PROFILE_PATH = '/profile';
export const LOGIN_PATH = '/login';
export const REGISTER_PATH = '/register';

/** Address of the login page that returns the user to the given address. */
export function loginPath(next: string): string {
  return next === PROFILE_PATH ? LOGIN_PATH : `${LOGIN_PATH}?${new URLSearchParams({ next })}`;
}

/** Address to open after login. Only addresses of this site are accepted: "//host" and "/\host" lead to another one. */
export function nextPath(search: string): string {
  const next = new URLSearchParams(search).get('next') ?? '';

  return /^\/(?![/\\])/.test(next) ? next : PROFILE_PATH;
}
