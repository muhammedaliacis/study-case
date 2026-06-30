import { screen, fireEvent, waitFor, within } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { renderWithProviders, ADMIN_AUTH } from '@test/utils/renderWithProviders';
import UsersPage from './UsersPage';

describe('UsersPage', () => {
  it('renders page title and add user button', () => {
    renderWithProviders(<UsersPage />, { preloadedAuth: ADMIN_AUTH });

    expect(screen.getByText('Kullanıcı yönetimi')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /yeni kullanıcı/i })).toBeInTheDocument();
  });

  it('loads and renders admin users from the API', async () => {
    renderWithProviders(<UsersPage />, { preloadedAuth: ADMIN_AUTH });

    await waitFor(() => {
      expect(screen.getByText('admin@test.com')).toBeInTheDocument();
      expect(screen.getByText('moderator@test.com')).toBeInTheDocument();
      expect(screen.getByText('viewer@test.com')).toBeInTheDocument();
    });
  });

  it('marks the logged-in user with a "Siz" badge', async () => {
    renderWithProviders(<UsersPage />, { preloadedAuth: ADMIN_AUTH });

    await waitFor(() => screen.getByText('admin@test.com'));

    expect(screen.getByText('Siz')).toBeInTheDocument();
  });

  it('disables the delete button for the current user (self-deletion guard)', async () => {
    renderWithProviders(<UsersPage />, { preloadedAuth: ADMIN_AUTH });

    await waitFor(() => screen.getByText('admin@test.com'));

    const selfRow = screen.getByText('admin@test.com').closest('tr')!;
    const deleteBtn = within(selfRow).getByRole('button', { name: /sil/i });

    expect(deleteBtn).toBeDisabled();
    expect(deleteBtn).toHaveAttribute('title', 'Kendinizi silemezsiniz');
  });

  it('delete flow: opens confirmation modal and shows success toast on confirm', async () => {
    renderWithProviders(<UsersPage />, { preloadedAuth: ADMIN_AUTH });

    await waitFor(() => screen.getByText('viewer@test.com'));

    const viewerRow = screen.getByText('viewer@test.com').closest('tr')!;
    fireEvent.click(within(viewerRow).getByRole('button', { name: /sil/i }));

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Kullanıcıyı sil')).toBeInTheDocument();
    });

    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Sil' }));

    await waitFor(() => {
      expect(screen.getByText('Kullanıcı silindi.')).toBeInTheDocument();
    });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('add user flow: opens UserFormModal when add button is clicked', async () => {
    renderWithProviders(<UsersPage />, { preloadedAuth: ADMIN_AUTH });

    fireEvent.click(screen.getByRole('button', { name: /yeni kullanıcı/i }));

    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());

    expect(
      within(screen.getByRole('dialog')).getByRole('heading', { name: 'Yeni kullanıcı' })
    ).toBeInTheDocument();
  });

  it('edit flow: opens UserFormModal pre-filled with user data', async () => {
    renderWithProviders(<UsersPage />, { preloadedAuth: ADMIN_AUTH });

    await waitFor(() => screen.getByText('moderator@test.com'));

    const modRow = screen.getByText('moderator@test.com').closest('tr')!;
    fireEvent.click(within(modRow).getByRole('button', { name: /düzenle/i }));

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Kullanıcıyı düzenle')).toBeInTheDocument();
    });
  });
});
