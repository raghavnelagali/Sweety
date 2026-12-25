const EmptyState = ({
    icon = "bi-inbox",
    title = "No records found",
    message = "There are no records to display.",
    children
}) => {
    return (
        <div className="text-center py-5 px-3">
            <div className="empty-state-icon">
                <i className={`bi ${icon}`} />
            </div>

            <h5 className="fw-semibold mt-3">
                {title}
            </h5>

            <p className="text-secondary">
                {message}
            </p>

            {children}
        </div>
    );
};

export default EmptyState;