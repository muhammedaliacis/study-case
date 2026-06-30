import { screen, waitFor } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { renderWithProviders, USER1_AUTH, USER2_AUTH } from '@test/utils/renderWithProviders';
import DashboardPage from './DashboardPage';

describe('DashboardPage', () => {
  it('renders the page title', () => {
    renderWithProviders(<DashboardPage />, { preloadedAuth: USER1_AUTH });
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
  });

  it('shows all three stat card labels after data loads', async () => {
    renderWithProviders(<DashboardPage />, { preloadedAuth: USER1_AUTH });

    await waitFor(() => {
      expect(screen.getByText('Bekleyen Talepler')).toBeInTheDocument();
      expect(screen.getByText('Onaylanan')).toBeInTheDocument();
      expect(screen.getByText('Reddedilen')).toBeInTheDocument();
    });
  });

  it('shows approved count of 3 for usr-001', async () => {
    renderWithProviders(<DashboardPage />, { preloadedAuth: USER1_AUTH });

    await waitFor(() => screen.getByText('Onaylanan'));

    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('shows different data for usr-002 than usr-001', async () => {
    renderWithProviders(<DashboardPage />, { preloadedAuth: USER2_AUTH });

    await waitFor(() => screen.getByText('Son Talep Güncellemeleri'));

    expect(
      screen.queryByText('Sertifika masrafı geri ödeme')
    ).not.toBeInTheDocument();
  });

  it('renders the priority chart section', async () => {
    renderWithProviders(<DashboardPage />, { preloadedAuth: USER1_AUTH });

    await waitFor(() => {
      expect(screen.getByText('Öncelik dağılımı')).toBeInTheDocument();
    });
  });

  it('renders recent activity with reviewed tasks for usr-001', async () => {
    renderWithProviders(<DashboardPage />, { preloadedAuth: USER1_AUTH });

    await waitFor(() => {
      expect(screen.getByText('Son Talep Güncellemeleri')).toBeInTheDocument();
      expect(screen.getByText('Sertifika masrafı geri ödeme')).toBeInTheDocument();
      expect(screen.getByText('Monitör talebi — 27 inç')).toBeInTheDocument();
      expect(screen.getByText('Sunucu erişim yetkisi — staging')).toBeInTheDocument();
    });
  });
});
