import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";

export default function RoleRoute({ children, allow = [] }) {
  const { user, loading } = useSelector((s) => s.auth);
  const location = useLocation();

  if (loading) return <div style={{ padding: 24 }}>Loading...</div>;

  if (!user) {
    return <Navigate to="/" replace state={{ from: location }} />;
  }

  if (!allow.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
