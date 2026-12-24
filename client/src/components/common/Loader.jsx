const Loader = ({
    message = "Loading..."
}) => {
    return (
        <div
            className="d-flex flex-column justify-content-center align-items-center py-5"
            role="status"
        >
            <div
                className="spinner-border text-primary"
                aria-hidden="true"
            />

            <p className="text-secondary mt-3">
                {message}
            </p>
        </div>
    );
};

export default Loader;