import { useState, useCallback } from 'react';
import { useGetTasksQuery } from '@store/services/task/api';
import type { TaskFilters } from '@app-types/tasks';

export function useTaskList(defaultFilters: TaskFilters, pageLimit: number) {
  const [filters, setFilters] = useState<TaskFilters>(defaultFilters);
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching, isError } = useGetTasksQuery({
    ...filters,
    page,
    limit: pageLimit,
  });

  const handleFiltersChange = useCallback((next: TaskFilters) => {
    setFilters(next);
    setPage(1);
  }, []);

  const handleFiltersReset = useCallback(() => {
    setFilters(defaultFilters);
    setPage(1);
  }, [defaultFilters]);

  return {
    filters,
    page,
    setPage,
    tasks: data?.data ?? [],
    totalPages: data?.totalPages ?? 1,
    total: data?.total ?? 0,
    isLoading,
    isFetching,
    isError,
    handleFiltersChange,
    handleFiltersReset,
  };
}
