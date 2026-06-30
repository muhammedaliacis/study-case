import { useTranslation } from 'react-i18next';
import styles from './Dashboard.module.scss';
import { useGetDashboardStatsQuery, useGetRecentActivityQuery } from '@store/services/dashboard/api';
import { PriorityChart, StatCard } from '@features/dashboard';
import { Skeleton } from '@components/ui';
import { RecentActivity } from '@features/dashboard/RecentActivity';

export default function DashboardPage() {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGetDashboardStatsQuery();
  const { data: activityData, isLoading: isActivityLoading } = useGetRecentActivityQuery();

  return (
    <div className={styles.page}>
      <div>
        <h1 className={styles.title}>{t('dashboard.title')}</h1>
      </div>

      {isError && (
        <div className={styles.error} role="alert">
          {t('dashboard.loadError')}
        </div>
      )}

      <div className={styles.stats}>
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <Skeleton height={103} key={index} />
          ))
        ) : data ? (
          <>
            <StatCard label={t('dashboard.pendingStat')}  value={data.pendingTotal}  variant="warning" icon="⏳" />
            <StatCard label={t('dashboard.approvedStat')} value={data.approvedTotal} variant="success" icon="✅" />
            <StatCard label={t('dashboard.rejectedStat')} value={data.rejectedTotal} variant="danger"  icon="❌" />
          </>
        ) : null}
      </div>

      <div className={styles.charts}>
        {isLoading ? (
          <Skeleton height={300} />
        ) : data ? (
          <PriorityChart distribution={data.priorityDistribution} />
        ) : null}
        {isActivityLoading ? (
          <Skeleton height={403} />
        ) : activityData ? (
          <RecentActivity items={activityData.data} />
        ) : null}
      </div>
    </div>
  );
}
