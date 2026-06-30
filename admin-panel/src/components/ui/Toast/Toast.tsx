import { useContext } from 'react';
import { ToastContext } from '@contexts/toast';
import styles from './Toast.module.scss';

export default function ToastContainer() {
  const context = useContext(ToastContext);

  if (!context || context.toasts.length === 0) return null;

  const { toasts, close } = context;

  return (
    <div className={styles.container}>
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={styles.toast}
          style={toast.containerStyle}
        >
          {toast.icon && <span className={styles.icon}>{toast.icon}</span>}
          <span className={styles.message} style={toast.style}>
            {toast.message}
          </span>
          <button
            className={styles.closeButton}
            onClick={() => close(toast.id)}
            aria-label="Close"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
