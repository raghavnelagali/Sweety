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

    useEffect(() => {
        let active = true;

        const loadReadings = async () => {
            setLoading(true);
            setError("");

            try {
                const response = await getReadings(selectedDate);

                if (active) {
                    setReadings(response.data);
                }
            } catch (error) {
                if (active) {
                    setError(getErrorMessage(error));
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadReadings();

        return () => {
            active = false;
        };
    }, [selectedDate, refreshKey]);

    const handleDelete = async () => {
        if (!readingToDelete) return;

        setDeleting(true);

        try {
            await deleteReading(readingToDelete.id);

            setReadingToDelete(null);

            setRefreshKey(previous => previous + 1);

            toast.success("Reading deleted successfully!");
        } catch (error) {
            toast.error(getErrorMessage(error));
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div>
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
                                    setSelectedDate(event.target.value)
                                }
                            />
                        </div>

                        <button
                            className="btn btn-outline-secondary"
                            onClick={() =>
                                setSelectedDate(getTodayDate())
                            }
                        >
                            Today
                        </button>

                        <button
                            className="btn btn-outline-secondary"
                            onClick={() => setSelectedDate("")}
                        >
                            All readings
                        </button>
                    </div>
                </div>
            </div>

            <div className="card border-0 shadow-sm">
                <div className="card-body p-0">
                    <div className="p-3 border-bottom d-flex justify-content-between align-items-center">
                        <h5 className="mb-0 fw-semibold">
                            Reading history
                        </h5>

                        {!loading && !error && (
                            <span className="text-secondary small">
                                {readings.length} readings
                            </span>
                        )}
                    </div>

                    {loading ? (
                        <Loader message="Loading readings..." />
                    ) : error ? (
                        <div className="p-4">
                            <div className="alert alert-danger">
                                {error}
                            </div>

                            <button
                                className="btn btn-outline-secondary"
                                onClick={() =>
                                    setRefreshKey(previous => previous + 1)
                                }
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
                        <ReadingsTable
                            readings={readings}
                            onDelete={setReadingToDelete}
                        />
                    )}
                </div>
            </div>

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