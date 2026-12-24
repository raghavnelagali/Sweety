import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

import useAuth from "../hooks/useAuth";
import PasswordInput from "../components/common/PasswordInput";
import { getErrorMessage } from "../utils/errorUtils";

const Login = () => {
    const { login, sessionError } = useAuth();
    const navigate = useNavigate();

    const [serverError, setServerError] =
        useState("");

    const {
        register,
        handleSubmit,
        formState: {
            errors,
            isSubmitting
        }
    } = useForm({
        defaultValues: {
            email: "",
            password: ""
        }
    });

    const onSubmit = async (data) => {
        setServerError("");

        try {
            await login({
                email: data.email.trim(),
                password: data.password
            });

            toast.success("Welcome back!");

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
            <h2>Welcome back</h2>

            <p className="text-secondary mb-4">
                Sign in to your Sweety account.
            </p>

            {(serverError || sessionError) && (
                <div
                    className="alert alert-danger"
                    role="alert"
                >
                    {serverError || sessionError}
                </div>
            )}

            <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
            >
                <div className="mb-3">
                    <label
                        htmlFor="login-email"
                        className="form-label"
                    >
                        Email address
                    </label>

                    <input
                        id="login-email"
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
                    id="login-password"
                    registration={register(
                        "password",
                        {
                            required:
                                "Please enter your password."
                        }
                    )}
                    error={errors.password?.message}
                />

                <button
                    type="submit"
                    className="btn btn-primary w-100 mt-2"
                    disabled={isSubmitting}
                >
                    {isSubmitting
                        ? "Signing in..."
                        : "Sign in"}
                </button>
            </form>

            <p className="text-center mt-4 mb-0">
                New to Sweety?{" "}
                <Link to="/register">
                    Create an account
                </Link>
            </p>
        </div>
    );
};

export default Login;