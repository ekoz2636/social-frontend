/** Opens the address with a page reload, so nothing of the previous session stays in the memory. */
export function reloadTo(path: string): void {
  window.location.assign(path);
}
