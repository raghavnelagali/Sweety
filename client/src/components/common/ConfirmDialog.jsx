import { useEffect, useRef } from "react";

const ConfirmDialog = ({
    open,
    title,
    message,
    onConfirm,
    onCancel,
    loading = false
}) => {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (open && !dialog.open) {
            dialog.showModal();
        } else if (!open && dialog.open) {
            dialog.close();
        }
    }, [open]);

    return (
        <dialog
            ref={dialogRef}
            className="confirm-dialog"
            aria-labelledby="confirm-title"
            onCancel={(event) => {
                event.preventDefault();

                if (!loading) onCancel();
            }}
        >
            <div className="text-center">
                <div className="delete-dialog-icon">
                    <i className="bi bi-trash3" />
                </div>

                <h5
                    id="confirm-title"
                    className="fw-bold mt-3"
                >
                    {title}
                </h5>

                <p className="text-secondary">
                    {message}
                </p>

                <div className="d-flex gap-2 mt-4">
                    <button
                        type="button"
                        className="btn btn-outline-secondary flex-fill"
                        onClick={onCancel}
                        disabled={loading}
                        autoFocus
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        className="btn btn-danger flex-fill"
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        {loading ? "Deleting..." : "Delete"}
                    </button>
                </div>
            </div>
        </dialog>
    );
};

export default ConfirmDialog;