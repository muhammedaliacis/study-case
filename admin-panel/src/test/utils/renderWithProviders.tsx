import type { ReactElement, ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from '@store/services/baseApi';
import authReducer from '@store/slices/authSlice';
import ToastProvider from '@app/providers/ToastProvider';
import type { AdminUser } from '@app-types/users';

interface AuthState {
  user: AdminUser;
  token: string;
  isAuthenticated: true;
  loading: false;
  error: null;
}

interface RenderProviderOptions extends Omit<RenderOptions, 'wrapper'> {
  initialEntry?: string;
  preloadedAuth?: AuthState;
}

export function makeTestStore(preloadedAuth?: AuthState) {
  return configureStore({
    reducer: {
      [baseApi.reducerPath]: baseApi.reducer,
      auth: authReducer,
    },
    preloadedState: preloadedAuth ? { auth: preloadedAuth } : undefined,
    middleware: (getDefault) => getDefault().concat(baseApi.middleware),
  });
}

export function renderWithProviders(
  ui: ReactElement,
  { initialEntry = '/', preloadedAuth, ...options }: RenderProviderOptions = {}
) {
  const store = makeTestStore(preloadedAuth);

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <Provider store={store}>
        <MemoryRouter initialEntries={[initialEntry]}>
          <ToastProvider>{children}</ToastProvider>
        </MemoryRouter>
      </Provider>
    );
  }

  return { ...render(ui, { wrapper: Wrapper, ...options }), store };
}

export const ADMIN_AUTH: AuthState = {
  user: { id: 'adm-001', name: 'Test Admin', email: 'admin@test.com', role: 'Admin' },
  token: btoa('adm-001:1234567890'),
  isAuthenticated: true,
  loading: false,
  error: null,
};

export const MODERATOR_AUTH: AuthState = {
  user: { id: 'adm-002', name: 'Test Moderator', email: 'moderator@test.com', role: 'Moderator' },
  token: btoa('adm-002:1234567890'),
  isAuthenticated: true,
  loading: false,
  error: null,
};

export const VIEWER_AUTH: AuthState = {
  user: { id: 'adm-003', name: 'Test Viewer', email: 'viewer@test.com', role: 'Viewer' },
  token: btoa('adm-003:1234567890'),
  isAuthenticated: true,
  loading: false,
  error: null,
};
