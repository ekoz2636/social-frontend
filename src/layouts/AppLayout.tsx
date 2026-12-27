import { Link, Outlet } from 'react-router';
import logo from '@/assets/images/logo.svg';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { HeaderProfile } from '@/components/layout/HeaderProfile';
import { MobileMenu } from '@/components/layout/MobileMenu';
import { Toasts } from '@/components/Toasts';
import { useMe } from '@/session/useMe';
import '@/layouts/AppLayout.css';

function Header() {
  const { data: me } = useMe();

  return (
    <header className="header">
      <div className="header__wrapper">
        {me && <MobileMenu />}
        <div className="header__logo">
          <Link to="/">
            <img src={logo} alt="Logo" />
          </Link>
        </div>
        {me && <HeaderProfile user={me} />}
      </div>
    </header>
  );
}

export function AppLayout() {
  return (
    <>
      <Header />
      <Toasts />
      <main className="content">
        <Outlet />
      </main>
      <ConfirmDialog />
    </>
  );
}
