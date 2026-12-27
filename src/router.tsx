import type { RouteObject } from 'react-router';
import { AppLayout } from '@/layouts/AppLayout';
import { MenuLayout } from '@/layouts/MenuLayout';
import { AboutPage } from '@/pages/AboutPage';
import { AuthPage } from '@/pages/auth/AuthPage';
import { DialogPage } from '@/pages/dialogs/DialogPage';
import { DialogsPage } from '@/pages/dialogs/DialogsPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { EditPage } from '@/pages/profile/EditPage';
import { ProfilePage } from '@/pages/profile/ProfilePage';
import { SettingsPage } from '@/pages/profile/SettingsPage';
import { RouteErrorPage } from '@/pages/RouteErrorPage';
import { GuestOnly } from '@/session/GuestOnly';
import { HomeRedirect } from '@/session/HomeRedirect';
import { RequireAuth } from '@/session/RequireAuth';

// the prefixes /api, /broadcasting, /storage, /images, /app, /docs and /assets belong to the backend and the build
export const routes: RouteObject[] = [
  {
    errorElement: <RouteErrorPage />,
    children: [
      { path: '/about', element: <AboutPage /> },
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <HomeRedirect /> },
          {
            element: <GuestOnly />,
            children: [
              {
                element: <AuthPage />,
                // the page chooses the form itself, so it is not created anew when the tab changes
                children: [
                  { path: '/login', element: null },
                  { path: '/register', element: null },
                ],
              },
            ],
          },
          {
            element: <RequireAuth />,
            children: [
              {
                element: <MenuLayout />,
                children: [
                  { path: '/profile', element: <ProfilePage /> },
                  { path: '/profile/edit', element: <EditPage /> },
                  { path: '/profile/settings', element: <SettingsPage /> },
                  { path: '/profile/:id', element: <ProfilePage /> },
                  { path: '/dialogs', element: <DialogsPage /> },
                  { path: '/dialogs/:id', element: <DialogPage /> },
                ],
              },
            ],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
];
