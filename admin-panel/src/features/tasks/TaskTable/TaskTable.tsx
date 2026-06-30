import { useTranslation } from "react-i18next";
import type { Task, Priority, TaskStatus } from "@app-types/tasks";
import { Badge, type BadgeVariant } from "@components/ui";
import Button from "@components/ui/Button/Button";
import styles from "./TaskTable.module.scss";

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

interface TaskTableProps {
  tasks: Task[];
  isLoading: boolean;
  canReview?: boolean;
  onApprove?: (task: Task) => void;
  onReject?: (task: Task) => void;
  onDetail: (task: Task) => void;
}

const SKELETON_ROWS = 5;
const SKELETON_COLS = 6;

const formatDate = (dateStr: string, locale: string) =>
  new Date(dateStr).toLocaleDateString(locale === 'tr' ? 'tr-TR' : 'en-US', {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const TableHead = () => {
  const { t } = useTranslation();
  return (
    <tr>
      <th className={styles.th}>{t('tasks.table.colRequest')}</th>
      <th className={styles.th}>{t('tasks.table.colOwner')}</th>
      <th className={styles.th}>{t('tasks.table.colPriority')}</th>
      <th className={styles.th}>{t('tasks.table.colStatus')}</th>
      <th className={styles.th}>{t('tasks.table.colDate')}</th>
      <th className={`${styles.th} ${styles.thActions}`}>{t('tasks.table.colActions')}</th>
    </tr>
  );
};

const SkeletonRows = () => (
  <>
    {Array.from({ length: SKELETON_ROWS }).map((_, i) => (
      <tr key={i} className={styles.skeletonRow}>
        {Array.from({ length: SKELETON_COLS }).map((_, j) => (
          <td key={j}><span className={styles.skeleton} /></td>
        ))}
      </tr>
    ))}
  </>
);

export const TaskTable = ({
  tasks,
  isLoading,
  canReview,
  onApprove,
  onReject,
  onDetail,
}: TaskTableProps) => {
  const { t, i18n } = useTranslation();

  if (isLoading) {
    return (
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead><TableHead /></thead>
          <tbody><SkeletonRows /></tbody>
        </table>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className={styles.empty}>
        <span className={styles.emptyIcon}>📭</span>
        <p className={styles.emptyTitle}>{t('tasks.table.emptyTitle')}</p>
        <p className={styles.emptyDesc}>{t('tasks.table.emptyDesc')}</p>
      </div>
    );
  }

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead><TableHead /></thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id} className={styles.row}>
              <td className={styles.tdTitle}>
                <div className={styles.titleWrap}>
                  <span className={styles.title}>{task.title}</span>
                  <span className={styles.category}>{t(`tasks.categories.${task.category}`)}</span>
                </div>
              </td>

              <td className={styles.tdOwner}>
                <div className={styles.owner}>
                  <span className={styles.ownerAvatar}>
                    {task.createdByName.charAt(0)}
                  </span>
                  {task.createdByName}
                </div>
              </td>

              <td className={styles.tdPriority}>
                <Badge
                  label={t(`tasks.priority.${task.priority}`)}
                  variant={PRIORITY_VARIANT[task.priority]}
                  dot
                />
              </td>

              <td className={styles.tdStatus}>
                <Badge
                  label={t(`tasks.status.${task.status}`)}
                  variant={STATUS_VARIANT[task.status]}
                />
              </td>

              <td className={styles.tdDate}>
                {formatDate(task.createdAt, i18n.language)}
              </td>

              <td
                className={styles.tdActions}
                onClick={(e) => e.stopPropagation()}
              >
                <div className={styles.actions}>
                  <Button
                    variant="ghost"
                    size="sm"
                    leftIcon="list"
                    onClick={() => onDetail(task)}
                  >
                    {t('tasks.table.detail')}
                  </Button>

                  {onApprove && (
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon="check"
                      onClick={() => onApprove(task)}
                      disabled={!canReview}
                      title={!canReview ? t('tasks.table.noPermission') : t('tasks.table.approve')}
                      aria-label={t('tasks.table.approveAria', { title: task.title })}
                      className={styles.approveBtn}
                    >
                      {t('tasks.table.approve')}
                    </Button>
                  )}

                  {onReject && (
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon="x"
                      onClick={() => onReject(task)}
                      disabled={!canReview}
                      title={!canReview ? t('tasks.table.noPermission') : t('tasks.table.reject')}
                      aria-label={t('tasks.table.rejectAria', { title: task.title })}
                      className={styles.rejectBtn}
                    >
                      {t('tasks.table.reject')}
                    </Button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
