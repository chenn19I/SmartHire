import { Navigate } from "react-router";
import { ReactNode } from "react";
import { useApp } from "../context/AppContext";

interface Props {

    children: ReactNode;

    allowedRole?:
        | "Worker"
        | "Company";

}

export function ProtectedRoute({
    children,
    allowedRole,
}: Props) {

    const { state, isLoading } = useApp();

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    const currentUser =
        state.currentUser;

    /* NOT LOGIN */
    if (!currentUser) {

        return (
            <Navigate
                to="/signin"
                replace
            />
        );

    }

    /* ROLE CHECK */
    if (
        allowedRole &&
        currentUser.role !==
            allowedRole
    ) {

        /* COMPANY */
        if (
            currentUser.role ===
            "Company"
        ) {

            return (
                <Navigate
                    to="/company"
                    replace
                />
            );

        }

        /* WORKER */
        return (
            <Navigate
                to="/graduate"
                replace
            />
        );

    }

    return <>{children}</>;

}