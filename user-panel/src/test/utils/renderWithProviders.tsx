import type { ReactElement, ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import { baseApi } from '@store/services/baseApi';
import authReducer from '@store/slices/authSlice';
import ToastProvider from '@app/providers/ToastProvider';
import type { User } from '@app-types/users';

interface AuthState {
  user: User;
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

export const USER1_AUTH: AuthState = {
  user: { id: 'usr-001', name: 'Ayşe Yılmaz', email: 'user1@test.com', department: 'Operasyon' },
  token: btoa('usr-001:1234567890'),
  isAuthenticated: true,
  loading: false,
  error: null,
};

export const USER2_AUTH: AuthState = {
  user: { id: 'usr-002', name: 'Mehmet Kaya', email: 'user2@test.com', department: 'Satın Alma' },
  token: btoa('usr-002:1234567890'),
  isAuthenticated: true,
  loading: false,
  error: null,
};

export const USER3_AUTH: AuthState = {
  user: { id: 'usr-003', name: 'Zeynep Demir', email: 'user3@test.com', department: 'İnsan Kaynakları' },
  token: btoa('usr-003:1234567890'),
  isAuthenticated: true,
  loading: false,
  error: null,
};
