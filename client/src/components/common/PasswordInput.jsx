import { useState } from "react";

const PasswordInput = ({
    id,
    label = "Password",
    registration,
    error,
    autoComplete = "current-password"
}) => {
    const [showPassword, setShowPassword] =
        useState(false);

    return (
        <div className="mb-3">
            <label
                htmlFor={id}
                className="form-label"
            >
                {label}
            </label>

            <div className="input-group">
                <input
                    id={id}
                    type={
                        showPassword
                            ? "text"
                            : "password"
                    }
                    className={`form-control ${
                        error ? "is-invalid" : ""
                    }`}
                    placeholder="Enter your password"
                    autoComplete={autoComplete}
                    aria-invalid={Boolean(error)}
                    aria-describedby={
                        error ? `${id}-error` : undefined
                    }
                    {...registration}
                />

                <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() =>
                        setShowPassword(!showPassword)
                    }
                    aria-label={
                        showPassword
                            ? "Hide password"
                            : "Show password"
                    }
                >
                    <i
                        className={`bi ${
                            showPassword
                                ? "bi-eye-slash"
                                : "bi-eye"
                        }`}
                    />
                </button>
            </div>

            {error && (
                <div
                    id={`${id}-error`}
                    className="text-danger small mt-1"
                >
                    {error}
                </div>
            )}
        </div>
    );
};

export default PasswordInput;