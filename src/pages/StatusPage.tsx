import type { ReactNode } from 'react';
import { PageTitle } from '@/components/PageTitle';
import '@/pages/StatusPage.css';

/** A page that is shown instead of the requested one. */
export function StatusPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="status-page">
      <PageTitle title={title} />
      <h1>{title}</h1>
      {children}
    </div>
  );
}
