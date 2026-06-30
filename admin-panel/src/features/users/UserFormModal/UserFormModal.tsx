import { useEffect, useMemo } from 'react';
import { useForm, Controller, type Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslation } from 'react-i18next';
import * as yup from 'yup';
import { Modal } from '@components/ui';
import Button from '@components/ui/Button/Button';
import Input from '@components/ui/Input/Input';
import type { AdminUser } from '@app-types/users';
import type { CreateUserPayload } from '@store/services/users/api';
import styles from './UserFormModal.module.scss';

type Role = AdminUser['role'];

const ROLES: Role[] = ['Admin', 'Moderator', 'Viewer'];

interface FormValues {
  name: string;
  email: string;
  password: string;
  role: Role;
}

interface UserFormModalProps {
  isOpen: boolean;
  editingUser: AdminUser | null;
  isLoading: boolean;
  onConfirm: (payload: CreateUserPayload) => void;
  onClose: () => void;
}

const EMPTY_FORM: FormValues = { name: '', email: '', password: '', role: 'Viewer' };

export function UserFormModal({
  isOpen,
  editingUser,
  isLoading,
  onConfirm,
  onClose,
}: UserFormModalProps) {
  const { t } = useTranslation();
  const isEdit = !!editingUser;

  const schema = useMemo(
    () =>
      yup.object({
        name: yup.string().trim().required(t('users.form.validation.nameRequired')),
        email: yup
          .string()
          .trim()
          .required(t('users.form.validation.emailRequired'))
          .email(t('users.form.validation.emailInvalid')),
        password: isEdit
          ? yup.string()
          : yup
              .string()
              .required(t('users.form.validation.passwordRequired'))
              .min(6, t('users.form.validation.passwordMin')),
        role: yup.string().required(),
      }),
    [isEdit, t]
  );

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<FormValues>({ resolver: yupResolver(schema) as unknown as Resolver<FormValues>, defaultValues: EMPTY_FORM });

  useEffect(() => {
    if (isOpen) {
      reset(
        editingUser
          ? { name: editingUser.name, email: editingUser.email, password: '', role: editingUser.role }
          : EMPTY_FORM
      );
    }
  }, [isOpen, editingUser, reset]);

  function onSubmit(values: FormValues) {
    const payload: Partial<CreateUserPayload> = {
      name: values.name.trim(),
      email: values.email.trim(),
      role: values.role,
    };
    if (values.password) payload.password = values.password;
    onConfirm(payload as CreateUserPayload);
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? t('users.form.editTitle') : t('users.form.addTitle')}
      size="md"
      closeOnOverlay={!isLoading}
      footer={
        <div className={styles.footer}>
          <Button variant="outline" size="sm" onClick={onClose} disabled={isLoading}>
            {t('users.form.cancel')}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={handleSubmit(onSubmit)}
            isLoading={isLoading}
            leftIcon={isEdit ? 'edit' : 'plus'}
          >
            {isEdit ? t('users.form.submit') : t('users.form.create')}
          </Button>
        </div>
      }
    >
      <div className={styles.form}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="user-name">{t('users.form.nameLabel')}</label>
          <Input
            id="user-name"
            placeholder={t('users.form.namePlaceholder')}
            error={errors.name?.message}
            disabled={isLoading}
            {...register('name')}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="user-email">{t('users.form.emailLabel')}</label>
          <Input
            id="user-email"
            type="email"
            placeholder={t('users.form.emailPlaceholder')}
            error={errors.email?.message}
            disabled={isLoading}
            {...register('email')}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="user-password">
            {t('users.form.passwordLabel')}{' '}
            {isEdit && <span className={styles.optional}>{t('users.form.passwordOptional')}</span>}
          </label>
          <Input
            id="user-password"
            type="password"
            placeholder={isEdit ? t('users.form.passwordPlaceholderEdit') : t('users.form.passwordPlaceholderNew')}
            error={errors.password?.message}
            disabled={isLoading}
            {...register('password')}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>{t('users.form.roleLabel')}</label>
          <Controller
            name="role"
            control={control}
            render={({ field }) => (
              <div className={styles.roleGroup}>
                {ROLES.map((role) => (
                  <button
                    key={role}
                    type="button"
                    className={`${styles.roleBtn} ${field.value === role ? styles.roleActive : ''}`}
                    onClick={() => field.onChange(role)}
                    disabled={isLoading}
                  >
                    {t(`users.roles.${role}`)}
                  </button>
                ))}
              </div>
            )}
          />
        </div>
      </div>
    </Modal>
  );
}
