import { Outlet } from 'react-router';
import { ProfileMenu } from '@/components/layout/ProfileMenu';
import '@/layouts/MenuLayout.css';

export function MenuLayout() {
  return (
    <div className="page">
      <ProfileMenu />
      <div className="page__main">
        <Outlet />
      </div>
    </div>
  );
}
