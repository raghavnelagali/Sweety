
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

import {
    getReadings,
    deleteReading
} from "../api/readings.api";

import Loader from "../components/common/Loader";
import EmptyState from "../components/common/EmptyState";
import ConfirmDialog from "../components/common/ConfirmDialog";
import ReadingsTable from "../components/readings/ReadingsTable";
import Pagination from "../components/common/Pagination";

import { getTodayDate } from "../utils/dateUtils";
import { getSlotLabel } from "../constants/timeSlots";
import { getErrorMessage } from "../utils/errorUtils";

const Readings = () => {
    const [readings, setReadings] = useState([]);
    const [selectedDate, setSelectedDate] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    const [readingToDelete, setReadingToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    // Pagination state
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(20);
    const [pagination, setPagination] = useState(null);

    useEffect(() => {
        let active = true;

        const loadReadings = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await getReadings(
                    selectedDate,
                    { page, limit }
                );

                if (!active) return;

                const metadata = response.pagination;

                if (!metadata) {
                    throw new Error(
                        "Pagination metadata is missing."
                    );
                }

                // Return to the last valid page if
                // the current page no longer exists.
                const lastValidPage = Math.max(
                    metadata.totalPages,
                    1
                );

                if (page > lastValidPage) {
                    setPage(lastValidPage);
                    return;
                }

                setReadings(response.data);
                setPagination(metadata);
                setLoading(false);

            } catch (error) {
                if (active) {
                    setReadings([]);
                    setPagination(null);

                    setError(
                        error.response || error.request
                            ? getErrorMessage(error)
                            : error.message ||
                              "Unable to load readings."
                    );

                    setLoading(false);
                }
            }
        };

        loadReadings();

        return () => {
            active = false;
        };

    }, [selectedDate, page, limit, refreshKey]);

    // Reset pagination whenever the date changes.
    const handleDateChange = (date) => {
        if (date === selectedDate && page === 1) {
            return;
        }

        setLoading(true);
        setSelectedDate(date);
        setPage(1);
    };

    // Reset pagination when the page size changes.
    const handleLimitChange = (event) => {
        const newLimit = Number(event.target.value);

        if (newLimit === limit) return;

        setLoading(true);
        setLimit(newLimit);
        setPage(1);
    };

    const handlePageChange = (newPage) => {
        if (
            loading ||
            !pagination ||
            newPage < 1 ||
            newPage > pagination.totalPages ||
            newPage === page
        ) {
            return;
        }

        setLoading(true);
        setPage(newPage);
    };

    const handleRefresh = () => {
        setLoading(true);
        setRefreshKey(previous => previous + 1);
    };

    const handleDelete = async () => {
        if (!readingToDelete || deleting) return;

        setDeleting(true);

        try {
            await deleteReading(readingToDelete.id);

            setReadingToDelete(null);

            // Reload the current page.
            // The effect handles invalid pages after deletion.
            handleRefresh();

            toast.success("Reading deleted successfully!");

        } catch (error) {
            toast.error(getErrorMessage(error));

        } finally {
            setDeleting(false);
        }
    };

    return (
        <div>
            {/* Page heading */}
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
                <div>
                    <h2 className="fw-bold mb-1">
                        My readings
                    </h2>

                    <p className="text-secondary mb-0">
                        Manage your blood glucose records.
                    </p>
                </div>

                <Link
                    to="/readings/new"
                    className="btn btn-primary"
                >
                    <i className="bi bi-plus-lg me-2" />
                    Add reading
                </Link>
            </div>

            {/* Filters and page size */}
            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body">
                    <div className="d-flex flex-wrap align-items-end gap-3">

                        <div>
                            <label
                                htmlFor="filter-date"
                                className="form-label"
                            >
                                Filter by date
                            </label>

                            <input
                                id="filter-date"
                                type="date"
                                className="form-control"
                                max={getTodayDate()}
                                value={selectedDate}
                                onChange={event =>
                                    handleDateChange(
                                        event.target.value
                                    )
                                }
                            />
                        </div>

                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() =>
                                handleDateChange(getTodayDate())
                            }
                        >
                            Today
                        </button>

                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() =>
                                handleDateChange("")
                            }
                        >
                            All readings
                        </button>

                        {/* Page size selector */}
                        <div className="page-size-control ms-md-auto">
                            <label
                                htmlFor="page-size"
                                className="form-label"
                            >
                                Rows per page
                            </label>

                            <select
                                id="page-size"
                                className="form-select"
                                value={limit}
                                onChange={handleLimitChange}
                            >
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                                <option value={100}>100</option>
                            </select>
                        </div>

                    </div>
                </div>
            </div>

            {/* Reading history */}
            <div className="card border-0 shadow-sm">
                <div className="card-body p-0">

                    <div className="p-3 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2">

                        <h5 className="mb-0 fw-semibold">
                            Reading history
                        </h5>

                        {!loading && !error && pagination && (
                            <span className="text-secondary small">
                                {pagination.totalRecords}{" "}
                                {pagination.totalRecords === 1
                                    ? "reading"
                                    : "readings"}
                            </span>
                        )}

                    </div>

                    {loading ? (

                        <Loader message="Loading readings..." />

                    ) : error ? (

                        <div className="p-4">
                            <div
                                className="alert alert-danger"
                                role="alert"
                            >
                                {error}
                            </div>

                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={handleRefresh}
                            >
                                Try again
                            </button>
                        </div>

                    ) : readings.length === 0 ? (

                        <EmptyState
                            icon="bi-clipboard2-pulse"
                            title="No readings found"
                            message={
                                selectedDate
                                    ? "You have no glucose readings for this date."
                                    : "Start tracking your glucose by adding your first reading."
                            }
                        >
                            <Link
                                to="/readings/new"
                                className="btn btn-primary"
                            >
                                Add reading
                            </Link>
                        </EmptyState>

                    ) : (

                        <>
                            <ReadingsTable
                                readings={readings}
                                onDelete={setReadingToDelete}
                            />

                            <Pagination
                                pagination={pagination}
                                onPageChange={handlePageChange}
                            />
                        </>

                    )}

                </div>
            </div>

            {/* Delete confirmation */}
            <ConfirmDialog
                open={Boolean(readingToDelete)}
                title="Delete reading?"
                message={
                    readingToDelete
                        ? `Are you sure you want to delete your ${getSlotLabel(readingToDelete.time_slot)} reading of ${readingToDelete.glucose_value} mg/dl? This action cannot be undone.`
                        : ""
                }
                loading={deleting}
                onConfirm={handleDelete}
                onCancel={() => setReadingToDelete(null)}
            />

        </div>
    );
};

export default Readings;
