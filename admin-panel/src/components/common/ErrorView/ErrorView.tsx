import {
  useRouteError,
  isRouteErrorResponse,
  useNavigate,
} from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import styles from './ErrorView.module.scss';
import { ROUTES } from '@app/router/routes';
import { Button } from '@components/ui';

export default function ErrorView() {
  const { t } = useTranslation();
  const error = useRouteError();
  const navigate = useNavigate();

  let title = t('errors.unexpectedTitle');
  let message = t('errors.unexpectedMsg');
  let showRetry = true;

  if (isRouteErrorResponse(error)) {
    switch (error.status) {
      case 404:
        title = t('errors.notFoundTitle');
        message = t('errors.notFoundMsg');
        showRetry = false;
        break;

      case 401:
        title = t('errors.unauthorizedTitle');
        message = t('errors.unauthorizedMsg');
        break;

      case 500:
        title = t('errors.serverErrorTitle');
        message = t('errors.serverErrorMsg');
        break;

      default:
        title = `${error.status} - ${t('errors.unexpectedTitle')}`;
        message = error.statusText || message;
    }
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.message}>{message}</p>

        <div className={styles.actions}>
          {showRetry && (
            <Button
              variant="secondary"
              onClick={() => navigate(0)}
              className={styles.button}
            >
              {t('errors.tryAgain')}
            </Button>
          )}

          <Button
            as="link"
            to={ROUTES.HOME}
            variant="primary"
            className={styles.button}
          >
            {t('errors.backHome')}
          </Button>
        </div>
      </div>

      {import.meta.env.DEV && error instanceof Error && (
        <pre className={styles.debug}>
          {error.stack}
        </pre>
      )}
    </div>
  );
}
