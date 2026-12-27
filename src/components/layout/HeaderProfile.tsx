import { useMutation } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { logout } from '@/api/session';
import type { User } from '@/api/types';
import { reloadTo } from '@/lib/navigation';
import { LOGIN_PATH } from '@/session/next';
import '@/components/layout/HeaderProfile.css';

function ProfilePopup({ onClose }: { onClose: () => void }) {
  const { mutate, isPending } = useMutation({
    mutationFn: logout,
    onSuccess: () => reloadTo(LOGIN_PATH),
  });

  return (
    <div className="header__profile-popup">
      <Link to="/profile" onClick={onClose}>
        My profile
      </Link>
      <div className="border" />
      <Link to="/profile/edit" onClick={onClose}>
        Edit profile
      </Link>
      <Link to="/profile/settings" onClick={onClose}>
        Settings
      </Link>
      <div className="border" />
      <button type="button" disabled={isPending} onClick={() => mutate()}>
        Log out
      </button>
    </div>
  );
}

export function HeaderProfile({ user }: { user: User }) {
  const [isOpen, setIsOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (event.target instanceof Node && !container.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('click', closeOnOutsideClick);

    return () => document.removeEventListener('click', closeOnOutsideClick);
  }, [isOpen]);

  return (
    <div className="header__profile" ref={container}>
      <button
        type="button"
        className="header__profile-toggle"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="header__profile-label">{user.firstName}</span>
        <img src={user.avatar} alt="" />
        <span className="arrow" />
      </button>
      {isOpen && <ProfilePopup onClose={() => setIsOpen(false)} />}
    </div>
  );
}
