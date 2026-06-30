import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTaskList } from '@hooks/useTaskList';
import type { Task, TaskFilters as TaskFiltersType } from '@app-types/tasks';
import { TaskFilters, TaskTable } from '@features/tasks';
import { Pagination } from '@components/ui';
import Button from '@components/ui/Button/Button';
import { TaskDetailModal } from '@features/tasks/TaskDetailModal';
import { ROUTES } from '@app/router/routes';
import styles from './MyTasks.module.scss';

const DEFAULT_FILTERS: TaskFiltersType = {
  status: 'all',
  priority: 'all',
  category: 'all',
  search: '',
  sortOrder: 'desc',
};

const PAGE_LIMIT = 10;

export default function MyTasksPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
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
          <h1 className={styles.title}>{t('tasks.myTasksPage.title')}</h1>
          <p className={styles.subtitle}>{t('tasks.myTasksPage.subtitle')}</p>
        </div>
        <div className={styles.headerActions}>
          {total > 0 && (
            <span className={styles.totalBadge}>
              {t('tasks.myTasksPage.totalBadge', { count: total })}
            </span>
          )}
          <Button variant="primary" size="sm" onClick={() => navigate(ROUTES.CREATE_TASK)}>
            {t('tasks.create.newBtn')}
          </Button>
        </div>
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
