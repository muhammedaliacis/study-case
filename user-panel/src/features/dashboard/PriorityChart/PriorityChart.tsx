import { useTranslation } from 'react-i18next';
import type { DashboardStats } from "@app-types/dashboard";
import type { Priority } from "@app-types/tasks";
import styles from "./PriorityChart.module.scss";

const PRIORITY_COLORS: Record<Priority, string> = {
  urgent: "#ef4444",
  high:   "#f97316",
  normal: "#3b82f6",
  low:    "#94a3b8",
};

const PRIORITY_KEYS: Priority[] = ["urgent", "high", "normal", "low"];

interface PriorityChartProps {
  distribution: DashboardStats["priorityDistribution"];
}

export function PriorityChart({ distribution }: PriorityChartProps) {
  const { t } = useTranslation();
  const total = Object.values(distribution).reduce((sum, n) => sum + n, 0);

  return (
    <div className={styles.card}>
      <div className={styles.head}>
        <h3 className={styles.title}>{t('dashboard.priorityChart.title')}</h3>
        <span className={styles.totalPill}>{t('dashboard.priorityChart.total', { count: total })}</span>
      </div>

      {total === 0 ? (
        <p className={styles.empty}>{t('dashboard.priorityChart.empty')}</p>
      ) : (
        <ul className={styles.list}>
          {PRIORITY_KEYS.map((key) => {
            const color = PRIORITY_COLORS[key];
            const count = distribution[key];
            const pct = Math.round((count / total) * 100);

            return (
              <li key={key} className={styles.item}>
                <div className={styles.left}>
                  <div className={styles.labelRow}>
                    <span className={styles.dot} style={{ background: color }} />
                    <span className={styles.label}>{t(`tasks.priority.${key}`)}</span>
                  </div>
                  <div className={styles.track}>
                    <div className={styles.fill} style={{ width: `${pct}%`, background: color }} />
                  </div>
                </div>
                <div className={styles.right}>
                  <span className={styles.count}>{count}</span>
                  <span className={styles.pct}>{pct}%</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
