import { baseApi } from "@store/services/baseApi";
import type {
  Task,
  PaginatedResponse,
  GetTasksParams,
  CreateTaskParams,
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

    createTask: builder.mutation<Task, CreateTaskParams>({
      query: (body) => ({
        url: `/tasks`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Tasks", "DashboardStats"],
    }),
  }),
});

export const {
  useGetTasksQuery,
  useCreateTaskMutation,
} = tasksApi;
