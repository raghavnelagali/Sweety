export const getErrorMessage = (error) => {
    if (error.code === "ECONNABORTED") {
        return "Request timed out. Please try again.";
    }

    if (!error.response) {
        return "Unable to connect to the server. Please try again.";
    }

    return (
        error.response.data?.message ||
        "Something went wrong. Please try again."
    );
};