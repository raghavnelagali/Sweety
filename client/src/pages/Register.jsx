import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

import useAuth from "../hooks/useAuth";
import PasswordInput from "../components/common/PasswordInput";
import { getErrorMessage } from "../utils/errorUtils";

const Register = () => {
    const { register: registerAccount } = useAuth();

    const navigate = useNavigate();

    const [serverError, setServerError] =
        useState("");

    const {
        register,
        handleSubmit,
        getValues,
        formState: {
            errors,
            isSubmitting
        }
    } = useForm({
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: ""
        }
    });

    const onSubmit = async (data) => {
        setServerError("");

        try {
            await registerAccount({
                name: data.name.trim(),
                email: data.email.trim(),
                password: data.password
            });

            toast.success(
                "Account created successfully!"
            );

            navigate("/dashboard", {
                replace: true
            });
        } catch (error) {
            setServerError(
                getErrorMessage(error)
            );
        }
    };

    return (
        <div className="auth-form">
            <h2>Create your account</h2>

            <p className="text-secondary mb-4">
                Start tracking your glucose with Sweety.
            </p>

            {serverError && (
                <div
                    className="alert alert-danger"
                    role="alert"
                >
                    {serverError}
                </div>
            )}

            <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
            >
                <div className="mb-3">
                    <label
                        htmlFor="register-name"
                        className="form-label"
                    >
                        Full name
                    </label>

                    <input
                        id="register-name"
                        type="text"
                        autoComplete="name"
                        placeholder="Enter your full name"
                        className={`form-control ${
                            errors.name
                                ? "is-invalid"
                                : ""
                        }`}
                        {...register("name", {
                            required:
                                "Please enter your name.",
                            validate: (value) =>
                                value.trim().length >= 2 ||
                                "Name must contain at least 2 characters."
                        })}
                    />

                    <div className="invalid-feedback">
                        {errors.name?.message}
                    </div>
                </div>

                <div className="mb-3">
                    <label
                        htmlFor="register-email"
                        className="form-label"
                    >
                        Email address
                    </label>

                    <input
                        id="register-email"
                        type="email"
                        autoComplete="email"
                        placeholder="Enter your email"
                        className={`form-control ${
                            errors.email
                                ? "is-invalid"
                                : ""
                        }`}
                        {...register("email", {
                            required:
                                "Please enter your email.",
                            pattern: {
                                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                message:
                                    "Please enter a valid email."
                            }
                        })}
                    />

                    <div className="invalid-feedback">
                        {errors.email?.message}
                    </div>
                </div>

                <PasswordInput
                    id="register-password"
                    autoComplete="new-password"
                    registration={register(
                        "password",
                        {
                            required:
                                "Please enter a password.",
                            minLength: {
                                value: 8,
                                message:
                                    "Password must contain at least 8 characters."
                            }
                        }
                    )}
                    error={errors.password?.message}
                />

                <PasswordInput
                    id="confirm-password"
                    label="Confirm password"
                    autoComplete="new-password"
                    registration={register(
                        "confirmPassword",
                        {
                            required:
                                "Please confirm your password.",
                            validate: (value) =>
                                value === getValues("password") ||
                                "Passwords do not match."
                        }
                    )}
                    error={
                        errors.confirmPassword?.message
                    }
                />

                <button
                    type="submit"
                    className="btn btn-primary w-100 mt-2"
                    disabled={isSubmitting}
                >
                    {isSubmitting
                        ? "Creating account..."
                        : "Create account"}
                </button>
            </form>

            <p className="text-center mt-4 mb-0">
                Already have an account?{" "}
                <Link to="/login">
                    Sign in
                </Link>
            </p>
        </div>
    );
};

export default Register;