import styles from "./StatCard.module.scss";

interface StatCardProps {
  label: string;
  value: number;
  variant?: "default" | "warning" | "success" | "danger";
  icon: string;
}

export function StatCard({
  label,
  value,
  variant = "default",
  icon,
}: StatCardProps) {
  return (
    <div className={`${styles.card} ${styles[variant]}`}>
      <div className={styles.iconWrap}>
        <span className={styles.icon}>{icon}</span>
      </div>
      <div className={styles.body}>
        <span className={styles.value}>{value}</span>
        <span className={styles.label}>{label}</span>
      </div>
    </div>
  );
}
