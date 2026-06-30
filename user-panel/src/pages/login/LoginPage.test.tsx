import { screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { renderWithProviders } from '@test/utils/renderWithProviders';
import LoginPage from './LoginPage';

describe('LoginPage', () => {
  it('renders email, password fields and submit button', () => {
    renderWithProviders(<LoginPage />);

    expect(screen.getByLabelText('E-posta')).toBeInTheDocument();
    expect(screen.getByLabelText('Şifre')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Giriş Yap' })).toBeInTheDocument();
  });

  it('shows required validation errors on empty submit', async () => {
    renderWithProviders(<LoginPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Giriş Yap' }));

    await waitFor(() => {
      expect(screen.getByText('E-posta zorunludur.')).toBeInTheDocument();
      expect(screen.getByText('Şifre zorunludur.')).toBeInTheDocument();
    });
  });

  it('shows invalid email validation error', async () => {
    renderWithProviders(<LoginPage />);

    fireEvent.change(screen.getByLabelText('E-posta'), { target: { value: 'not-an-email' } });
    fireEvent.change(screen.getByLabelText('Şifre'), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: 'Giriş Yap' }));

    await waitFor(() => {
      expect(screen.getByText('Geçerli bir e-posta adresi girin.')).toBeInTheDocument();
    });
  });

  it('shows password min-length validation error', async () => {
    renderWithProviders(<LoginPage />);

    fireEvent.change(screen.getByLabelText('E-posta'), { target: { value: 'user1@test.com' } });
    fireEvent.change(screen.getByLabelText('Şifre'), { target: { value: 'ab' } });
    fireEvent.click(screen.getByRole('button', { name: 'Giriş Yap' }));

    await waitFor(() => {
      expect(screen.getByText('Şifre en az 4 karakter olmalıdır.')).toBeInTheDocument();
    });
  });

  it('shows server error alert on wrong credentials', async () => {
    renderWithProviders(<LoginPage />);

    fireEvent.change(screen.getByLabelText('E-posta'), { target: { value: 'wrong@test.com' } });
    fireEvent.change(screen.getByLabelText('Şifre'), { target: { value: 'wrongpass' } });
    fireEvent.click(screen.getByRole('button', { name: 'Giriş Yap' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('E-posta veya şifre hatalı.');
    });
  });

  it('authenticates user in the store on successful login', async () => {
    const { store } = renderWithProviders(<LoginPage />);

    fireEvent.change(screen.getByLabelText('E-posta'), { target: { value: 'user1@test.com' } });
    fireEvent.change(screen.getByLabelText('Şifre'), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: 'Giriş Yap' }));

    await waitFor(() => {
      const auth = store.getState().auth;
      expect(auth.isAuthenticated).toBe(true);
      expect(auth.user?.email).toBe('user1@test.com');
      expect(auth.user?.department).toBe('Operasyon');
      expect(auth.token).not.toBeNull();
    });
  });

  it('displays test account hints', () => {
    renderWithProviders(<LoginPage />);

    expect(screen.getByText('user1@test.com')).toBeInTheDocument();
    expect(screen.getByText('user2@test.com')).toBeInTheDocument();
    expect(screen.getByText('user3@test.com')).toBeInTheDocument();
  });
});
