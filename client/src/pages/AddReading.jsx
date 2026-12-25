import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import ReadingForm from "../components/readings/ReadingForm";
import { createReading } from "../api/readings.api";

const AddReading = () => {
    const navigate = useNavigate();

    const handleCreate = async (data) => {
        await createReading(data);

        toast.success("Reading added successfully!");

        navigate("/readings");
    };

    return (
        <div>
            <Link
                to="/readings"
                className="d-inline-block mb-3"
            >
                <i className="bi bi-arrow-left me-2" />
                Back to readings
            </Link>

            <h2 className="fw-bold">Add reading</h2>

            <p className="text-secondary">
                Record your blood glucose measurement.
            </p>

            <div className="card border-0 shadow-sm reading-form-card">
                <div className="card-body p-4">
                    <ReadingForm onSubmit={handleCreate} />
                </div>
            </div>
        </div>
    );
};

export default AddReading;