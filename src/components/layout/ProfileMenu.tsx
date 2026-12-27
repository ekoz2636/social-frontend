import { Link } from 'react-router';
import '@/components/layout/ProfileMenu.css';

function MenuItem({ to, icon, label }: { to: string; icon: string; label: string }) {
  return (
    <Link to={to}>
      <span className="menu-list__item-wrapper">
        <span className={`menu-list__icon menu-list__icon_${icon}`} />
        <span className="menu-list__item-label">{label}</span>
      </span>
    </Link>
  );
}

export function ProfileMenu() {
  return (
    <nav className="profile-menu" aria-label="Main menu">
      <ul>
        <li className="menu-list__item">
          <MenuItem to="/profile" icon="home" label="My profile" />
        </li>
        <li className="menu-list__item">
          <MenuItem to="/dialogs" icon="messages" label="Messages" />
        </li>
        <li className="menu-list__item menu-list__item_more">
          <MenuItem to="/profile/settings" icon="settings" label="Settings" />
        </li>
      </ul>
    </nav>
  );
}
