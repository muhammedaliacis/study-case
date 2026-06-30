import { useState, useCallback } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { useToast } from "@hooks/useToast";
import { useTaskList } from "@hooks/useTaskList";
import type { RootState } from "@store/index";
import {
  useApproveTaskMutation,
  useRejectTaskMutation,
} from "@store/services/task/api";
import type { Task, TaskFilters as TaskFiltersType } from "@app-types/tasks";
import { ApproveModal, RejectModal, TaskFilters, TaskTable } from "@features/tasks";
import { Pagination } from "@components/ui";
import { TaskDetailModal } from "@features/tasks/TaskDetailModal";
import styles from "./PendingTasks.module.scss";

const DEFAULT_FILTERS: TaskFiltersType = {
  status: 'pending',
  priority: 'all',
  category: 'all',
  search: '',
  sortOrder: 'desc',
};

const PAGE_LIMIT = 8;

export default function PendingTasksPage() {
  const { t } = useTranslation();
  const user = useSelector((state: RootState) => state.auth.user);
  const canReview = user?.role === 'Admin' || user?.role === 'Moderator';
  const { open: openToast } = useToast();

  const [detailTask, setDetailTask] = useState<Task | null>(null);
  const [approveTarget, setApproveTarget] = useState<Task | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Task | null>(null);

  const {
    filters,
    page,
    setPage,
    tasks,
    totalPages,
    total,
    isLoading,
    isFetching,
    isError,
    handleFiltersChange,
    handleFiltersReset,
  } = useTaskList(DEFAULT_FILTERS, PAGE_LIMIT);

  const [approveTask, { isLoading: isApproving }] = useApproveTaskMutation();
  const [rejectTask, { isLoading: isRejecting }] = useRejectTaskMutation();

  const handleApproveClick = useCallback((task: Task) => setApproveTarget(task), []);
  const handleRejectClick = useCallback((task: Task) => setRejectTarget(task), []);

  async function handleApprove() {
    if (!approveTarget) return;
    try {
      await approveTask({ taskId: approveTarget.id }).unwrap();
      openToast({ message: t('tasks.approve.successToast'), icon: '✅' });
    } catch {
      openToast({ message: t('common.error'), icon: '❌' });
    } finally {
      setApproveTarget(null);
    }
  }

  async function handleReject(reason: string) {
    if (!rejectTarget) return;
    try {
      await rejectTask({ taskId: rejectTarget.id, rejectionReason: reason }).unwrap();
      openToast({ message: t('tasks.reject.successToast'), icon: '✅' });
      setRejectTarget(null);
    } catch {
      openToast({ message: t('common.error'), icon: '❌' });
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{t('tasks.pendingTasksPage.title')}</h1>
          <p className={styles.subtitle}>{t('tasks.pendingTasksPage.subtitle')}</p>
        </div>
        {total > 0 && (
          <span className={styles.totalBadge}>
            {t('tasks.pendingTasksPage.totalBadge', { count: total })}
          </span>
        )}
      </div>

      {isError && (
        <div className={styles.error} role="alert">
          {t('tasks.loadError')}
        </div>
      )}

      <div className={styles.toolbar}>
        <TaskFilters
          filters={filters}
          onChange={handleFiltersChange}
          onReset={handleFiltersReset}
        />
      </div>

      <TaskTable
        tasks={tasks}
        isLoading={isLoading || isFetching}
        canReview={canReview}
        onApprove={handleApproveClick}
        onReject={handleRejectClick}
        onDetail={setDetailTask}
      />

      <Pagination
        page={page}
        totalPages={totalPages}
        total={total}
        limit={PAGE_LIMIT}
        onChange={setPage}
      />

      <RejectModal
        isOpen={!!rejectTarget}
        taskTitle={rejectTarget?.title ?? ''}
        isLoading={isRejecting}
        onConfirm={handleReject}
        onClose={() => setRejectTarget(null)}
      />

      <ApproveModal
        isOpen={!!approveTarget}
        taskTitle={approveTarget?.title ?? ''}
        isLoading={isApproving}
        onConfirm={handleApprove}
        onClose={() => setApproveTarget(null)}
      />

      <TaskDetailModal
        task={detailTask}
        isOpen={!!detailTask}
        onClose={() => setDetailTask(null)}
      />
    </div>
  );
}
