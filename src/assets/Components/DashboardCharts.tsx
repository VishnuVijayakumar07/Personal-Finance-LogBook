import { useEffect, useState } from "react";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from "chart.js";
import { Line, Pie } from "react-chartjs-2";
import DashboardServices from "./DashboardServices";
import "./Dashboard.css";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

interface DashboardItem {
    id: string;
    Name: string;
    type: string;
    amount: number;
    date: string;
}

interface DashboardChartsProps {
    userId: string;
    onRefreshReady?: (refreshFn: () => Promise<void>) => void;
}

function DashboardCharts({ userId, onRefreshReady }: DashboardChartsProps) {
    const [dashboardData, setDashboardDatas] = useState<DashboardItem[]>([]);

    const getDashboardData = async (): Promise<void> => {
        if (!userId) return;
        const data = await DashboardServices.getAllDashboardData(userId);
        setDashboardDatas(data.docs.map((doc) => ({ ...doc.data(), id: doc.id } as DashboardItem)));
    };

    useEffect(() => {
        if (onRefreshReady) {
            onRefreshReady(getDashboardData);
        }
    }, [onRefreshReady]);

    useEffect(() => {
        if (userId) {
            getDashboardData();
        }
    }, [userId]);

    // Process data for line chart - group by date
    const processLineChartData = () => {
        const dateMap = new Map<string, { income: number; expense: number }>();

        dashboardData.forEach((item) => {
            const date = item.date;
            if (!dateMap.has(date)) {
                dateMap.set(date, { income: 0, expense: 0 });
            }
            const current = dateMap.get(date)!;
            if (item.type === "income") {
                current.income += item.amount;
            } else {
                current.expense += item.amount;
            }
        });

        // Sort dates
        const sortedDates = Array.from(dateMap.keys()).sort((a, b) => 
            new Date(a).getTime() - new Date(b).getTime()
        );

        const incomeData = sortedDates.map(date => dateMap.get(date)!.income);
        const expenseData = sortedDates.map(date => dateMap.get(date)!.expense);

        return {
            labels: sortedDates.map(date => {
                const d = new Date(date);
                return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
            }),
            incomeData,
            expenseData
        };
    };

    // Process data for pie chart
    const processPieChartData = () => {
        const totalIncome = dashboardData
            .filter((item) => item.type === "income")
            .reduce((sum, item) => sum + item.amount, 0);

        const totalExpenses = dashboardData
            .filter((item) => item.type === "expense")
            .reduce((sum, item) => sum + item.amount, 0);

        return { totalIncome, totalExpenses };
    };

    const lineData = processLineChartData();
    const pieData = processPieChartData();

    // Line Chart Configuration
    const lineChartData = {
        labels: lineData.labels,
        datasets: [
            {
                label: "Income",
                data: lineData.incomeData,
                borderColor: "#4CAF50",
                backgroundColor: "rgba(76, 175, 80, 0.1)",
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointBackgroundColor: "#4CAF50",
                pointBorderColor: "#FFFFFF",
                pointBorderWidth: 2,
            },
            {
                label: "Expenses",
                data: lineData.expenseData,
                borderColor: "#f44336",
                backgroundColor: "rgba(244, 67, 54, 0.1)",
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointRadius: 5,
                pointHoverRadius: 7,
                pointBackgroundColor: "#f44336",
                pointBorderColor: "#FFFFFF",
                pointBorderWidth: 2,
            },
        ],
    };

    const lineChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "top" as const,
                labels: {
                    color: "#000000",
                    font: {
                        size: 14,
                        weight: "600" as const,
                    },
                    padding: 15,
                    usePointStyle: true,
                },
            },
            title: {
                display: true,
                text: "Income vs Expenses Over Time",
                color: "#4CAF50",
                font: {
                    size: 18,
                    weight: "bold" as const,
                },
                padding: {
                    top: 10,
                    bottom: 20,
                },
            },
            tooltip: {
                backgroundColor: "rgba(0, 0, 0, 0.8)",
                titleColor: "#4CAF50",
                bodyColor: "#FFFFFF",
                borderColor: "#4CAF50",
                borderWidth: 1,
                padding: 12,
                displayColors: true,
            },
        },
        scales: {
            x: {
                ticks: {
                    color: "#000000",
                    font: {
                        size: 11,
                    },
                },
                grid: {
                    color: "rgba(76, 175, 80, 0.2)",
                },
            },
            y: {
                ticks: {
                    color: "#000000",
                    font: {
                        size: 11,
                    },
                    callback: function(value: any) {
                        return "$" + value.toFixed(2);
                    },
                },
                grid: {
                    color: "rgba(76, 175, 80, 0.2)",
                },
            },
        },
    };

    // Pie Chart Configuration
    const pieChartData = {
        labels: ["Income", "Expenses"],
        datasets: [
            {
                label: "Amount",
                data: [pieData.totalIncome, pieData.totalExpenses],
                backgroundColor: [
                    "rgba(76, 175, 80, 0.8)",
                    "rgba(244, 67, 54, 0.8)",
                ],
                borderColor: [
                    "#4CAF50",
                    "#f44336",
                ],
                borderWidth: 3,
                hoverBackgroundColor: [
                    "rgba(76, 175, 80, 1)",
                    "rgba(244, 67, 54, 1)",
                ],
                hoverBorderColor: [
                    "#FFFFFF",
                    "#FFFFFF",
                ],
                hoverBorderWidth: 2,
            },
        ],
    };

    const pieChartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: "bottom" as const,
                labels: {
                    color: "#000000",
                    font: {
                        size: 14,
                        weight: "600" as const,
                    },
                    padding: 20,
                    usePointStyle: true,
                },
            },
            title: {
                display: true,
                text: "Income vs Expenses Distribution",
                color: "#4CAF50",
                font: {
                    size: 18,
                    weight: "bold" as const,
                },
                padding: {
                    top: 10,
                    bottom: 20,
                },
            },
            tooltip: {
                backgroundColor: "rgba(0, 0, 0, 0.8)",
                titleColor: "#4CAF50",
                bodyColor: "#FFFFFF",
                borderColor: "#4CAF50",
                borderWidth: 1,
                padding: 12,
                callbacks: {
                    label: function(context: any) {
                        const label = context.label || "";
                        const value = context.parsed || 0;
                        const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
                        const percentage = ((value / total) * 100).toFixed(1);
                        return `${label}: $${value.toFixed(2)} (${percentage}%)`;
                    },
                },
            },
        },
    };

    if (dashboardData.length === 0) {
        return (
            <div className="dashboard-form-container">
                <h2 className="dashboard-title">Charts</h2>
                <div style={{ textAlign: "center", padding: "40px", color: "#000000" }}>
                    No transaction data available. Add transactions to see charts.
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-form-container">
            <h2 className="dashboard-title">Transaction Charts</h2>
            
            <div className="dashboard-charts-container">
                {/* Line Chart */}
                <div className="dashboard-chart-wrapper">
                    <div className="dashboard-chart-container">
                        <Line data={lineChartData} options={lineChartOptions} />
                    </div>
                </div>

                {/* Pie Chart */}
                <div className="dashboard-chart-wrapper">
                    <div className="dashboard-chart-container">
                        <Pie data={pieChartData} options={pieChartOptions} />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DashboardCharts;

