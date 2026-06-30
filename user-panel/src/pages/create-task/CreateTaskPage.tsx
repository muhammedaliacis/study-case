import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller, type Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useTranslation } from 'react-i18next';
import { useCreateTaskMutation } from '@store/services/task/api';
import { useToast } from '@hooks/useToast';
import type { CreateTaskParams, Priority, Category } from '@app-types/tasks';
import { PRIORITIES, CATEGORIES } from '@app-types/tasks';
import Button from '@components/ui/Button/Button';
import Input from '@components/ui/Input/Input';
import { ROUTES } from '@app/router/routes';
import styles from './CreateTask.module.scss';

export default function CreateTaskPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { open: openToast } = useToast();

  const [createTask, { isLoading, error: serverError }] = useCreateTaskMutation();

  const schema = useMemo(
    () =>
      yup.object({
        title: yup
          .string()
          .required(t('tasks.create.validation.titleRequired'))
          .min(5, t('tasks.create.validation.titleMin'))
          .max(100, t('tasks.create.validation.titleMax')),
        description: yup
          .string()
          .required(t('tasks.create.validation.descRequired'))
          .min(20, t('tasks.create.validation.descMin')),
        priority: yup
          .string()
          .oneOf(PRIORITIES)
          .required() as yup.StringSchema<Priority>,
        category: yup
          .string()
          .oneOf(CATEGORIES)
          .required() as yup.StringSchema<Category>,
      }),
    [t]
  );

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CreateTaskParams>({
    defaultValues: { priority: 'normal', category: 'other' },
    resolver: yupResolver(schema) as unknown as Resolver<CreateTaskParams>,
  });

  async function onSubmit(values: CreateTaskParams) {
    try {
      await createTask(values).unwrap();
      openToast({ message: t('tasks.create.successToast'), icon: '✅' });
      navigate(ROUTES.MY_TASKS);
    } catch {
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{t('tasks.create.pageTitle')}</h1>
          <p className={styles.subtitle}>{t('tasks.create.pageSubtitle')}</p>
        </div>
      </div>

      <div className={styles.card}>
        {serverError && (
          <div className={styles.serverError} role="alert">
            <span className={styles.errorIcon}>!</span>
            {t('common.error')}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="title" className={styles.label}>
              {t('tasks.create.titleLabel')}
              <span className={styles.required}>*</span>
            </label>
            <Input
              id="title"
              placeholder={t('tasks.create.titlePlaceholder')}
              autoFocus
              error={errors.title?.message}
              {...register('title')}
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="description" className={styles.label}>
              {t('tasks.create.descLabel')}
              <span className={styles.required}>*</span>
            </label>
            <textarea
              id="description"
              className={`${styles.textarea} ${errors.description ? styles.textareaError : ''}`}
              placeholder={t('tasks.create.descPlaceholder')}
              rows={6}
              {...register('description')}
            />
            {errors.description && (
              <span role="alert" className={styles.fieldError}>
                {errors.description.message}
              </span>
            )}
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="priority" className={styles.label}>
                {t('tasks.create.priorityLabel')}
                <span className={styles.required}>*</span>
              </label>
              <Controller
                name="priority"
                control={control}
                render={({ field }) => (
                  <select id="priority" className={styles.select} {...field}>
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {t(`tasks.priority.${p}` as `tasks.priority.${Priority}`)}
                      </option>
                    ))}
                  </select>
                )}
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="category" className={styles.label}>
                {t('tasks.create.categoryLabel')}
                <span className={styles.required}>*</span>
              </label>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <select id="category" className={styles.select} {...field}>
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {t(`tasks.categories.${c}` as `tasks.categories.${Category}`)}
                      </option>
                    ))}
                  </select>
                )}
              />
            </div>
          </div>

          <div className={styles.actions}>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(ROUTES.MY_TASKS)}
              disabled={isLoading}
            >
              {t('tasks.create.cancel')}
            </Button>
            <Button type="submit" variant="primary" isLoading={isLoading}>
              {t('tasks.create.confirm')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
