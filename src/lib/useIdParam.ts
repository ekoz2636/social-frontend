import { useParams } from 'react-router';

/** Returns the numeric parameter ":id" of the route, null if it is not an id. */
export function useIdParam(): number | null {
  const { id = '' } = useParams();

  return /^\d{1,15}$/.test(id) ? Number(id) : null;
}
