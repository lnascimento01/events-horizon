import './bootstrap';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import {
    createBrowserRouter,
    Navigate,
    Outlet,
    RouterProvider,
    useLocation,
} from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LoadingScreen } from './components/LoadingScreen';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { EventFormPage } from './pages/EventFormPage';
import { EventManagePage } from './pages/EventManagePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PublicInvitationPage } from './pages/PublicInvitationPage';

function ProtectedLayout() {
    const { authenticated, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <LoadingScreen />;
    }

    if (!authenticated) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    return <Outlet />;
}

const router = createBrowserRouter([
    { path: '/login', element: <AuthPage /> },
    { path: '/convite/:token', element: <PublicInvitationPage /> },
    {
        element: <ProtectedLayout />,
        children: [
            { path: '/', element: <DashboardPage /> },
            { path: '/eventos/novo', element: <EventFormPage mode="create" /> },
            { path: '/eventos/:eventId/editar', element: <EventFormPage mode="edit" /> },
            { path: '/eventos/:eventId/gestao', element: <EventManagePage /> },
        ],
    },
    { path: '*', element: <NotFoundPage /> },
]);

createRoot(document.getElementById('app')).render(
    <StrictMode>
        <AuthProvider>
            <RouterProvider router={router} />
        </AuthProvider>
    </StrictMode>,
);
