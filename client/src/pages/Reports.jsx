
import { useState } from "react";
import { Link } from "react-router-dom";

import useReport from "../hooks/useReport";

import Loader from "../components/common/Loader";
import EmptyState from "../components/common/EmptyState";

import StatisticsCards from "../components/reports/StatisticsCards";
import DailyReadings from "../components/reports/DailyReadings";
import MonthlyGlucoseChart from "../components/reports/MonthlyGlucoseChart";

import {
    getTodayDate,
    formatDate
} from "../utils/dateUtils";


const REPORT_TYPES = [
    {
        value: "daily",
        label: "Daily",
        icon: "bi-calendar-day"
    },
    {
        value: "month-to-date",
        label: "Month-to-date",
        icon: "bi-calendar-week"
    },
    {
        value: "monthly",
        label: "Previous month",
        icon: "bi-calendar-month"
    }
];


const Reports = () => {
    const [reportType, setReportType] = useState("daily");

    const [selectedDate, setSelectedDate] = useState(
        getTodayDate()
    );

    const {
        report,
        loading,
        error,
        refresh
    } = useReport(reportType, selectedDate);

    const activeReport = REPORT_TYPES.find(
        item => item.value === reportType
    );

    const isCurrentReport =
        report?.type === reportType &&
        report?.selectedDate === selectedDate;


    const handleDateChange = (event) => {
        const date = event.target.value;

        if (
            date &&
            date >= "0002-01-01" &&
            date <= getTodayDate()
        ) {
            setSelectedDate(date);
        }
    };


    return (
        <div>
            <div className="mb-4">
                <h2 className="fw-bold mb-1">
                    Glucose reports
                </h2>

                <p className="text-secondary">
                    Review your recorded glucose measurements
                    across different time periods.
                </p>
            </div>


            <div className="card border-0 shadow-sm mb-4">
                <div className="card-body p-4">

                    <div
                        className="report-tabs mb-4"
                        role="group"
                        aria-label="Report type"
                    >
                        {REPORT_TYPES.map(type => (
                            <button
                                type="button"
                                key={type.value}
                                className={`report-tab ${
                                    reportType === type.value
                                        ? "report-tab-active"
                                        : ""
                                }`}
                                aria-pressed={
                                    reportType === type.value
                                }
                                onClick={() =>
                                    setReportType(type.value)
                                }
                            >
                                <i className={`bi ${type.icon}`} />

                                <span>{type.label}</span>
                            </button>
                        ))}
                    </div>


                    <div className="d-flex flex-wrap align-items-end gap-3">
                        <div>
                            <label
                                htmlFor="report-date"
                                className="form-label"
                            >
                                Select report date
                            </label>

                            <input
                                id="report-date"
                                type="date"
                                min="0002-01-01"
                                max={getTodayDate()}
                                value={selectedDate}
                                onChange={handleDateChange}
                                className="form-control"
                            />
                        </div>

                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={() =>
                                setSelectedDate(getTodayDate())
                            }
                        >
                            Today
                        </button>

                        <button
                            type="button"
                            className="btn btn-outline-primary"
                            onClick={refresh}
                            disabled={loading}
                        >
                            <i className="bi bi-arrow-clockwise me-2" />
                            Refresh
                        </button>
                    </div>


                    <p className="small text-secondary mt-3 mb-0">
                        {reportType === "daily" &&
                            "Shows readings for the selected date."}

                        {reportType === "month-to-date" &&
                            "Shows readings from the first day of the selected month through the selected date."}

                        {reportType === "monthly" &&
                            "Shows readings and glucose trends for the entire month preceding the selected date."}
                    </p>

                </div>
            </div>


            {loading ? (

                <Loader message="Generating report..." />

            ) : error ? (

                <div className="card border-0 shadow-sm">
                    <div className="card-body p-4">
                        <div
                            className="alert alert-danger"
                            role="alert"
                        >
                            {error}
                        </div>

                        <button
                            className="btn btn-outline-secondary"
                            onClick={refresh}
                        >
                            Try again
                        </button>
                    </div>
                </div>

            ) : report && isCurrentReport ? (

                <>
                    <div className="mb-3">
                        <h5 className="fw-semibold mb-2">
                            {activeReport.label} report
                        </h5>

                        <span className="report-period">
                            <i className="bi bi-calendar3 me-2" />

                            {report.startDate === report.endDate
                                ? formatDate(report.startDate)
                                : `${formatDate(report.startDate)} – ${formatDate(report.endDate)}`}
                        </span>
                    </div>


                    <StatisticsCards
                        statistics={report.statistics}
                    />


                    {!report.hasReadings ? (

                        <div className="card border-0 shadow-sm">
                            <EmptyState
                                icon="bi-bar-chart"
                                title="No readings found"
                                message="There are no glucose readings for this period. Select another date or add a reading."
                            >
                                <Link
                                    to="/readings/new"
                                    className="btn btn-primary"
                                >
                                    Add reading
                                </Link>
                            </EmptyState>
                        </div>

                    ) : (

                        <>
                            {report.type === "daily" && (
                                <DailyReadings
                                    readings={report.readings}
                                    title="Readings for selected date"
                                />
                            )}

                            {report.type === "monthly" && (
                                <MonthlyGlucoseChart
                                    chartData={report.chartData}
                                    startDate={report.startDate}
                                    endDate={report.endDate}
                                />
                            )}
                        </>

                    )}
                </>

            ) : (

                <Loader message="Generating report..." />

            )}
        </div>
    );
};

export default Reports;
