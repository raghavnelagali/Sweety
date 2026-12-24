import { Outlet } from "react-router-dom";

const AuthLayout = () => {
    return (
        <main className="auth-wrapper">
            <div className="auth-container">
                <section className="auth-brand-panel">
                    <div className="brand-logo">
                        <i className="bi bi-droplet-fill" />
                        <span>Sweety</span>
                    </div>

                    <div className="auth-brand-content">
                        <h1>
                            Your health.
                            <br />
                            Your progress.
                        </h1>

                        <p>
                            Track your blood glucose readings,
                            review your history and understand
                            your glucose trends.
                        </p>

                        <div className="brand-feature">
                            <i className="bi bi-clipboard2-pulse" />
                            Easy glucose tracking
                        </div>

                        <div className="brand-feature">
                            <i className="bi bi-bar-chart-line" />
                            Daily and monthly reports
                        </div>

                        <div className="brand-feature">
                            <i className="bi bi-shield-check" />
                            Private personal records
                        </div>
                    </div>

                    <small>
                        Track. Understand. Manage.
                    </small>
                </section>

                <section className="auth-form-panel">
                    <Outlet />
                </section>
            </div>
        </main>
    );
};

export default AuthLayout;