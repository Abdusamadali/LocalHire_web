
import { Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

import { SignUp, Login } from "../pages";

import ManageJobs from "../components/employer/ManageJobs";
import Applicants from "../components/employer/Applications";
import JobDiscovery from "../components/employee/JobDiscovery";
import MyApplications from "../components/employee/MyApplication";
import EmployeeAccount from "../components/employee/EmployeeProfile";
import PostJob from "../components/employer/JobPost";

import MainLayout from "../components/common/MainLayout";
import JobApplicants from "../components/employer/JobApplicants";
import EditJob from "../components/employer/EditJob";
import NotFound from "../components/common/NotFound";

// Redirect based on authentication
function RootRedirect() {
    const { isAuthenticated, token } = useSelector(
        (state) => state.auth
    );

    return (
        <Navigate
            to={isAuthenticated && token ? "/dashboard" : "/login"}
            replace
        />
    );
}

// Protect routes from unauthenticated users
function ProtectedRoute({ children }) {
    const { isAuthenticated, token } = useSelector(
        (state) => state.auth
    );

    if (!isAuthenticated || !token) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

// Restrict routes based on user role
function RoleRoute({ allowedRole, children }) {
    const role = useSelector((state) => state.auth.user?.role);

    if (role !== allowedRole) {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}

// Render the correct dashboard based on role
function RoleBasedDashboard() {
    const role = useSelector((state) => state.auth.user?.role);

    if (role === "EMPLOYEE") {
        return <JobDiscovery />;
    }

    if (role === "EMPLOYER") {
        return <ManageJobs />;
    }

    return <Navigate to="/login" replace />;
}

// Render the correct applications page based on role
function RoleBasedApplications() {
    const role = useSelector((state) => state.auth.user?.role);

    if (role === "EMPLOYEE") {
        return <MyApplications />;
    }

    if (role === "EMPLOYER") {
        return <Applicants />;
    }

    return <Navigate to="/login" replace />;
}

// Main router
function AppRouter() {
    return (
        <Routes>
            {/* Root route */}
            <Route path="/" element={<RootRedirect />} />

            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />

            {/* Protected application routes */}
            <Route
                element={
                    <ProtectedRoute>
                        <MainLayout />
                    </ProtectedRoute>
                }
            >
                {/* Shared routes */}
                <Route
                    path="/dashboard"
                    element={<RoleBasedDashboard />}
                />

                <Route
                    path="/applications"
                    element={<RoleBasedApplications />}
                />

                {/* Employee routes */}
                <Route
                    path="/profile"
                    element={
                        <RoleRoute allowedRole="EMPLOYEE">
                            <EmployeeAccount />
                        </RoleRoute>
                    }
                />

                {/* Employer routes */}
                <Route
                    path="/post-job"
                    element={
                        <RoleRoute allowedRole="EMPLOYER">
                            <PostJob />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/jobs/:jobId/applicants"
                    element={
                        <RoleRoute allowedRole="EMPLOYER">
                            <JobApplicants />
                        </RoleRoute>
                    }
                />

                <Route
                    path="/jobs/:jobId/edit"
                    element={
                        <RoleRoute allowedRole="EMPLOYER">
                            <EditJob />
                        </RoleRoute>
                    }
                />
            </Route>

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
        </Routes>
    );
}

export default AppRouter;
