import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loader from '../Loader';

const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, user, loading } = useAuth();

    if (loading) {
        return <Loader />;
    }

    if (!isAuthenticated || !user) {
        return <Navigate to="/login" replace />;
    }

    // Unverified users must not access protected application routes
    if (user.emailVerified === false) {
        return <Navigate to={`/verify-email?email=${encodeURIComponent(user.email || '')}`} replace />;
    }

    return children;
};

export default ProtectedRoute;
