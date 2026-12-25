import { Link } from "react-router-dom";

import useAuth from "../hooks/useAuth";
import useReport from "../hooks/useReport";

import Loader from "../components/common/Loader";
import EmptyState from "../components/common/EmptyState";

import StatisticsCards from "../components/reports/StatisticsCards";
import DailyReadings from "../components/reports/DailyReadings";
import RecordingProgress from "../components/reports/RecordingProgress";

import {
    getTodayDate,
    formatDate
} from "../utils/dateUtils";

const Dashboard = () => {
    const { user } = useAuth();

    const today = getTodayDate();

    const {
        report,
        loading,
        error,
        refresh
    } = useReport("daily", today);

    const firstName = user?.name?.split(" ")[0] || "User";

    return (
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h2 className="fw-bold mb-1">
                        Welcome, {firstName}!
                    </h2>

                    <p className="text-secondary mb-1">
                        Here is your daily glucose overview.
                    </p>

                    <small className="text-secondary">
                        <i className="bi bi-calendar3 me-2" />
                        {formatDate(today)}
                    </small>
                </div>

                <Link
                    to="/readings/new"
                    className="btn btn-primary"
                >
                    <i className="bi bi-plus-lg me-2" />
                    Add reading
                </Link>
            </div>

            {loading ? (
                <Loader message="Loading dashboard..." />
            ) : error ? (
                <div className="card border-0 shadow-sm">
                    <div className="card-body p-4">
                        <div className="alert alert-danger">
                            {error}
                        </div>

                        <button
                            className="btn btn-outline-secondary"
                            onClick={refresh}
                        >
                            Try again
                        </button>
                    </div>
                </div>
            ) : report ? (
                <>
                    <StatisticsCards
                        statistics={report.statistics}
                    />

                    <RecordingProgress
                        count={report.statistics.count}
                    />

                    {!report.hasReadings && (
                        <div className="card border-0 shadow-sm mb-4">
                            <EmptyState
                                icon="bi-clipboard2-pulse"
                                title="No readings recorded today"
                                message="Add your first glucose reading to start tracking today's measurements."
                            >
                                <Link
                                    to="/readings/new"
                                    className="btn btn-primary"
                                >
                                    Add reading
                                </Link>
                            </EmptyState>
                        </div>
                    )}

                    <DailyReadings
                        readings={report.readings}
                        title="Today's readings"
                    />

                    <div className="card border-0 shadow-sm mt-4">
                        <div className="card-body p-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
                            <div>
                                <h5 className="fw-semibold">
                                    Explore your reports
                                </h5>

                                <p className="text-secondary mb-0">
                                    View daily, month-to-date and
                                    previous month glucose statistics.
                                </p>
                            </div>

                            <Link
                                to="/reports"
                                className="btn btn-outline-primary"
                            >
                                View reports
                                <i className="bi bi-arrow-right ms-2" />
                            </Link>
                        </div>
                    </div>
                </>
            ) : null}
        </div>
    );
};

export default Dashboard;