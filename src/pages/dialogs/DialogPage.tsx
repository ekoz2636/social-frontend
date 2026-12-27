import { PageTitle } from '@/components/PageTitle';
import { useIdParam } from '@/lib/useIdParam';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function DialogPage() {
  const id = useIdParam();
  if (id === null) {
    return <NotFoundPage />;
  }

  return (
    <>
      <PageTitle title="Dialog" />
      <h1>Dialog {id}</h1>
    </>
  );
}
