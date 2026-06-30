import { baseApi } from "@store/services/baseApi";
import type {
  RejectTaskParams,
  Task,
  PaginatedResponse,
  GetTasksParams,
  ApproveTaskParams,
} from "@app-types/tasks";

export const tasksApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTasks: builder.query<PaginatedResponse<Task>, GetTasksParams>({
      query: (params) => {
        const searchParams = new URLSearchParams();
        if (params.status && params.status !== "all")
          searchParams.set("status", params.status);
        if (params.priority && params.priority !== "all")
          searchParams.set("priority", params.priority);
        if (params.category && params.category !== "all")
          searchParams.set("category", params.category);
        if (params.search) searchParams.set("search", params.search);
        if (params.page) searchParams.set("page", String(params.page));
        if (params.limit) searchParams.set("limit", String(params.limit));
        if (params.sortOrder) searchParams.set("sortOrder", String(params.sortOrder));
        return `/tasks?${searchParams.toString()}`;
      },
      providesTags: ["Tasks"],
    }),

    approveTask: builder.mutation<Task, ApproveTaskParams>({
      query: ({ taskId }) => ({
        url: `/tasks/${taskId}/approve`,
        method: "PATCH",
      }),
      invalidatesTags: ["Tasks", "DashboardStats"],
    }),

    rejectTask: builder.mutation<Task, RejectTaskParams>({
      query: ({ taskId, rejectionReason }) => ({
        url: `/tasks/${taskId}/reject`,
        method: "PATCH",
        body: { rejectionReason },
      }),
      invalidatesTags: ["Tasks", "DashboardStats"],
    }),
  }),
});

export const {
  useGetTasksQuery,
  useApproveTaskMutation,
  useRejectTaskMutation,
} = tasksApi;
