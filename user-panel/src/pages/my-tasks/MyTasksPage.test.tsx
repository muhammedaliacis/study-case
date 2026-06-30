import { screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { renderWithProviders, USER1_AUTH } from '@test/utils/renderWithProviders';
import MyTasksPage from './MyTasksPage';

describe('MyTasksPage', () => {
  it('renders page title, subtitle and new request button', () => {
    renderWithProviders(<MyTasksPage />, { preloadedAuth: USER1_AUTH });

    expect(screen.getByRole('heading', { name: 'Taleplerim' })).toBeInTheDocument();
    expect(
      screen.getByText('Oluşturduğunuz tüm talepler ve güncel durumları.')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Yeni Talep' })).toBeInTheDocument();
  });

  it('loads and renders all tasks for the logged-in user across all statuses', async () => {
    renderWithProviders(<MyTasksPage />, { preloadedAuth: USER1_AUTH });

    await waitFor(() => {
      expect(screen.getByText('VPN erişimi açılması')).toBeInTheDocument();
      expect(screen.getByText('Monitör talebi — 27 inç')).toBeInTheDocument();
      expect(screen.getByText('Sunucu erişim yetkisi — staging')).toBeInTheDocument();
    });
  });

  it('shows tasks from multiple statuses by default', async () => {
    renderWithProviders(<MyTasksPage />, { preloadedAuth: USER1_AUTH });

    await waitFor(() => screen.getByText('VPN erişimi açılması'));

    const pending  = screen.queryAllByText('Bekliyor').length;
    const approved = screen.queryAllByText('Onaylandı').length;
    const rejected = screen.queryAllByText('Reddedildi').length;

    expect(pending + approved + rejected).toBeGreaterThan(1);
  });

  it('does not show approve or reject action buttons', async () => {
    renderWithProviders(<MyTasksPage />, { preloadedAuth: USER1_AUTH });

    await waitFor(() => screen.getByText('VPN erişimi açılması'));

    expect(screen.queryByRole('button', { name: /talebini onayla/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /talebini reddet/i })).not.toBeInTheDocument();
  });

  it('shows total task count badge after tasks load', async () => {
    renderWithProviders(<MyTasksPage />, { preloadedAuth: USER1_AUTH });

    await waitFor(() => {
      expect(screen.getByText(/7 talep/i)).toBeInTheDocument();
    });
  });

  it('opens TaskDetailModal when a detail button is clicked', async () => {
    renderWithProviders(<MyTasksPage />, { preloadedAuth: USER1_AUTH });

    await waitFor(() => screen.getByText('VPN erişimi açılması'));

    fireEvent.click(screen.getAllByRole('button', { name: /detay/i })[0]);

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });
});
