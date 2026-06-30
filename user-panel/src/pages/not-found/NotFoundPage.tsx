import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { ROUTES } from '@app/router/routes';
import { Button } from '@components/ui';
import styles from './NotFound.module.scss';

const NotFound = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className={styles.pageContainer}>
      <div className={styles.contentWrapper}>
        <div className={styles.textSection}>
          <span className={styles.label}>{t('notFound.label')}</span>
          <h1 className={styles.errorCode}>{t('notFound.heading')}</h1>
          <h2 className={styles.title}>{t('notFound.title')}</h2>
          <p className={styles.description}>{t('notFound.description')}</p>

          <div className={styles.actions}>
            <Button
              variant="outline"
              onClick={() => navigate(-1)}
              className={styles.backButton}
            >
              {t('notFound.goBack')}
            </Button>
            <Button
              as="link"
              to={ROUTES.HOME}
              variant="primary"
              className={styles.homeButton}
            >
              {t('notFound.goHome')}
            </Button>
          </div>
        </div>

        <div className={styles.visualSection}>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
