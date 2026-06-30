import type { ActivityItem, DashboardStats } from '@app-types/dashboard';
import { baseApi } from '@store/services/baseApi';

export const dashboardApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardStats: builder.query<DashboardStats, void>({
      query: () => '/dashboard/stats',
      providesTags: ['DashboardStats'],
    }),
    getRecentActivity: builder.query<{ data: ActivityItem[] }, void>({
      query: () => '/dashboard/recent-activity',
      providesTags: ['DashboardStats'],
    }),

  }),
});

export const { useGetDashboardStatsQuery, useGetRecentActivityQuery } = dashboardApi;
