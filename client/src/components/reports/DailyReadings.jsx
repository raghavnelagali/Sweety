import { TIME_SLOTS } from "../../constants/timeSlots";

const DailyReadings = ({
    readings = [],
    title = "Daily readings"
}) => {
    return (
        <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
                <h5 className="fw-semibold mb-3">
                    {title}
                </h5>

                {TIME_SLOTS.map(slot => {
                    const reading = readings.find(
                        item => item.time_slot === slot.value
                    );

                    return (
                        <div
                            className="daily-reading-row"
                            key={slot.value}
                        >
                            <div className="d-flex align-items-center gap-3">
                                <div className="daily-slot-icon">
                                    <i className={`bi ${slot.icon}`} />
                                </div>

                                <div>
                                    <div className="fw-medium">
                                        {slot.label}
                                    </div>

                                    <small className="text-secondary">
                                        {reading
                                            ? "Recorded"
                                            : "Not recorded"}
                                    </small>
                                </div>
                            </div>

                            <div className="text-end">
                                {reading ? (
                                    <>
                                        <span className="glucose-value">
                                            {reading.glucose_value}
                                        </span>

                                        <small className="text-secondary ms-1">
                                            mg/dl
                                        </small>
                                    </>
                                ) : (
                                    <span className="text-secondary">
                                        —
                                    </span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default DailyReadings;