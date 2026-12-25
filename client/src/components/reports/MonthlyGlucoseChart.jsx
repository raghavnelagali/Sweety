
import {
    ResponsiveContainer,
    LineChart,
    Line,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Legend
} from "recharts";

import { formatDate } from "../../utils/dateUtils";


const ChartTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) {
        return null;
    }

    const reading = payload[0]?.payload;

    if (!reading || reading.count === 0) {
        return null;
    }

    return (
        <div className="glucose-chart-tooltip">
            <h6 className="fw-semibold mb-3">
                {formatDate(label)}
            </h6>

            <div className="chart-tooltip-row">
                <span>Maximum</span>

                <strong style={{ color: "#dc2626" }}>
                    {reading.maximum} mg/dl
                </strong>
            </div>

            <div className="chart-tooltip-row">
                <span>Average</span>

                <strong style={{ color: "#0f766e" }}>
                    {Number(reading.average).toFixed(1)} mg/dl
                </strong>
            </div>

            <div className="chart-tooltip-row">
                <span>Minimum</span>

                <strong style={{ color: "#2563eb" }}>
                    {reading.minimum} mg/dl
                </strong>
            </div>

            <hr className="my-2" />

            <small className="text-secondary">
                {reading.count} reading(s) recorded
            </small>
        </div>
    );
};


const MonthlyGlucoseChart = ({
    chartData = [],
    startDate,
    endDate
}) => {
    const hasChartData = chartData.some(
        item => item.count > 0
    );

    if (!hasChartData) {
        return null;
    }

    const recordedDays = chartData.filter(
        item => item.count > 0
    ).length;

    return (
        <div className="card border-0 shadow-sm mb-4">
            <div className="card-body p-4">

                <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 mb-4">
                    <div>
                        <h5 className="fw-semibold mb-1">
                            <i className="bi bi-graph-up me-2 text-primary" />
                            Monthly glucose trends
                        </h5>

                        <p className="text-secondary small mb-0">
                            Daily maximum, average and minimum
                            glucose measurements.
                        </p>
                    </div>

                    <span className="report-period">
                        {recordedDays} of {chartData.length} days recorded
                    </span>
                </div>

                <p className="small text-secondary">
                    {formatDate(startDate)} – {formatDate(endDate)}
                </p>

                <div className="glucose-chart-container">
                    <ResponsiveContainer
                        width="100%"
                        height="100%"
                    >
                        <LineChart
                            data={chartData}
                            margin={{
                                top: 15,
                                right: 15,
                                left: 0,
                                bottom: 10
                            }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#e2e8f0"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="date"
                                tickFormatter={date =>
                                    String(Number(date.slice(8, 10)))
                                }
                                tick={{
                                    fontSize: 12,
                                    fill: "#64748b"
                                }}
                                tickLine={false}
                                axisLine={{
                                    stroke: "#cbd5e1"
                                }}
                                minTickGap={12}
                            />

                            <YAxis
                                domain={[
                                    0,
                                    dataMax =>
                                        Math.max(
                                            200,
                                            Math.ceil(dataMax / 50) * 50
                                        )
                                ]}
                                tick={{
                                    fontSize: 12,
                                    fill: "#64748b"
                                }}
                                tickLine={false}
                                axisLine={false}
                                width={48}
                                unit=""
                            />

                            <Tooltip
                                content={<ChartTooltip />}
                            />

                            <Legend
                                wrapperStyle={{
                                    paddingTop: 15,
                                    fontSize: 13
                                }}
                            />

                            <Line
                                type="linear"
                                dataKey="maximum"
                                name="Maximum"
                                stroke="#dc2626"
                                strokeWidth={2}
                                dot={{ r: 3 }}
                                activeDot={{ r: 6 }}
                                connectNulls={false}
                                isAnimationActive={false}
                            />

                            <Line
                                type="linear"
                                dataKey="average"
                                name="Average"
                                stroke="#0f766e"
                                strokeWidth={3}
                                dot={{ r: 4 }}
                                activeDot={{ r: 7 }}
                                connectNulls={false}
                                isAnimationActive={false}
                            />

                            <Line
                                type="linear"
                                dataKey="minimum"
                                name="Minimum"
                                stroke="#2563eb"
                                strokeWidth={2}
                                dot={{ r: 3 }}
                                activeDot={{ r: 6 }}
                                connectNulls={false}
                                isAnimationActive={false}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <div className="text-center small text-secondary mt-2">
                    Day of month · Glucose in mg/dl
                </div>

                <div className="chart-information mt-4">
                    <i className="bi bi-info-circle" />

                    <small>
                        Days without readings are displayed as
                        gaps. The chart represents recorded
                        measurements only and does not provide
                        medical recommendations.
                    </small>
                </div>

            </div>
        </div>
    );
};

export default MonthlyGlucoseChart;
