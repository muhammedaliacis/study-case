import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { TaskFilters } from '@app-types/tasks';

vi.mock('@store/services/task/api', () => ({
  useGetTasksQuery: vi.fn(),
}));

import { useGetTasksQuery } from '@store/services/task/api';
import { useTaskList } from './useTaskList';

const DEFAULT_FILTERS: TaskFilters = {
  status: 'all',
  priority: 'all',
  category: 'all',
  search: '',
  sortOrder: 'asc',
};

const MOCK_RESPONSE = {
  data: {
    data: [
      { id: '1', title: 'Talep A' },
      { id: '2', title: 'Talep B' },
    ],
    total: 2,
    page: 1,
    limit: 10,
    totalPages: 1,
  },
  isLoading: false,
  isFetching: false,
  refetch: vi.fn(),
};

describe('useTaskList', () => {
  beforeEach(() => {
    vi.mocked(useGetTasksQuery).mockReturnValue(
      MOCK_RESPONSE as unknown as ReturnType<typeof useGetTasksQuery>
    );
  });

  it('returns tasks and pagination info from the query', () => {
    const { result } = renderHook(() => useTaskList(DEFAULT_FILTERS, 10));

    expect(result.current.tasks).toHaveLength(2);
    expect(result.current.total).toBe(2);
    expect(result.current.totalPages).toBe(1);
  });

  it('initializes with the given default filters and page 1', () => {
    const { result } = renderHook(() => useTaskList(DEFAULT_FILTERS, 10));

    expect(result.current.filters).toEqual(DEFAULT_FILTERS);
    expect(result.current.page).toBe(1);
  });

  it('passes filters, page and limit to the query', () => {
    renderHook(() => useTaskList(DEFAULT_FILTERS, 10));

    expect(useGetTasksQuery).toHaveBeenCalledWith({
      ...DEFAULT_FILTERS,
      page: 1,
      limit: 10,
    });
  });

  it('handleFiltersChange updates filters and resets page to 1', () => {
    const { result } = renderHook(() => useTaskList(DEFAULT_FILTERS, 10));

    act(() => { result.current.setPage(3); });
    expect(result.current.page).toBe(3);

    const newFilters: TaskFilters = { ...DEFAULT_FILTERS, search: 'test' };
    act(() => { result.current.handleFiltersChange(newFilters); });

    expect(result.current.filters).toEqual(newFilters);
    expect(result.current.page).toBe(1);
  });

  it('handleFiltersReset restores default filters and resets page to 1', () => {
    const { result } = renderHook(() => useTaskList(DEFAULT_FILTERS, 10));

    act(() => {
      result.current.handleFiltersChange({ ...DEFAULT_FILTERS, search: 'test', priority: 'high' });
    });
    act(() => { result.current.setPage(4); });

    act(() => { result.current.handleFiltersReset(); });

    expect(result.current.filters).toEqual(DEFAULT_FILTERS);
    expect(result.current.page).toBe(1);
  });

  it('returns safe defaults when the query has no data yet', () => {
    vi.mocked(useGetTasksQuery).mockReturnValue({
      data: undefined,
      isLoading: false,
      isFetching: false,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useGetTasksQuery>);

    const { result } = renderHook(() => useTaskList(DEFAULT_FILTERS, 10));

    expect(result.current.tasks).toEqual([]);
    expect(result.current.total).toBe(0);
    expect(result.current.totalPages).toBe(1);
  });

  it('forwards isLoading and isFetching from the query', () => {
    vi.mocked(useGetTasksQuery).mockReturnValue({
      data: undefined,
      isLoading: true,
      isFetching: true,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useGetTasksQuery>);

    const { result } = renderHook(() => useTaskList(DEFAULT_FILTERS, 10));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.isFetching).toBe(true);
  });

  it('handleFiltersChange and handleFiltersReset are stable between re-renders', () => {
    const { result, rerender } = renderHook(() => useTaskList(DEFAULT_FILTERS, 10));

    const firstChange = result.current.handleFiltersChange;
    const firstReset = result.current.handleFiltersReset;

    rerender();

    expect(result.current.handleFiltersChange).toBe(firstChange);
    expect(result.current.handleFiltersReset).toBe(firstReset);
  });

  it('sends the updated page to the query when setPage is called', () => {
    const { result } = renderHook(() => useTaskList(DEFAULT_FILTERS, 10));

    act(() => { result.current.setPage(2); });

    expect(useGetTasksQuery).toHaveBeenLastCalledWith({
      ...DEFAULT_FILTERS,
      page: 2,
      limit: 10,
    });
  });
});