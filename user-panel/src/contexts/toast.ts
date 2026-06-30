import { createContext } from 'react';

export type ToastOptions = {
  message: string;
  icon?: React.ReactNode;
  style?: React.CSSProperties;
  containerStyle?: React.CSSProperties;
  duration?: number;
};

export type Toast = ToastOptions & {
  id: string;
};

export type ToastContextValue = {
  toasts: Toast[];
  open: (options: ToastOptions) => string;
  close: (id: string) => void;
  closeAll: () => void;
};

export const ToastContext = createContext<ToastContextValue | null>(null);
