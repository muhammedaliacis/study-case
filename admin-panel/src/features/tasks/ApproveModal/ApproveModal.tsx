import { useTranslation } from 'react-i18next';
import { Modal } from '@components/ui';
import Button from '@components/ui/Button/Button';
import styles from './ApproveModal.module.scss';

interface ApproveModalProps {
  taskTitle: string;
  isOpen: boolean;
  isLoading: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ApproveModal({
  taskTitle,
  isOpen,
  isLoading,
  onConfirm,
  onClose,
}: ApproveModalProps) {
  const { t } = useTranslation();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('tasks.approve.title')}
      size="sm"
      closeOnOverlay={!isLoading}
      footer={
        <div className={styles.footer}>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            {t('tasks.approve.cancel')}
          </Button>
          <Button variant="primary" onClick={onConfirm} isLoading={isLoading}>
            {t('tasks.approve.confirm')}
          </Button>
        </div>
      }
    >
      <p className={styles.message}>
        {t('tasks.approve.message', { title: taskTitle })}
      </p>
    </Modal>
  );
}
