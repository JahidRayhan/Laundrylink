import { Navigate } from "react-router-dom";
import { useAppSelector } from "../hooks/redux";
import { Role } from "../types";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, token } = useAppSelector((s) => s.auth);

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Logged in, but wrong role for this route - send them to their own home.
    const home =
      user.role === "shop_owner"
        ? "/shop"
        : user.role === "admin"
        ? "/admin"
        : user.role === "super_admin"
        ? "/super-admin"
        : "/login";
    return <Navigate to={home} replace />;
  }

  return <>{children}</>;
}
