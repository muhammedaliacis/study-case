import { useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { logout } from '@store/slices/authSlice';
import type { AppDispatch, RootState } from '@store/index';
import Icon from '@components/ui/Icon/Icon';
import { LanguageSwitcher } from '@components/ui';
import { ROUTES } from '@app/router/routes';
import styles from './Sidebar.module.scss';

const NAV_CONFIG = [
  { key: 'nav.dashboard' as const,    to: ROUTES.HOME,          icon: 'dashboard' },
  { key: 'nav.pendingTasks' as const, to: ROUTES.PENDING_TASKS, icon: 'clock' },
  { key: 'nav.allTasks' as const,     to: ROUTES.ALL_TASKS,     icon: 'list',  roles: ['Admin', 'Moderator'] as const },
  { key: 'nav.users' as const,        to: ROUTES.USERS,         icon: 'users', roles: ['Admin'] as const },
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const { t } = useTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  function handleLogout() {
    dispatch(logout());
    navigate(ROUTES.LOGIN, { replace: true });
  }

  const visibleItems = NAV_CONFIG.filter(
    (item) => !item.roles || (user?.role && (item.roles as readonly string[]).includes(user.role))
  );

  return (
    <>
      {open && (
        <div
          className={styles.overlay}
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside className={`${styles.sidebar} ${open ? styles.open : ''}`}>
        <div className={styles.logo}>
          <span className={styles.logoText}>Admin Panel</span>
          <button className={styles.closeBtn} onClick={onClose} aria-label={t('nav.menuClose')}>
            <Icon name="close" size={18} />
          </button>
        </div>

        {user && (
          <div className={styles.userInfo}>
            <div className={styles.avatar}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className={styles.userMeta}>
              <span className={styles.userName}>{user.name}</span>
              <span className={`${styles.roleBadge} ${styles[`role${user.role}`]}`}>
                {user.role}
              </span>
            </div>
          </div>
        )}

        <nav className={styles.nav} aria-label={t('nav.mainMenu')}>
          <ul className={styles.navList}>
            {visibleItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `${styles.navItem} ${isActive ? styles.active : ''}`
                  }
                >
                  <Icon name={item.icon} size={18} />
                  <span>{t(item.key)}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.langRow}>
          <LanguageSwitcher />
        </div>

        <button className={styles.logoutBtn} onClick={handleLogout}>
          <Icon name="log-out" size={18} />
          <span>{t('nav.logout')}</span>
        </button>
      </aside>
    </>
  );
}
