import { useEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './Modal.module.scss';
import Icon from '../Icon';

export type ModalSize = 'sm' | 'md' | 'lg';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  iconVariant?: 'default' | 'danger' | 'success' | 'warning';
  size?: ModalSize;
  closeOnOverlay?: boolean;
  children: ReactNode;
  footer?: ReactNode;
}

export const Modal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  icon,
  iconVariant = 'default',
  size = 'md',
  closeOnOverlay = true,
  children,
  footer,
}: ModalProps) => {
  const { t } = useTranslation();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (isOpen) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className={styles.overlay}
      onClick={closeOnOverlay ? (e) => e.target === e.currentTarget && onClose() : undefined}
    >
      <div
        className={`${styles.modal} ${styles[size]}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <div className={styles.header}>
          {icon && (
            <div className={`${styles.iconWrap} ${styles[`icon_${iconVariant}`]}`}>
              {icon}
            </div>
          )}
          <div className={styles.headerText}>
            <h2 id="modal-title" className={styles.title}>{title}</h2>
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label={t('common.close')}>
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className={styles.body}>
          {children}
        </div>

        {footer && (
          <div className={styles.footer}>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}