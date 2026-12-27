import type { ReactNode } from 'react';
import '@/layouts/SectionLayout.css';

/** Form of the profile or of the settings with the list of sections, there is only one section now. */
export function SectionLayout({ children }: { children: ReactNode }) {
  return (
    <div className="profile-edit">
      <section className="profile-edit__section">
        <h4 className="section-header">Main</h4>
        {children}
      </section>
      <aside>
        <ul className="sections-list">
          <li className="section-item">Main</li>
        </ul>
      </aside>
    </div>
  );
}
