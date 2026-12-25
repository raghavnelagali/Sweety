const StatisticsCards = ({ statistics }) => {
    const cards = [
        {
            title: "Maximum glucose",
            value: statistics?.maximum ?? "—",
            unit: "mg/dl",
            icon: "bi-arrow-up-right"
        },
        {
            title: "Minimum glucose",
            value: statistics?.minimum ?? "—",
            unit: "mg/dl",
            icon: "bi-arrow-down-right"
        },
        {
            title: "Average glucose",
            value:
                statistics?.average == null
                    ? "—"
                    : Number(statistics.average).toFixed(1),
            unit: "mg/dl",
            icon: "bi-activity"
        },
        {
            title: "Total readings",
            value: statistics?.count ?? 0,
            unit: "readings",
            icon: "bi-clipboard2-pulse"
        }
    ];

    return (
        <div className="row g-3 mb-4">
            {cards.map(card => (
                <div
                    className="col-6 col-xl-3"
                    key={card.title}
                >
                    <div className="card border-0 shadow-sm h-100">
                        <div className="card-body stat-card">
                            <div className="d-flex justify-content-between align-items-center gap-2">
                                <span className="stat-title">
                                    {card.title}
                                </span>

                                <div className="stat-icon">
                                    <i className={`bi ${card.icon}`} />
                                </div>
                            </div>

                            <div className="stat-value mt-3">
                                {card.value}
                            </div>

                            <small className="text-secondary">
                                {card.unit}
                            </small>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default StatisticsCards;