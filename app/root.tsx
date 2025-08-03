import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useNavigate,
} from "react-router";
import { ConfigProvider, Layout as AntLayout, Menu, Button, theme } from 'antd';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { useState, useEffect } from 'react';

import type { Route } from "./+types/root";
import "./app.css";
import 'antd/dist/reset.css';

const { Header, Content, Footer } = AntLayout;

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const { token } = theme.useToken();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const menuItems = [
    { key: '/', label: 'Home' },
    ...(user ? [] : [
      { key: '/login', label: 'Login' },
      { key: '/signup-teacher', label: 'Sign Up as Teacher' },
      { key: '/signup-student', label: 'Sign Up as Student' },
    ]),
    ...(user && role === 'teacher' ? [
      { key: '/teacher-dashboard', label: 'Dashboard' },
      { key: '/create-quiz', label: 'Create Quiz' },
    ] : []),
  ];

  return (
    <AntLayout className="min-h-screen">
      <Header className="flex items-center px-4" style={{ background: token.colorBgContainer }}>
        <div className="flex items-center justify-between w-full">
          <div 
            className="text-xl font-bold cursor-pointer" 
            onClick={() => navigate('/')}
            style={{ color: token.colorPrimary }}
          >
            Quiz Management System from F2
          </div>
          <Menu 
            mode="horizontal" 
            items={menuItems}
            selectedKeys={typeof window !== 'undefined' ? [window.location.pathname] : []}
            onClick={({ key }) => navigate(key)}
            className="flex-1 justify-center"
            style={{ border: 'none' }}
          />
          {user ? (
            <div className="flex items-center gap-4">
              <span className="text-gray-600">{role === 'teacher' ? 'Teacher' : 'Student'}: {user.email}</span>
              <Button onClick={handleLogout}>
                Logout
              </Button>
            </div>
          ) : null}
        </div>
      </Header>
      <Content className="p-4 min-h-[90vh] bg-white">
        <div className="container mx-auto max-w-6xl">
          {children}
        </div>
      </Content>
      <Footer className="text-center">
        <p>Quiz Management System by Adi, Kabid, Mithila, Mim, Fahim ©{new Date().getFullYear()}</p>
      </Footer>
    </AntLayout>
  );
}

export default function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#1677ff',
          borderRadius: 6,
        },
      }}
    >
      <AuthProvider>
        <AppLayout>
          <Outlet />
        </AppLayout>
      </AuthProvider>
    </ConfigProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
