/* eslint-disable react-refresh/only-export-components */
import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";

import ErrorView from "@components/common/ErrorView";
import LoadingView from "@components/common/LoadingView";
import RootLayout from "@layouts/RootLayout";

import { ROUTES } from "./routes";
import { AuthGuard } from "./AuthGuard";

const NotFound       = lazy(() => import("@pages/not-found"));
const LoginPage      = lazy(() => import("@pages/login"));
const DashboardPage  = lazy(() => import("@pages/dashboard"));
const MyTasksPage    = lazy(() => import("@pages/my-tasks"));
const CreateTaskPage = lazy(() => import("@pages/create-task"));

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
        errorElement: <ErrorView />,
        children: [
          { index: true,               element: withSuspense(DashboardPage) },
          { path: ROUTES.MY_TASKS,     element: withSuspense(MyTasksPage) },
          { path: ROUTES.CREATE_TASK,  element: withSuspense(CreateTaskPage) },
        ],
      },
    ],
  },
  { path: "*", element: withSuspense(NotFound), errorElement: <ErrorView /> },
]);
