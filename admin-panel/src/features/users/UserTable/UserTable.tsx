import { useTranslation } from 'react-i18next';
import type { AdminUser } from '@app-types/users';
import { useSelector } from 'react-redux';
import type { RootState } from '@store/index';
import { Button } from '@components/ui';
import styles from './UserTable.module.scss';

const ROLE_CLASS = {
  Admin:     styles.roleAdmin,
  Moderator: styles.roleModerator,
  Viewer:    styles.roleViewer,
} as const;

interface UserTableProps {
  users: AdminUser[];
  isLoading: boolean;
  onEdit: (user: AdminUser) => void;
  onDelete: (user: AdminUser) => void;
}

export function UserTable({ users, isLoading, onEdit, onDelete }: UserTableProps) {
  const { t } = useTranslation();
  const currentUserId = useSelector((state: RootState) => state.auth.user?.id);

  if (isLoading) {
    return (
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead><TableHead /></thead>
          <tbody>
            {Array.from({ length: 3 }).map((_, i) => (
              <tr key={i} className={styles.skeletonRow}>
                {Array.from({ length: 4 }).map((_, j) => (
                  <td key={j}><span className={styles.skeleton} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyTitle}>{t('users.table.emptyTitle')}</p>
      </div>
    );
  }

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead><TableHead /></thead>
        <tbody>
          {users.map((user) => {
            const isSelf = user.id === currentUserId;

            return (
              <tr key={user.id} className={styles.row}>
                  <td className={styles.tdUser}>
                    <div className={styles.userCell}>
                      <span className={styles.avatar}>
                        {user.name.charAt(0).toUpperCase()}
                      </span>
                      <div className={styles.userInfo}>
                        <span className={styles.userName}>
                          {user.name}
                          {isSelf && <span className={styles.selfBadge}>{t('users.table.self')}</span>}
                        </span>
                        <span className={styles.userEmail}>{user.email}</span>
                      </div>
                    </div>
                  </td>

                  <td className={styles.tdRole}>
                    <span className={`${styles.roleBadge} ${ROLE_CLASS[user.role]}`}>
                      {t(`users.roles.${user.role}`)}
                    </span>
                  </td>

                  <td className={styles.tdId}>
                    <span className={styles.idText}>{user.id}</span>
                  </td>

                  <td className={styles.tdActions} onClick={(e) => e.stopPropagation()}>
                    <div className={styles.actions}>
                      <Button variant="outline" size="sm" onClick={() => onEdit(user)}>
                        {t('users.table.edit')}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onDelete(user)}
                        disabled={isSelf}
                        title={isSelf ? t('users.table.cantDeleteSelf') : t('users.table.delete')}
                        className={styles.deleteBtn}
                      >
                        {t('users.table.delete')}
                      </Button>
                    </div>
                  </td>
                </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function TableHead() {
  const { t } = useTranslation();
  return (
    <tr>
      <th className={styles.th}>{t('users.table.colUser')}</th>
      <th className={styles.th}>{t('users.table.colRole')}</th>
      <th className={styles.th}>{t('users.table.colId')}</th>
      <th className={`${styles.th} ${styles.thActions}`}>{t('users.table.colActions')}</th>
    </tr>
  );
}
