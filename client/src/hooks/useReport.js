import { useEffect, useState } from "react";

import { getReport } from "../api/reports.api";
import { getErrorMessage } from "../utils/errorUtils";

const useReport = (type, date) => {
    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        let active = true;

        const loadReport = async () => {
            setLoading(true);
            setError("");
            setReport(null);

            try {
                const data = await getReport(type, date);

                if (active) {
                    setReport(data);
                }
            } catch (error) {
                if (active) {
                    setError(getErrorMessage(error));
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadReport();

        return () => {
            active = false;
        };
    }, [type, date, refreshKey]);

    const refresh = () => {
        setRefreshKey(previous => previous + 1);
    };

    return {
        report,
        loading,
        error,
        refresh
    };
};

export default useReport;