import { useState, useCallback } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import type { RootState } from '@store/index';
import Icon from '@components/ui/Icon/Icon';
import { ROUTES } from '@app/router/routes';
import styles from './RootLayout.module.scss';
import { Sidebar } from '@components/layout';

export default function RootLayout() {
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  if (!isAuthenticated) {
    navigate(ROUTES.LOGIN, { replace: true });
    return null;
  }

  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  return (
    <div className={styles.layout}>
      <Sidebar open={sidebarOpen} onClose={closeSidebar} />

      <div className={styles.main}>
        <header className={styles.topbar}>
          <button
            className={styles.menuBtn}
            onClick={() => setSidebarOpen(true)}
            aria-label={t('nav.menuOpen')}
          >
            <Icon name="menu" size={22} />
          </button>
          <span className={styles.topbarLogo}>{t('auth.appName')}</span>
        </header>

        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
