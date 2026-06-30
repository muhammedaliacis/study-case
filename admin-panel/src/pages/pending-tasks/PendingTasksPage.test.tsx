import { screen, fireEvent, waitFor, within } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import {
  renderWithProviders,
  ADMIN_AUTH,
  MODERATOR_AUTH,
  VIEWER_AUTH,
} from '@test/utils/renderWithProviders';
import PendingTasksPage from './PendingTasksPage';

describe('PendingTasksPage', () => {
  it('renders page title and subtitle', () => {
    renderWithProviders(<PendingTasksPage />, { preloadedAuth: ADMIN_AUTH });

    expect(screen.getByText('Bekleyen Talepler')).toBeInTheDocument();
    expect(screen.getByText('İncelemenizi bekleyen talepler.')).toBeInTheDocument();
  });

  it('loads and renders pending tasks from the API', async () => {
    renderWithProviders(<PendingTasksPage />, { preloadedAuth: ADMIN_AUTH });

    await waitFor(() => {
      expect(screen.getByText('VPN erişimi açılması')).toBeInTheDocument();
    });
  });

  it('renders enabled approve and reject buttons for Admin', async () => {
    renderWithProviders(<PendingTasksPage />, { preloadedAuth: ADMIN_AUTH });

    await waitFor(() => screen.getAllByRole('button', { name: /talebini onayla/i }));

    const approveButtons = screen.getAllByRole('button', { name: /talebini onayla/i });
    const rejectButtons = screen.getAllByRole('button', { name: /talebini reddet/i });

    expect(approveButtons.length).toBeGreaterThan(0);
    approveButtons.forEach((btn) => expect(btn).not.toBeDisabled());

    expect(rejectButtons.length).toBeGreaterThan(0);
    rejectButtons.forEach((btn) => expect(btn).not.toBeDisabled());
  });

  it('renders enabled approve and reject buttons for Moderator', async () => {
    renderWithProviders(<PendingTasksPage />, { preloadedAuth: MODERATOR_AUTH });

    await waitFor(() => screen.getAllByRole('button', { name: /talebini onayla/i }));

    screen
      .getAllByRole('button', { name: /talebini onayla/i })
      .forEach((btn) => expect(btn).not.toBeDisabled());
  });

  it('renders disabled approve and reject buttons for Viewer', async () => {
    renderWithProviders(<PendingTasksPage />, { preloadedAuth: VIEWER_AUTH });

    await waitFor(() => screen.getAllByRole('button', { name: /talebini onayla/i }));

    screen
      .getAllByRole('button', { name: /talebini onayla/i })
      .forEach((btn) => expect(btn).toBeDisabled());

    screen
      .getAllByRole('button', { name: /talebini reddet/i })
      .forEach((btn) => expect(btn).toBeDisabled());
  });

  it('opens ApproveModal when an approve button is clicked', async () => {
    renderWithProviders(<PendingTasksPage />, { preloadedAuth: ADMIN_AUTH });

    await waitFor(() => screen.getAllByRole('button', { name: /talebini onayla/i }));

    fireEvent.click(screen.getAllByRole('button', { name: /talebini onayla/i })[0]);

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Talebi onayla')).toBeInTheDocument();
    });
  });

  it('approve flow: confirm closes modal and shows success toast', async () => {
    renderWithProviders(<PendingTasksPage />, { preloadedAuth: ADMIN_AUTH });

    await waitFor(() => screen.getAllByRole('button', { name: /talebini onayla/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /talebini onayla/i })[0]);

    await waitFor(() => screen.getByRole('dialog'));

    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Onayla' }));

    await waitFor(() => {
      expect(screen.getByText('Talep onaylandı.')).toBeInTheDocument();
    });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('approve flow: cancel closes modal without calling the API', async () => {
    renderWithProviders(<PendingTasksPage />, { preloadedAuth: ADMIN_AUTH });

    await waitFor(() => screen.getAllByRole('button', { name: /talebini onayla/i }));
    const initialCount = screen.getAllByRole('button', { name: /talebini onayla/i }).length;

    fireEvent.click(screen.getAllByRole('button', { name: /talebini onayla/i })[0]);
    await waitFor(() => screen.getByRole('dialog'));

    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'İptal' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /talebini onayla/i })).toHaveLength(initialCount);
  });

  it('opens RejectModal when a reject button is clicked', async () => {
    renderWithProviders(<PendingTasksPage />, { preloadedAuth: ADMIN_AUTH });

    await waitFor(() => screen.getAllByRole('button', { name: /talebini reddet/i }));

    fireEvent.click(screen.getAllByRole('button', { name: /talebini reddet/i })[0]);

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText('Talebi Reddet')).toBeInTheDocument();
    });
  });

  it('reject flow: shows validation error when reason is too short', async () => {
    renderWithProviders(<PendingTasksPage />, { preloadedAuth: ADMIN_AUTH });

    await waitFor(() => screen.getAllByRole('button', { name: /talebini reddet/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /talebini reddet/i })[0]);
    await waitFor(() => screen.getByRole('dialog'));

    fireEvent.change(screen.getByLabelText(/red sebebi/i), { target: { value: 'kısa' } });
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Reddet' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Red sebebi en az 10 karakter olmalıdır.'
      );
    });
  });

  it('reject flow: confirm with valid reason closes modal and shows success toast', async () => {
    renderWithProviders(<PendingTasksPage />, { preloadedAuth: ADMIN_AUTH });

    await waitFor(() => screen.getAllByRole('button', { name: /talebini reddet/i }));
    fireEvent.click(screen.getAllByRole('button', { name: /talebini reddet/i })[0]);
    await waitFor(() => screen.getByRole('dialog'));

    fireEvent.change(screen.getByLabelText(/red sebebi/i), {
      target: { value: 'Bütçe yetersizliği nedeniyle bu talep reddedilmiştir.' },
    });

    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Reddet' }));

    await waitFor(() => {
      expect(screen.getByText('Talep reddedildi.')).toBeInTheDocument();
    });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
