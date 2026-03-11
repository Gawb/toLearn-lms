import { Navigate } from 'react-router-dom';
import { useAuth } from '@presentation/context/AuthContext';
import { memo } from 'react';

interface RoleGuardProps {
    children: React.ReactElement;
    allowedRoles: string[];
}

/**
 * RoleGuard Component
 * Protects routes by checking if user has required role
 */
const RoleGuard = memo(({ children, allowedRoles }: RoleGuardProps) => {
    const { role, isAuthenticated } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (role && !allowedRoles.includes(role.toLowerCase())) {
        return <Navigate to="/" replace />;
    }

    return children;
});

RoleGuard.displayName = 'RoleGuard';

export default RoleGuard;
