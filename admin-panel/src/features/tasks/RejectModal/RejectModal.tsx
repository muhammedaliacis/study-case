import { useEffect, useMemo } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useTranslation } from "react-i18next";
import * as yup from "yup";
import styles from "./RejectModal.module.scss";
import { Button, Modal } from "@components/ui";

interface RejectModalProps {
  taskTitle: string;
  isOpen: boolean;
  isLoading: boolean;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

interface FormValues {
  reason: string;
}

export function RejectModal({
  taskTitle,
  isOpen,
  isLoading,
  onConfirm,
  onClose,
}: RejectModalProps) {
  const { t } = useTranslation();

  const schema = useMemo(
    () =>
      yup.object({
        reason: yup
          .string()
          .required(t('tasks.reject.validation.required'))
          .min(10, t('tasks.reject.validation.min'))
          .max(500, t('tasks.reject.validation.max'))
          .defined(),
      }),
    [t]
  );

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(schema) as unknown as Resolver<FormValues>,
  });

  const reasonValue = watch("reason", "");

  useEffect(() => {
    if (!isOpen) reset();
  }, [isOpen, reset]);

  function onSubmit(values: FormValues) {
    onConfirm(values.reason);
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('tasks.reject.title')}
      subtitle={taskTitle}
      iconVariant="danger"
      size="md"
      closeOnOverlay={!isLoading}
      footer={
        <div className={styles.footer}>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            {t('tasks.reject.cancel')}
          </Button>
          <Button variant="primary" type="submit" form="reject-form" isLoading={isLoading}>
            {t('tasks.reject.confirm')}
          </Button>
        </div>
      }
    >
      <form id="reject-form" onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        <div className={styles.field}>
          <label htmlFor="reason" className={styles.label}>
            {t('tasks.reject.reasonLabel')} <span className={styles.required}>*</span>
          </label>
          <textarea
            id="reason"
            autoFocus
            className={`${styles.textarea} ${errors.reason ? styles.hasError : ""}`}
            placeholder={t('tasks.reject.reasonPlaceholder')}
            rows={4}
            {...register("reason")}
          />
          <div className={styles.fieldFooter}>
            {errors.reason ? (
              <span className={styles.error} role="alert">
                {errors.reason.message}
              </span>
            ) : (
              <span />
            )}
            <span className={styles.charCount}>
              {t('tasks.reject.charCount', { current: (reasonValue ?? "").length, max: 500 })}
            </span>
          </div>
        </div>
      </form>
    </Modal>
  );
}
