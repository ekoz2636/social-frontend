import { useState } from 'react';
import { Link } from 'react-router';
import '@/components/layout/MobileMenu.css';

const ITEMS = [
  { to: '/profile', label: 'My profile' },
  { to: '/dialogs', label: 'Messages' },
  { to: '/profile/settings', label: 'Settings' },
];

function CloseIcon() {
  return (
    <svg className="mobile-menu__icon" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M.397.397c.53-.53 1.389-.53 1.919 0l17.27 17.27a1.357 1.357 0 11-1.919 1.919L.397 2.316a1.357 1.357 0 010-1.919z" />
      <path d="M19.603.397a1.357 1.357 0 00-1.919 0L.414 17.667a1.357 1.357 0 101.919 1.919l17.27-17.27c.53-.53.53-1.389 0-1.919z" />
    </svg>
  );
}

function HamburgerIcon() {
  return (
    <svg className="mobile-menu__icon" viewBox="0 0 16 12" aria-hidden="true">
      <path d="M0 0h16v2H0V0zm0 5h16v2H0V5zm0 5h16v2H0v-2z" />
    </svg>
  );
}

export function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="mobile-menu" aria-label="Mobile menu">
      <button
        type="button"
        className="mobile-menu__toggle"
        aria-label={isOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <CloseIcon /> : <HamburgerIcon />}
      </button>
      {isOpen && (
        <ul className="mobile-menu__panel">
          {ITEMS.map(({ to, label }) => (
            <li key={to} className="mobile-menu__item">
              <Link to={to} onClick={() => setIsOpen(false)}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </nav>
  );
}
