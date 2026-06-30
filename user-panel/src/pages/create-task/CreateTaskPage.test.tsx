import { screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { renderWithProviders, USER1_AUTH } from '@test/utils/renderWithProviders';
import CreateTaskPage from './CreateTaskPage';

describe('CreateTaskPage', () => {
  it('renders page title, subtitle and form fields', () => {
    renderWithProviders(<CreateTaskPage />, { preloadedAuth: USER1_AUTH });

    expect(screen.getByRole('heading', { name: 'Yeni Talep Oluştur' })).toBeInTheDocument();
    expect(screen.getByLabelText(/Başlık/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Açıklama/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Öncelik/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Kategori/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Gönder' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'İptal' })).toBeInTheDocument();
  });

  it('renders priority and category options', () => {
    renderWithProviders(<CreateTaskPage />, { preloadedAuth: USER1_AUTH });

    const prioritySelect = screen.getByLabelText(/Öncelik/);
    expect(prioritySelect).toHaveValue('normal');
    expect(prioritySelect).toContainElement(screen.getByRole('option', { name: 'Düşük' }));
    expect(prioritySelect).toContainElement(screen.getByRole('option', { name: 'Normal' }));
    expect(prioritySelect).toContainElement(screen.getByRole('option', { name: 'Yüksek' }));
    expect(prioritySelect).toContainElement(screen.getByRole('option', { name: 'Acil' }));

    const categorySelect = screen.getByLabelText(/Kategori/);
    expect(categorySelect).toHaveValue('other');
    expect(categorySelect).toContainElement(screen.getByRole('option', { name: 'Teknik Destek' }));
    expect(categorySelect).toContainElement(screen.getByRole('option', { name: 'İzin Talebi' }));
  });

  it('shows required validation errors on empty submit', async () => {
    renderWithProviders(<CreateTaskPage />, { preloadedAuth: USER1_AUTH });

    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }));

    await waitFor(() => {
      expect(screen.getByText('Başlık zorunludur.')).toBeInTheDocument();
      expect(screen.getByText('Açıklama zorunludur.')).toBeInTheDocument();
    });
  });

  it('shows min-length error when title is too short', async () => {
    renderWithProviders(<CreateTaskPage />, { preloadedAuth: USER1_AUTH });

    fireEvent.change(screen.getByLabelText(/Başlık/), { target: { value: 'Kısa' } });
    fireEvent.change(screen.getByLabelText(/Açıklama/), {
      target: { value: 'Bu açıklama yeterince uzun mu acaba, görelim.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }));

    await waitFor(() => {
      expect(screen.getByText('Başlık en az 5 karakter olmalıdır.')).toBeInTheDocument();
    });
  });

  it('shows min-length error when description is too short', async () => {
    renderWithProviders(<CreateTaskPage />, { preloadedAuth: USER1_AUTH });

    fireEvent.change(screen.getByLabelText(/Başlık/), { target: { value: 'Geçerli başlık' } });
    fireEvent.change(screen.getByLabelText(/Açıklama/), { target: { value: 'Çok kısa.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }));

    await waitFor(() => {
      expect(screen.getByText('Açıklama en az 20 karakter olmalıdır.')).toBeInTheDocument();
    });
  });

  it('shows max-length error when title exceeds 100 characters', async () => {
    renderWithProviders(<CreateTaskPage />, { preloadedAuth: USER1_AUTH });

    fireEvent.change(screen.getByLabelText(/Başlık/), {
      target: { value: 'A'.repeat(101) },
    });
    fireEvent.change(screen.getByLabelText(/Açıklama/), {
      target: { value: 'Bu açıklama geçerli uzunlukta bir metin içeriyor.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }));

    await waitFor(() => {
      expect(screen.getByText('Başlık en fazla 100 karakter olabilir.')).toBeInTheDocument();
    });
  });

  it('submits successfully and shows success toast', async () => {
    renderWithProviders(<CreateTaskPage />, { preloadedAuth: USER1_AUTH });

    fireEvent.change(screen.getByLabelText(/Başlık/), {
      target: { value: 'Yeni sunucu erişim talebi' },
    });
    fireEvent.change(screen.getByLabelText(/Açıklama/), {
      target: { value: 'Prod ortamındaki sunucuya SSH erişimi gerekmektedir.' },
    });
    fireEvent.change(screen.getByLabelText(/Öncelik/), { target: { value: 'high' } });
    fireEvent.change(screen.getByLabelText(/Kategori/), { target: { value: 'technical-support' } });

    fireEvent.click(screen.getByRole('button', { name: 'Gönder' }));

    await waitFor(() => {
      expect(screen.getByText('Talebiniz başarıyla oluşturuldu.')).toBeInTheDocument();
    });
  });
});
