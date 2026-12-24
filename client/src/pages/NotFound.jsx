import { Link } from "react-router-dom";

const NotFound = () => {
    return (
        <main className="min-vh-100 d-flex flex-column align-items-center justify-content-center text-center p-4">
            <h1 className="display-1 fw-bold text-primary">
                404
            </h1>

            <h3>Page not found</h3>

            <p className="text-secondary">
                The page you are looking for does not exist.
            </p>

            <Link
                to="/"
                className="btn btn-primary"
            >
                Go to home
            </Link>
        </main>
    );
};

export default NotFound;