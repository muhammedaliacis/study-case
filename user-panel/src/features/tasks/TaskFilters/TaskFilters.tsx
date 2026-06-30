import { useRef, useState, useEffect } from "react";
import { useTranslation } from 'react-i18next';
import {
  PRIORITIES,
  STATUSES,
  CATEGORIES,
  type TaskFilters,
  type Priority,
  type TaskStatus,
  type Category,
  type SortOrder,
} from "@app-types/tasks";
import { useDebounce } from "@hooks/useDebounce";
import styles from "./TaskFilters.module.scss";
import { Icon } from "@components/ui";

interface TaskFiltersProps {
  filters: TaskFilters;
  onChange: (filters: TaskFilters) => void;
  onReset: () => void;
  showStatusFilter?: boolean;
}

export function TaskFilters({ filters, onChange, onReset, showStatusFilter = false }: TaskFiltersProps) {
  const { t } = useTranslation();
  const searchRef = useRef<HTMLInputElement>(null);

  const [searchInput, setSearchInput] = useState(filters.search);
  const debouncedSearch = useDebounce(searchInput, 400);

  const hasActiveFilters =
    filters.priority !== "all" ||
    filters.category !== "all" ||
    (showStatusFilter && filters.status !== "all") ||
    searchInput !== "";

  const handleReset = () => {
    setSearchInput('');
    onReset();
    searchRef.current?.focus();
  };

  const handleSort = () => {
    const next: SortOrder = filters.sortOrder === 'desc' ? 'asc' : 'desc';
    onChange({ ...filters, sortOrder: next });
  };

  useEffect(() => {
    if (debouncedSearch !== filters.search) {
      onChange({ ...filters, search: debouncedSearch });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  useEffect(() => {
    if (filters.search === '') setSearchInput('');
  }, [filters.search]);

  return (
    <div className={styles.wrapper}>
      <div className={styles.searchWrap}>
        <span className={styles.searchIcon}>
          <Icon name="search" size={16} />
        </span>
        <input
          ref={searchRef}
          type="search"
          className={styles.search}
          placeholder={t('tasks.filters.searchPlaceholder')}
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
      </div>

      <div className={styles.selects}>
        {showStatusFilter && (
          <select
            className={styles.select}
            value={filters.status}
            onChange={(e) => onChange({ ...filters, status: e.target.value as TaskStatus | "all" })}
            aria-label={t('tasks.filters.statusAria')}
          >
            <option value="all">{t('tasks.filters.allStatuses')}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>{t(`tasks.status.${s}`)}</option>
            ))}
          </select>
        )}

        <select
          className={styles.select}
          value={filters.priority}
          onChange={(e) => onChange({ ...filters, priority: e.target.value as Priority | "all" })}
          aria-label={t('tasks.filters.priorityAria')}
        >
          <option value="all">{t('tasks.filters.allPriorities')}</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>{t(`tasks.priority.${p}`)}</option>
          ))}
        </select>

        <select
          className={styles.select}
          value={filters.category}
          onChange={(e) => onChange({ ...filters, category: e.target.value as Category | "all" })}
          aria-label={t('tasks.filters.categoryAria')}
        >
          <option value="all">{t('tasks.filters.allCategories')}</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{t(`tasks.categories.${c}`)}</option>
          ))}
        </select>

        <button
          className={styles.sortBtn}
          onClick={handleSort}
          aria-label={filters.sortOrder === 'desc' ? t('tasks.filters.sortNewestAria') : t('tasks.filters.sortOldestAria')}
        >
          <Icon name={filters.sortOrder === 'desc' ? 'chevron-down' : 'chevron-up'} size={14} />
          {filters.sortOrder === 'desc' ? t('tasks.filters.sortNewest') : t('tasks.filters.sortOldest')}
        </button>

        {hasActiveFilters && (
          <button className={styles.resetBtn} onClick={handleReset}>
            {t('tasks.filters.reset')}
          </button>
        )}
      </div>
    </div>
  );
}
