import { Navigate, Outlet } from 'react-router-dom';

const AdminRoute = () => {
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;

    if (!user || user.position !== 'Admin') {
        return <Navigate to="/pos" replace />;
    }

    return <Outlet />;
};

export default AdminRoute;
