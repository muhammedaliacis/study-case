import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm, type Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslation } from 'react-i18next';
import * as yup from 'yup';

import { login, clearError } from '@store/slices/authSlice';
import type { AppDispatch, RootState } from '@store/index';
import Button from '@components/ui/Button/Button';
import Input from '@components/ui/Input/Input';
import styles from './Login.module.scss';

interface FormValues {
  email: string;
  password: string;
}

export default function LoginPage() {
  const { t } = useTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const schema = useMemo(
    () =>
      yup.object({
        email: yup
          .string()
          .required(t('auth.validation.emailRequired'))
          .email(t('auth.validation.emailInvalid')),
        password: yup
          .string()
          .required(t('auth.validation.passwordRequired'))
          .min(4, t('auth.validation.passwordMin')),
      }),
    [t]
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(schema) as unknown as Resolver<FormValues>,
  });

  useEffect(() => {
    if (isAuthenticated) navigate('/', { replace: true });
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    return () => { dispatch(clearError()); };
  }, [dispatch]);

  function onSubmit(values: FormValues) {
    dispatch(login(values));
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.logo}>
            <span className={styles.logoMark}>T</span>
            <span className={styles.logoText}>{t('auth.appName')}</span>
          </div>
          <h1 className={styles.title}>{t('auth.title')}</h1>
          <p className={styles.subtitle}>{t('auth.subtitle')}</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className={styles.form}>
          {error && (
            <div className={styles.serverError} role="alert">
              <span className={styles.errorIcon}>!</span>
              {error}
            </div>
          )}

          <div className={styles.field}>
            <label htmlFor="email" className={styles.label}>{t('auth.emailLabel')}</label>
            <Input
              id="email"
              type="email"
              placeholder={t('auth.emailPlaceholder')}
              autoComplete="email"
              autoFocus
              error={errors.email?.message}
              {...register('email')}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="password" className={styles.label}>{t('auth.passwordLabel')}</label>
            <Input
              id="password"
              type="password"
              placeholder={t('auth.passwordPlaceholder')}
              autoComplete="current-password"
              error={errors.password?.message}
              {...register('password')}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={loading}
            disabled={loading}
            className={styles.submitBtn}
          >
            {t('auth.submitBtn')}
          </Button>
        </form>

        <div className={styles.hints}>
          <p className={styles.hintsTitle}>{t('auth.testAccounts')}</p>
          <div className={styles.hintsList}>
            <HintRow department="Operasyon"  email="user1@test.com" password="123456" />
            <HintRow department="Satın Alma" email="user2@test.com" password="123456" />
            <HintRow department="İK"         email="user3@test.com" password="123456" />
          </div>
        </div>
      </div>
    </div>
  );
}

function HintRow({ department, email, password }: { department: string; email: string; password: string }) {
  return (
    <div className={styles.hintRow}>
      <span className={styles.deptBadge}>{department}</span>
      <code className={styles.hintCode}>{email}</code>
      <code className={styles.hintCode}>{password}</code>
    </div>
  );
}
