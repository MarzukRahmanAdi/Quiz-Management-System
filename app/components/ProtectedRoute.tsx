import React from "react";
import { useAuth } from "../contexts/AuthContext";
import { Navigate } from "react-router";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: "teacher" | "student";
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { user, role, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" />;
  }
  if (requiredRole && role !== requiredRole) {
    if (requiredRole === "student" && role === "teacher") {
      return <Navigate to="/teacher-dashboard" />;
    }
    if (requiredRole === "teacher" && role === "student") {
      return <Navigate to="/" />;
    }
    return <Navigate to="/" />;
  }
  return <>{children}</>;
}
