const RecordingProgress = ({ count = 0 }) => {
    const totalSlots = 4;
    const percentage = Math.min(
        (count / totalSlots) * 100,
        100
    );

    const remaining = Math.max(totalSlots - count, 0);

    return (
        <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                    <h5 className="fw-semibold mb-0">
                        Daily recording progress
                    </h5>

                    <span className="text-primary fw-semibold">
                        {count}/{totalSlots} recorded
                    </span>
                </div>

                <div
                    className="progress recording-progress"
                    role="progressbar"
                    aria-label="Daily recording progress"
                    aria-valuenow={percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    <div
                        className="progress-bar"
                        style={{
                            width: `${percentage}%`
                        }}
                    />
                </div>

                <p className="text-secondary small mt-3 mb-0">
                    {remaining === 0
                        ? "All four daily readings recorded."
                        : `${remaining} time slot${remaining === 1 ? "" : "s"} remaining today.`}
                </p>
            </div>
        </div>
    );
};

export default RecordingProgress;