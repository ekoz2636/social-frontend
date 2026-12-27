import { NavLink, useLocation } from 'react-router';
import { LoginForm } from '@/components/auth/LoginForm';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { PageTitle } from '@/components/PageTitle';
import { LOGIN_PATH, REGISTER_PATH } from '@/session/next';
import '@/pages/auth/AuthPage.css';

/** Both forms stay in the document, so the entered values are kept when the tab is changed. */
export function AuthPage() {
  const { pathname, search } = useLocation();
  const isRegister = pathname === REGISTER_PATH;

  return (
    <div className="auth">
      <PageTitle title={isRegister ? 'Sign up' : 'Sign in'} />
      <div className="auth__headers">
        <h3>
          <NavLink className="auth__header-title" to={LOGIN_PATH + search} replace>
            Login
          </NavLink>
        </h3>
        <h3>
          <NavLink className="auth__header-title" to={REGISTER_PATH + search} replace>
            Register
          </NavLink>
        </h3>
      </div>
      <div hidden={isRegister}>
        <LoginForm />
      </div>
      <div hidden={!isRegister}>
        <RegisterForm />
      </div>
    </div>
  );
}
