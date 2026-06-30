import styles from './Badge.module.scss';

export type BadgeVariant = 'danger' | 'warning' | 'info' | 'success' | 'neutral';

export interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  dot?: boolean;
  className?: string;
}

export function Badge({ label, variant = 'neutral', dot = false, className }: BadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[variant]} ${className ?? ''}`}>
      {dot && <span className={styles.dot} />}
      {label}
    </span>
  );
}
