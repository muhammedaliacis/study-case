import type { AdminUser } from '@app-types/users';
import { baseApi } from '@store/services/baseApi';

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  role: AdminUser['role'];
}

export interface UpdateUserPayload {
  id: string;
  body: Partial<CreateUserPayload>;
}

export const adminUsersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminUsers: builder.query<AdminUser[], void>({
      query: () => '/admin/users',
      providesTags: ['AdminUsers'],
    }),
    createAdminUser: builder.mutation<AdminUser, CreateUserPayload>({
      query: (body) => ({ url: '/admin/users', method: 'POST', body }),
      invalidatesTags: ['AdminUsers'],
    }),
    updateAdminUser: builder.mutation<AdminUser, UpdateUserPayload>({
      query: ({ id, body }) => ({ url: `/admin/users/${id}`, method: 'PUT', body }),
      invalidatesTags: ['AdminUsers'],
    }),
    deleteAdminUser: builder.mutation<void, string>({
      query: (id) => ({ url: `/admin/users/${id}`, method: 'DELETE' }),
      invalidatesTags: ['AdminUsers'],
    }),
  }),
});

export const {
  useGetAdminUsersQuery,
  useCreateAdminUserMutation,
  useUpdateAdminUserMutation,
  useDeleteAdminUserMutation,
} = adminUsersApi;