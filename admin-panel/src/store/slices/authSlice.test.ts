import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@store/services/client/api', () => ({
  default: { post: vi.fn() },
}));

vi.mock('axios', () => ({
  default: { isAxiosError: vi.fn() },
}));

import authReducer, { login, logout, clearError } from './authSlice';
import apiClient from '@store/services/client/api';
import axios from 'axios';
import type { AdminUser } from '@app-types/users';

const MOCK_USER: AdminUser = {
  id: 'adm-001',
  name: 'Test Admin',
  email: 'admin@test.com',
  role: 'Admin',
};

const MOCK_TOKEN = 'token-abc-123';
const STORAGE_KEY = 'admin_session';

function makeStore() {
  return configureStore({ reducer: { auth: authReducer } });
}

describe('authSlice', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  describe('initial state', () => {
    it('is unauthenticated when localStorage is empty', () => {
      const state = makeStore().getState().auth;

      expect(state.user).toBeNull();
      expect(state.token).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.loading).toBe(false);
      expect(state.error).toBeNull();
    });
  });

  describe('logout reducer', () => {
    it('clears user, token and isAuthenticated from state', () => {
      const loggedInState = {
        user: MOCK_USER,
        token: MOCK_TOKEN,
        isAuthenticated: true,
        loading: false,
        error: null,
      };

      const next = authReducer(loggedInState, logout());

      expect(next.user).toBeNull();
      expect(next.token).toBeNull();
      expect(next.isAuthenticated).toBe(false);
      expect(next.error).toBeNull();
    });

    it('removes the session from localStorage', () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: MOCK_USER, token: MOCK_TOKEN }));

      makeStore().dispatch(logout());

      expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    });
  });

  describe('clearError reducer', () => {
    it('sets error to null', () => {
      const stateWithError = {
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: 'Giriş başarısız.',
      };

      const next = authReducer(stateWithError, clearError());

      expect(next.error).toBeNull();
    });

    it('is a no-op when error is already null', () => {
      const cleanState = {
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      };

      const next = authReducer(cleanState, clearError());

      expect(next.error).toBeNull();
    });
  });

  describe('login thunk', () => {
    it('sets loading=true and clears error while pending', () => {
      const stateWithError = {
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: 'Önceki hata',
      };

      const next = authReducer(
        stateWithError,
        login.pending('', { email: '', password: '' })
      );

      expect(next.loading).toBe(true);
      expect(next.error).toBeNull();
    });

    it('sets user, token and isAuthenticated when fulfilled', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({
        data: { user: MOCK_USER, token: MOCK_TOKEN },
      });

      const store = makeStore();
      await store.dispatch(login({ email: 'admin@test.com', password: 'admin123' }));

      const state = store.getState().auth;
      expect(state.user).toEqual(MOCK_USER);
      expect(state.token).toBe(MOCK_TOKEN);
      expect(state.isAuthenticated).toBe(true);
      expect(state.loading).toBe(false);
      expect(state.error).toBeNull();
    });

    it('saves session to localStorage when fulfilled', async () => {
      vi.mocked(apiClient.post).mockResolvedValue({
        data: { user: MOCK_USER, token: MOCK_TOKEN },
      });

      await makeStore().dispatch(login({ email: 'admin@test.com', password: 'admin123' }));

      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
      expect(saved?.user).toEqual(MOCK_USER);
      expect(saved?.token).toBe(MOCK_TOKEN);
    });

    it('sets error from the API message on axios error', async () => {
      vi.mocked(apiClient.post).mockRejectedValue({
        response: { data: { message: 'E-posta veya şifre hatalı.' } },
      });
      vi.mocked(axios.isAxiosError).mockReturnValue(true);

      const store = makeStore();
      await store.dispatch(login({ email: 'wrong@test.com', password: 'wrong' }));

      const state = store.getState().auth;
      expect(state.error).toBe('E-posta veya şifre hatalı.');
      expect(state.loading).toBe(false);
      expect(state.isAuthenticated).toBe(false);
    });

    it('uses "Giriş başarısız." fallback when axios error has no API message', async () => {
      vi.mocked(apiClient.post).mockRejectedValue({ response: { data: {} } });
      vi.mocked(axios.isAxiosError).mockReturnValue(true);

      const store = makeStore();
      await store.dispatch(login({ email: 'wrong@test.com', password: 'wrong' }));

      expect(store.getState().auth.error).toBe('Giriş başarısız.');
    });

    it('uses generic message for non-axios errors', async () => {
      vi.mocked(apiClient.post).mockRejectedValue(new Error('Network Error'));
      vi.mocked(axios.isAxiosError).mockReturnValue(false);

      const store = makeStore();
      await store.dispatch(login({ email: 'admin@test.com', password: 'admin123' }));

      expect(store.getState().auth.error).toBe('Beklenmeyen bir hata oluştu.');
    });

    it('does not persist anything to localStorage on rejected', async () => {
      vi.mocked(apiClient.post).mockRejectedValue({
        response: { data: { message: 'Hata' } },
      });
      vi.mocked(axios.isAxiosError).mockReturnValue(true);

      await makeStore().dispatch(login({ email: 'wrong@test.com', password: 'wrong' }));

      expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    });
  });

  describe('loadSession — session restoration on module init', () => {
    it('restores user and token from a valid localStorage entry', async () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ user: MOCK_USER, token: MOCK_TOKEN })
      );

      vi.resetModules();
      const { default: freshReducer } = await import('./authSlice');
      const state = configureStore({ reducer: { auth: freshReducer } }).getState().auth;

      expect(state.user).toEqual(MOCK_USER);
      expect(state.token).toBe(MOCK_TOKEN);
      expect(state.isAuthenticated).toBe(true);
    });

    it('starts unauthenticated when localStorage data is malformed JSON', async () => {
      localStorage.setItem(STORAGE_KEY, 'invalid-json{{{');

      vi.resetModules();
      const { default: freshReducer } = await import('./authSlice');
      const state = configureStore({ reducer: { auth: freshReducer } }).getState().auth;

      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });

    it('starts unauthenticated when stored entry is missing user or token', async () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: null, token: null }));

      vi.resetModules();
      const { default: freshReducer } = await import('./authSlice');
      const state = configureStore({ reducer: { auth: freshReducer } }).getState().auth;

      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });
});
