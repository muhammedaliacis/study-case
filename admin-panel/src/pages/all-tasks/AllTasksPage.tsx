import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Task, TaskFilters as TaskFiltersType } from '@app-types/tasks';
import { Pagination } from '@components/ui';
import { TaskDetailModal } from '@features/tasks/TaskDetailModal';
import { TaskFilters, TaskTable } from '@features/tasks';
import { useTaskList } from '@hooks/useTaskList';
import styles from './AllTasks.module.scss';

const DEFAULT_FILTERS: TaskFiltersType = {
  status: 'all',
  priority: 'all',
  category: 'all',
  search: '',
  sortOrder: 'desc',
};

const PAGE_LIMIT = 10;

export default function AllTasksPage() {
  const { t } = useTranslation();
  const [detailTask, setDetailTask] = useState<Task | null>(null);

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

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{t('tasks.allTasksPage.title')}</h1>
          <p className={styles.subtitle}>{t('tasks.allTasksPage.subtitle')}</p>
        </div>
        {total > 0 && (
          <span className={styles.totalBadge}>
            {t('tasks.allTasksPage.totalBadge', { count: total })}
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
          showStatusFilter
        />
      </div>

      <TaskTable
        tasks={tasks}
        isLoading={isLoading || isFetching}
        onDetail={setDetailTask}
      />

      <Pagination
        page={page}
        totalPages={totalPages}
        total={total}
        limit={PAGE_LIMIT}
        onChange={setPage}
      />

      <TaskDetailModal
        task={detailTask}
        isOpen={!!detailTask}
        onClose={() => setDetailTask(null)}
      />
    </div>
  );
}
