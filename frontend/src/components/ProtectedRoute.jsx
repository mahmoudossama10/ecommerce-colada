import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, logout } = useAuth();

  if (!user) {
    // no user OR token expired → logout
    logout();
    return <Navigate to="/login" replace />;
  }

  return children;
}