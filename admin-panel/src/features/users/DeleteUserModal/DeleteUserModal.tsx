import { useTranslation } from 'react-i18next';
import { Modal } from '@components/ui';
import Button from '@components/ui/Button/Button';
import type { AdminUser } from '@app-types/users';
import styles from './DeleteUserModal.module.scss';

interface DeleteUserModalProps {
  isOpen: boolean;
  user: AdminUser | null;
  isLoading: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function DeleteUserModal({
  isOpen,
  user,
  isLoading,
  onConfirm,
  onClose,
}: DeleteUserModalProps) {
  const { t } = useTranslation();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('users.delete.title')}
      iconVariant="danger"
      size="sm"
      closeOnOverlay={!isLoading}
      footer={
        <div className={styles.footer}>
          <Button variant="outline" size="sm" onClick={onClose} disabled={isLoading}>
            {t('users.delete.cancel')}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={onConfirm}
            isLoading={isLoading}
            className={styles.deleteBtn}
          >
            {t('users.delete.confirm')}
          </Button>
        </div>
      }
    >
      <p className={styles.message}>
        {t('users.delete.message', { name: user?.name ?? '' })}
      </p>
    </Modal>
  );
}
