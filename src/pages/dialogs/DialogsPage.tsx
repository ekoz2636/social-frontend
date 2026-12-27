import { useInfiniteQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { allItems } from '@/api/chunks';
import { dialogsQuery } from '@/api/dialogs';
import { DialogItem } from '@/components/dialog/DialogItem';
import { PageTitle } from '@/components/PageTitle';
import { useLoadOnScroll } from '@/lib/useLoadOnScroll';
import { ErrorPage } from '@/pages/ErrorPage';
import '@/pages/dialogs/DialogsPage.css';

export function DialogsPage() {
  const query = useInfiniteQuery(dialogsQuery);
  const { data, error, refetch } = query;
  const dialogs = useMemo(() => data && allItems(data), [data]);
  useLoadOnScroll({ edge: 'bottom', query });

  if (dialogs === undefined) {
    return error ? (
      <ErrorPage error={error} onRetry={() => void refetch()} />
    ) : (
      <PageTitle title="Your messages" />
    );
  }

  return (
    <>
      <PageTitle title="Your messages" />
      {dialogs.length === 0 ? (
        <p className="dialogs-empty">You have no dialogs yet.</p>
      ) : (
        <ul className="dialogs-list">
          {dialogs.map((dialog) => (
            <DialogItem key={dialog.id} dialog={dialog} />
          ))}
        </ul>
      )}
    </>
  );
}
