import { useState } from "react";

import {
    NavLink,
    Outlet,
    useNavigate
} from "react-router-dom";

import { toast } from "react-toastify";
import useAuth from "../../hooks/useAuth";

const AppLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [sidebarOpen, setSidebarOpen] =
        useState(false);

    const handleLogout = () => {
        logout();

        toast.success(
            "Logged out successfully."
        );

        navigate("/login", {
            replace: true
        });
    };

    return (
        <div className="app-layout">
            {sidebarOpen && (
                <button
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close navigation"
                />
            )}

            <aside
                className={`app-sidebar ${
                    sidebarOpen ? "sidebar-open" : ""
                }`}
            >
                <div className="brand-logo">
                    <i className="bi bi-droplet-fill" />
                    <span>Sweety</span>
                </div>

                <nav className="sidebar-nav">
                    <small className="sidebar-heading">
                        MENU
                    </small>

                    <NavLink
                        to="/dashboard"
                        className="sidebar-link"
                        onClick={() => setSidebarOpen(false)}
                    >
                        <i className="bi bi-grid" />
                        Dashboard
                    </NavLink>
                </nav>

                <button
                    className="sidebar-link logout-button"
                    onClick={handleLogout}
                >
                    <i className="bi bi-box-arrow-right" />
                    Logout
                </button>
            </aside>

            <div className="app-main">
                <header className="app-header">
                    <div className="d-flex align-items-center gap-3">
                        <button
                            className="btn btn-light d-lg-none"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open navigation"
                            aria-expanded={sidebarOpen}
                        >
                            <i className="bi bi-list fs-5" />
                        </button>

                        <span className="fw-semibold">
                            Glucose Tracker
                        </span>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        <div className="user-avatar">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>

                        <span className="fw-medium d-none d-sm-inline">
                            {user?.name}
                        </span>
                    </div>
                </header>

                <main className="app-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AppLayout;