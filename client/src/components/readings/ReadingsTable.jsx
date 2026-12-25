import { Link } from "react-router-dom";

import {
    getSlotLabel
} from "../../constants/timeSlots";

import { formatDate } from "../../utils/dateUtils";

const ReadingsTable = ({ readings, onDelete }) => {
    return (
        <div className="table-responsive">
            <table className="table readings-table align-middle mb-0">
                <thead>
                    <tr>
                        <th scope="col">Date</th>
                        <th scope="col">Time slot</th>
                        <th scope="col">Glucose value</th>
                        <th scope="col" className="text-end">
                            Actions
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {readings.map(reading => (
                        <tr key={reading.id}>
                            <td>
                                {formatDate(reading.reading_date)}
                            </td>

                            <td>
                                {getSlotLabel(reading.time_slot)}
                            </td>

                            <td>
                                <span className="glucose-value">
                                    {reading.glucose_value}
                                </span>

                                <small className="text-secondary ms-1">
                                    mg/dl
                                </small>
                            </td>

                            <td>
                                <div className="d-flex justify-content-end gap-2">
                                    <Link
                                        to={`/readings/${reading.id}/edit`}
                                        className="btn btn-sm btn-outline-primary"
                                        title="Edit reading"
                                        aria-label={`Edit ${getSlotLabel(reading.time_slot)} reading`}
                                    >
                                        <i className="bi bi-pencil-square" />
                                    </Link>

                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline-danger"
                                        title="Delete reading"
                                        aria-label={`Delete ${getSlotLabel(reading.time_slot)} reading`}
                                        onClick={() => onDelete(reading)}
                                    >
                                        <i className="bi bi-trash3" />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ReadingsTable;