import { useState, useCallback, useMemo, type ReactNode } from 'react';
import { ToastContext, type Toast, type ToastOptions } from '@contexts/toast';
import { Toast as ToastContainer } from '@components/ui';
import logger from '@utils/logger';

interface ToastProviderProps {
  children: ReactNode;
}

export default function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const close = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const closeAll = useCallback(() => {
    setToasts([]);
  }, []);

  const open = useCallback((options: ToastOptions): string => {
    const id = crypto.randomUUID();
    const duration = options.duration ?? 3000;

    const toast: Toast = {
      id,
      ...options,
      duration,
    };

    logger.info(`Opening toast: ${options.message}`, 'ToastProvider');
    setToasts((prev) => [...prev, toast]);

    if (duration > 0) {
      setTimeout(() => close(id), duration);
    }

    return id;
  }, [close]);

  const value = useMemo(() => ({
    toasts,
    open,
    close,
    closeAll,
  }), [toasts, open, close, closeAll]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastContainer />
    </ToastContext.Provider>
  );
}
