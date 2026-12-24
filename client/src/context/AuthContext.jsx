import {
    createContext,
    useState,
    useEffect
} from "react";

import {
    registerUser,
    loginUser,
    getCurrentUser
} from "../api/auth.api";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [sessionError, setSessionError] = useState("");

    const logout = () => {
        localStorage.removeItem("sweety_token");
        setUser(null);
        setSessionError("");
    };

    useEffect(() => {
        let active = true;

        const initializeAuth = async () => {
            const token = localStorage.getItem(
                "sweety_token"
            );

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const currentUser =
                    await getCurrentUser();

                if (active) {
                    setUser(currentUser);
                }
            } catch (error) {
                if (active) {
                    setUser(null);

                    if (error.response?.status === 401) {
                        localStorage.removeItem(
                            "sweety_token"
                        );
                    } else {
                        setSessionError(
                            "Unable to restore your session. Please sign in again."
                        );
                    }
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        const handleUnauthorized = () => {
            setUser(null);
            setSessionError(
                "Your session has expired. Please sign in again."
            );
        };

        window.addEventListener(
            "sweety:unauthorized",
            handleUnauthorized
        );

        initializeAuth();

        return () => {
            active = false;

            window.removeEventListener(
                "sweety:unauthorized",
                handleUnauthorized
            );
        };
    }, []);

    const saveSession = (data) => {
        localStorage.setItem(
            "sweety_token",
            data.token
        );

        setUser(data.user);
        setSessionError("");

        return data.user;
    };

    const register = async (formData) => {
        const data = await registerUser(formData);

        return saveSession(data);
    };

    const login = async (formData) => {
        const data = await loginUser(formData);

        return saveSession(data);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                sessionError,
                isAuthenticated: Boolean(user),
                register,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};