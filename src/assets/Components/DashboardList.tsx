import { useEffect, useState } from "react";
import DashboardServices from "./DashboardServices";
import "./Dashboard.css";
import PDFGenerator from "./PDFGenerator";

interface DashboardItem {
    id: string;
    Name: string;
    type: string;
    amount: number;
    date: string;
}

interface DashboardListProps {
    userId: string;
    onEdit: (id: string) => void;
    onRefreshReady?: (refreshFn: () => Promise<void>) => void;
}

function DashboardList({ userId, onEdit, onRefreshReady }: DashboardListProps) {

    const [dashboardData, setDashboardDatas] = useState<DashboardItem[]>([]);
    const [searchTerm, setSearchTerm] = useState<string>("");

    const getDashboardData = async (): Promise<void> => {
        if (!userId) return;
        const data = await DashboardServices.getAllDashboardData(userId);
        console.log(data.docs);
        setDashboardDatas(data.docs.map((doc) => ({ ...doc.data(), id: doc.id } as DashboardItem)));
    };

    const deleteDashboardDataById = async (id: string): Promise<void> => {
        // Verify the transaction belongs to the current user before deleting
        const transaction = dashboardData.find(item => item.id === id);
        if (transaction) {
            await DashboardServices.deleteDashboardDataById(id);
            getDashboardData();
        }
    };

    // Filter transactions based on search term (case-insensitive)
    const filteredData = dashboardData.filter((item) =>
        item.Name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Calculate totals for income and expenses
    const totalIncome = filteredData
        .filter((item) => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const totalExpenses = filteredData
        .filter((item) => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = totalIncome - totalExpenses;
    const isIncomeHigher = totalIncome > totalExpenses;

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

    return (
        <div className="dashboard-form-container">
            <h2 className="dashboard-title">Transaction List</h2>

            <div className="dashboard-search-container">
                <input
                    type="text"
                    className="dashboard-search-input"
                    placeholder="Search transaction name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <PDFGenerator 
                    transactions={searchTerm ? filteredData : dashboardData}
                    searchTerm={searchTerm}
                />
            </div>

            {/* Summary Box */}
            <div className={`dashboard-summary-box ${isIncomeHigher ? 'income-higher' : 'expense-higher'}`}>
                <div className="dashboard-summary-content">
                    <div className="dashboard-summary-item">
                        <span className="dashboard-summary-label">Total Income:</span>
                        <span className="dashboard-summary-value income-value"> ₹{totalIncome.toFixed(2)}</span>
                    </div>
                    <div className="dashboard-summary-item">
                        <span className="dashboard-summary-label">Total Expenses:</span>
                        <span className="dashboard-summary-value expense-value"> ₹{totalExpenses.toFixed(2)}</span>
                    </div>
                    <div className="dashboard-summary-item">
                        <span className="dashboard-summary-label">Balance:</span>
                        <span className={`dashboard-summary-value balance-value ${isIncomeHigher ? 'positive' : 'negative'}`}>
                             ₹{balance.toFixed(2)}
                        </span>
                    </div>
                </div>
            </div>

            <div className="dashboard-table-wrapper">
                <table className="dashboard-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Transaction Name</th>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Date</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>
                    {filteredData.length > 0 ? (
                        filteredData.map((doc, index) => {
                            return (
                                <tr key={doc.id}>
                                    <td>{index + 1}</td>
                                    <td>{doc.Name}</td>
                                    <td>{doc.type === "income" ? "Income" : "Expense"}</td>
                                    <td>{doc.amount}</td>
                                    <td>{doc.date}</td>
                                    <td>
                                        <button className="dashboard-action-button" onClick={() => onEdit(doc.id)}>Edit</button>
                                        <button className="dashboard-action-button2" onClick={() => deleteDashboardDataById(doc.id)}>Delete</button>
                                    </td>
                                </tr>
                            );
                        })
                    ) : (
                        <tr>
                            <td colSpan={6} style={{ textAlign: 'center', padding: '20px', color: '#FFFFFF' }}>
                                {searchTerm ? `No transactions found matching "${searchTerm}"` : 'No transactions found'}
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
            </div>
        </div>
    );
}

export default DashboardList;
