export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  MY_TASKS: '/my-tasks',
  CREATE_TASK: '/create-task',
} as const;

export type RouteKeys = keyof typeof ROUTES;
export type RouteValues = typeof ROUTES[RouteKeys];
