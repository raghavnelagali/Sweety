import useAuth from "../hooks/useAuth";

const Dashboard = () => {
    const { user } = useAuth();

    return (
        <div>
            <h2 className="fw-bold">
                Welcome, {user?.name}!
            </h2>

            <p className="text-secondary">
                Manage and monitor your blood glucose
                readings.
            </p>

            <div className="card border-0 shadow-sm mt-4">
                <div className="card-body p-4">
                    <i className="bi bi-person-check text-primary fs-1" />

                    <h5 className="mt-3">
                        Your account is ready
                    </h5>

                    <p className="mb-1">
                        <strong>Name:</strong> {user?.name}
                    </p>

                    <p className="mb-0">
                        <strong>Email:</strong> {user?.email}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;