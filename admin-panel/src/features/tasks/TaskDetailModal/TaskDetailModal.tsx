import { useTranslation } from 'react-i18next';
import { Modal, Badge, type BadgeVariant } from '@components/ui';
import type { Task, Priority, TaskStatus } from '@app-types/tasks';
import styles from './TaskDetailModal.module.scss';

const PRIORITY_VARIANT: Record<Priority, BadgeVariant> = {
  urgent: 'danger',
  high:   'warning',
  normal: 'info',
  low:    'neutral',
};

const STATUS_VARIANT: Record<TaskStatus, BadgeVariant> = {
  pending:  'warning',
  approved: 'success',
  rejected: 'danger',
};

interface TaskDetailModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
}

const DetailIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
);

export function TaskDetailModal({ task, isOpen, onClose }: TaskDetailModalProps) {
  const { t, i18n } = useTranslation();

  if (!task) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('tasks.detail.modalTitle')}
      subtitle={task.title}
      icon={<DetailIcon />}
      iconVariant="default"
      size="md"
    >
      <div className={styles.content}>
        <div className={styles.badges}>
          <Badge
            label={t(`tasks.priority.${task.priority}`)}
            variant={PRIORITY_VARIANT[task.priority]}
            dot
          />
          <Badge
            label={t(`tasks.status.${task.status}`)}
            variant={STATUS_VARIANT[task.status]}
          />
        </div>

        <div className={styles.grid}>
          <DetailRow label={t('tasks.detail.owner')} value={task.createdByName} />
          <DetailRow label={t('tasks.detail.category')} value={t(`tasks.categories.${task.category}`)} />
          <DetailRow label={t('tasks.detail.createdAt')} value={formatDate(task.createdAt, i18n.language)} />
          {task.reviewedAt && (
            <DetailRow
              label={task.status === 'approved' ? t('tasks.detail.approvedAt') : t('tasks.detail.rejectedAt')}
              value={formatDate(task.reviewedAt, i18n.language)}
            />
          )}
        </div>

        <div className={styles.section}>
          <p className={styles.sectionLabel}>{t('tasks.detail.description')}</p>
          <p className={styles.sectionText}>{task.description}</p>
        </div>

        {task.status === 'rejected' && task.rejectionReason && (
          <div className={styles.rejectionBox}>
            <p className={styles.rejectionLabel}>{t('tasks.detail.rejectionReason')}</p>
            <p className={styles.rejectionText}>{task.rejectionReason}</p>
          </div>
        )}
      </div>
    </Modal>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.detailRow}>
      <span className={styles.detailLabel}>{label}</span>
      <span className={styles.detailValue}>{value}</span>
    </div>
  );
}

function formatDate(dateStr: string, locale: string) {
  return new Date(dateStr).toLocaleDateString(locale === 'tr' ? 'tr-TR' : 'en-US', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
