/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";

import ErrorView from "@components/common/ErrorView";
import LoadingView from "@components/common/LoadingView";
import RootLayout from "@layouts/RootLayout";

import { ROUTES } from "./routes";
import { AuthGuard } from "./AuthGuard";

const NotFound = lazy(() => import("@pages/not-found"));
const LoginPage = lazy(() => import("@pages/login"));
const DashboardPage = lazy(() => import("@pages/dashboard"));
const PendingTasksPage = lazy(() => import("@pages/pending-tasks"));
const AllTasksPage = lazy(() => import("@pages/all-tasks"));
const UsersPage = lazy(() => import("@pages/users"));

const withSuspense = (Component: React.ComponentType) => (
  <Suspense fallback={<LoadingView />}>
    <Component />
  </Suspense>
);

export const router = createBrowserRouter([
  {
    path: ROUTES.LOGIN,
    element: withSuspense(LoginPage),
    errorElement: <ErrorView />,
  },
  {
    element: <AuthGuard />,
    errorElement: <ErrorView />,
    children: [
      {
        path: ROUTES.HOME,
        element: <RootLayout />,
        children: [
          {
            index: true,
            element: withSuspense(DashboardPage),
          },
          {
            path: ROUTES.PENDING_TASKS,
            element: withSuspense(PendingTasksPage),
          },
          {
            element: <AuthGuard requiredRole={["Admin", "Moderator"]} />,
            children: [
              {
                path: ROUTES.ALL_TASKS,
                element: withSuspense(AllTasksPage),
              },
            ],
          },
          {
            element: <AuthGuard requiredRole={["Admin"]} />,
            children: [
              {
                path: ROUTES.USERS,
                element: withSuspense(UsersPage),
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: ROUTES.NOT_FOUND,
    element: withSuspense(NotFound),
    errorElement: <ErrorView />,
  },
]);
