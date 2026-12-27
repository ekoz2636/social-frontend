import { useEffect } from 'react';

const DISTANCE = 200;

type Edge = 'top' | 'bottom';

function isNear(edge: Edge): boolean {
  if (edge === 'top') {
    return window.scrollY <= DISTANCE;
  }

  return window.scrollY + window.innerHeight + DISTANCE >= document.documentElement.scrollHeight;
}

interface Options {
  /** the edge of the page where new items appear */
  edge: Edge;
  query: {
    hasNextPage: boolean;
    isFetching: boolean;
    isFetchNextPageError: boolean;
    fetchNextPage: () => unknown;
  };
}

/** Loads the next chunk when the edge is close, also when the loaded items do not fill the window. */
export function useLoadOnScroll({ edge, query }: Options): void {
  const { hasNextPage, isFetching, isFetchNextPageError, fetchNextPage } = query;
  const canLoad = hasNextPage && !isFetching;

  // runs after each render: the list also becomes shorter when items are deleted
  useEffect(() => {
    if (!canLoad) {
      return;
    }
    const loadIfNear = () => {
      if (isNear(edge)) {
        fetchNextPage();
      }
    };
    // after an error only the user can repeat the request, otherwise it would be repeated endlessly
    if (!isFetchNextPageError) {
      loadIfNear();
    }
    window.addEventListener('scroll', loadIfNear);

    return () => window.removeEventListener('scroll', loadIfNear);
  });
}
