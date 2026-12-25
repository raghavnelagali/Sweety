import { useEffect, useState } from "react";

import {
    Link,
    useParams,
    useNavigate
} from "react-router-dom";

import { toast } from "react-toastify";

import ReadingForm from "../components/readings/ReadingForm";
import Loader from "../components/common/Loader";

import {
    getReadingById,
    updateReading
} from "../api/readings.api";

import { getErrorMessage } from "../utils/errorUtils";

const EditReading = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [reading, setReading] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const loadReading = async () => {
            setLoading(true);
            setError("");
            setReading(null);

            try {
                const data = await getReadingById(id);

                if (active) {
                    setReading(data);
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

        loadReading();

        return () => {
            active = false;
        };
    }, [id]);

    const handleUpdate = async (data) => {
        await updateReading(id, data);

        toast.success("Reading updated successfully!");

        navigate("/readings");
    };

    if (loading) {
        return <Loader message="Loading reading..." />;
    }

    if (error || !reading) {
        return (
            <div>
                <div className="alert alert-danger">
                    {error || "Reading not found."}
                </div>

                <Link to="/readings">
                    Back to readings
                </Link>
            </div>
        );
    }

    return (
        <div>
            <Link
                to="/readings"
                className="d-inline-block mb-3"
            >
                <i className="bi bi-arrow-left me-2" />
                Back to readings
            </Link>

            <h2 className="fw-bold">Edit reading</h2>

            <p className="text-secondary">
                Update your recorded glucose measurement.
            </p>

            <div className="card border-0 shadow-sm reading-form-card">
                <div className="card-body p-4">
                    <ReadingForm
                        key={id}
                        readingId={id}
                        initialValues={{
                            reading_date:
                                reading.reading_date.slice(0, 10),
                            time_slot: reading.time_slot,
                            glucose_value: reading.glucose_value
                        }}
                        onSubmit={handleUpdate}
                        submitLabel="Update reading"
                    />
                </div>
            </div>
        </div>
    );
};

export default EditReading;