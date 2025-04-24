import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = () => {
    const { isAuthenticated, loading } = useAuth();
    console.log('isAuthenticated', isAuthenticated);
    console.log('loading', loading);
    
    if (loading) {
        return <div>Loading...</div>;
    }

    return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

export const publicRoute = () => {
    const { isAuthenticated, loading } = useAuth();
    console.log('isAuthenticated', isAuthenticated);
    console.log('loading', loading);
    
    if (loading) {
        return <div>Loading...</div>;
    }

    return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;