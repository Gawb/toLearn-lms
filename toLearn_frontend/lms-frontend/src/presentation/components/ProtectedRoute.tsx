import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from '@presentation/context/AuthContext';

interface ProtectedRouteProps {
    allowedRoles?: string[];
}

const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
    const { isAuthenticated, role } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && role && !allowedRoles.includes(role)) {
        return <Navigate to="/" replace />; // O una página de "Unauthorized"
    }

    return <Outlet />;
};

export default ProtectedRoute;
