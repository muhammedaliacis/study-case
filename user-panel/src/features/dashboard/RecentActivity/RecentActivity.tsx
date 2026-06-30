import { useTranslation } from 'react-i18next';
import type { ActivityItem } from "@app-types/dashboard";
import styles from "./RecentActivity.module.scss";

const STATUS_CLASS = {
  approved: styles.approved,
  rejected: styles.rejected,
} as const;

interface RecentActivityProps {
  items: ActivityItem[];
}

export function RecentActivity({ items }: RecentActivityProps) {
  const { t, i18n } = useTranslation();

  function formatDate(iso: string): string {
    return new Date(iso).toLocaleDateString(i18n.language === 'tr' ? 'tr-TR' : 'en-US', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.title}>{t('dashboard.recentActivity.title')}</h3>
        <p className={styles.subtitle}>{t('dashboard.recentActivity.subtitle')}</p>
      </div>

      {items.length === 0 ? (
        <p className={styles.empty}>{t('dashboard.recentActivity.empty')}</p>
      ) : (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.taskId} className={styles.item}>
              <span className={`${styles.badge} ${STATUS_CLASS[item.status]}`}>
                {t(`tasks.status.${item.status}`)}
              </span>
              <span className={styles.taskTitle}>{item.taskTitle}</span>
              <span className={styles.meta}>
                <span className={styles.reviewedByLabel}>
                  {t('dashboard.recentActivity.reviewedBy')}
                </span>
                {item.reviewedBy}
                <span className={styles.dot}>·</span>
                {formatDate(item.reviewedAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
