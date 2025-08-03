
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Role } from '../../types';

interface ProtectedRouteProps {
    children: React.ReactNode;
    roles: Role[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, roles }) => {
    const { isAuthenticated, user } = useAuth();
    const location = useLocation();

    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (user && !roles.includes(user.role)) {
       // Optional: Redirect to a 'not authorized' page or back to dashboard
       return <Navigate to="/dashboard" state={{ from: location }} replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;
