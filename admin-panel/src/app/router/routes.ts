export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  PENDING_TASKS: '/pending-tasks',
  ALL_TASKS: '/all-tasks',
  USERS: '/users',
  NOT_FOUND: '*',
} as const;

export type RouteKeys = keyof typeof ROUTES;
export type RouteValues = typeof ROUTES[RouteKeys];
