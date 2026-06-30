import { useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";
import type { RootState } from "@store/index";
import type { AdminUser } from "@app-types/users";

interface AuthGuardProps {
  requiredRole?: AdminUser["role"][];
}

export function AuthGuard({ requiredRole }: AuthGuardProps) {
  const { user, isAuthenticated } = useSelector(
    (state: RootState) => state.auth
  );

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  if (requiredRole && user && !requiredRole.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
