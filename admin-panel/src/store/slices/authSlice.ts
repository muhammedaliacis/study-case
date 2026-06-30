import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import apiClient from '@store/services/client/api';
import type { AdminUser } from '@app-types/users';

export type { AdminUser };

interface AuthState {
  user: AdminUser | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

interface LoginCredentials {
  email: string;
  password: string;
}

interface LoginResponse {
  user: AdminUser;
  token: string;
}

const STORAGE_KEY = 'admin_session';

function loadSession(): Pick<AuthState, 'user' | 'token' | 'isAuthenticated'> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { user: null, token: null, isAuthenticated: false };
    const { user, token } = JSON.parse(raw) as { user: AdminUser; token: string };
    if (!user || !token) return { user: null, token: null, isAuthenticated: false };
    return { user, token, isAuthenticated: true };
  } catch {
    return { user: null, token: null, isAuthenticated: false };
  }
}

function saveSession(user: AdminUser, token: string) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ user, token }));
}

function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
}

export const login = createAsyncThunk<LoginResponse, LoginCredentials, { rejectValue: string }>(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.post<LoginResponse>('/auth/login', credentials);
      return data;
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        return rejectWithValue(err.response?.data?.message ?? 'Giriş başarısız.');
      }
      return rejectWithValue('Beklenmeyen bir hata oluştu.');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    ...loadSession(),
    loading: false,
    error: null,
  } as AuthState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      clearSession();
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action: PayloadAction<LoginResponse>) => {
        const { user, token } = action.payload;
        state.loading = false;
        state.user = user;
        state.token = token;
        state.isAuthenticated = true;
        saveSession(user, token);
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Giriş başarısız.';
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
