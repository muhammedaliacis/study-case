import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ToastContainer from './Toast';
import { ToastContext, type Toast, type ToastContextValue } from '@contexts/toast';

const mockClose = vi.fn();
const mockToasts = [
  { id: '1', message: 'Success message', type: 'success' },
  { id: '2', message: 'Error message', type: 'error' },
];

const renderWithContext = (toasts: Toast[] = mockToasts as Toast[]) => {
  return render(
    <ToastContext.Provider value={{ toasts, open: vi.fn(), close: mockClose, closeAll: vi.fn() } as ToastContextValue}>
      <ToastContainer />
    </ToastContext.Provider>
  );
};

describe('ToastContainer', () => {
  it('renders nothing when no toasts are present', () => {
    const { container } = renderWithContext([]);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders multiple toasts correctly', () => {
    renderWithContext();
    expect(screen.getByText('Success message')).toBeInTheDocument();
    expect(screen.getByText('Error message')).toBeInTheDocument();
  });

  it('calls close function when close button is clicked', () => {
    renderWithContext();
    const closeButtons = screen.getAllByLabelText('Close');
    fireEvent.click(closeButtons[0]);
    expect(mockClose).toHaveBeenCalledWith('1');
  });

  it('renders toast icons if provided', () => {
    const toastsWithIcon = [
      { id: '1', message: 'msg', icon: <span data-testid="toast-icon">Icon</span>, duration: 3000 }
    ];
    renderWithContext(toastsWithIcon);
    expect(screen.getByTestId('toast-icon')).toBeInTheDocument();
  });
});
