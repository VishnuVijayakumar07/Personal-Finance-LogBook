import React, { useState, useRef, useEffect } from "react";
import DashboardServices from "./DashboardServices";
import DashboardList from "./DashboardList";
import DashboardCharts from "./DashboardCharts";
import "./Dashboard.css";
import { getAuth, signOut, onAuthStateChanged } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { FiLogOut } from "react-icons/fi";


function Dashboard() {
  // Get today's date in YYYY-MM-DD format
  const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [Name, setName] = useState("");
  const [type, setType] = useState("income");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(getTodayDate());
  const [message, setMessage] = useState({ error: false, msg: "" });
  const [dashboardDataid, setDashboardDataid] = useState("");
  const [userId, setUserId] = useState<string>("");
  const refreshListRef = useRef<(() => Promise<void>) | null>(null);
  const refreshChartsRef = useRef<(() => Promise<void>) | null>(null);
  const navigate = useNavigate();
  const auth = getAuth();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserId(user.uid);
      } else {
        setUserId("");
      }
    });
    return () => unsubscribe();
  }, [auth]);


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage({ error: false, msg: "" });
    if (Name === "" || type === "" || amount === "" || date === "") {
      setMessage({ error: true, msg: "All fields are required" });
      return;
    }

    const newTransaction = {
      Name,
      type,
      amount: Number(amount),
      date,
    };
    console.log(newTransaction);

    if (!userId) {
      setMessage({ error: true, msg: "User not authenticated" });
      return;
    }

    try {
      if (dashboardDataid !== undefined && dashboardDataid !== "") {
        await DashboardServices.updateDashboardData(dashboardDataid, newTransaction, userId);
        setDashboardDataid("");
        setMessage({ error: false, msg: "Transaction updated successfully" });
      } else {
        await DashboardServices.addDashboardData(newTransaction, userId);
        setMessage({ error: false, msg: "New transaction added successfully" });
      }
      // Refresh the list and charts after add/update
      if (refreshListRef.current) {
        await refreshListRef.current();
      }
      if (refreshChartsRef.current) {
        await refreshChartsRef.current();
      }
    } catch (err) {
      setMessage({ error: true, msg: "Error adding transaction" });
    }
    setAmount("");
    setName("");
    setDate(getTodayDate());
    setType("income");

  }

  const handleEdit = async (id: string) => {
    setMessage({ error: false, msg: "" });
    setDashboardDataid(id);
    try {
      const docSnap = await DashboardServices.getDashboardDataById(id);
      const transactionData = docSnap.data();
      
      // Verify the transaction belongs to the current user
      if (transactionData?.userId !== userId) {
        setMessage({ error: true, msg: "You can only edit your own transactions" });
        return;
      }
      
      setName(transactionData?.Name || "");
      setType(transactionData?.type || "income");
      setAmount(transactionData?.amount.toString() || "");
      setDate(transactionData?.date || "");
    } catch (err) {
      setMessage({ error: true, msg: err instanceof Error ? err.message : "Error loading transaction" });
    }
  }

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  }


  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="dashboard-header-content">
          <div className="dashboard-welcome-section">
            <p className="dashboard-welcome-text">Welcome to</p>
            <h1 className="dashboard-header-title">Personal Finance Logbook site</h1>
          </div>
        </div>
        <button className="dashboard-logout-button" onClick={handleLogout}>
          <FiLogOut /> <span>Logout</span>
        </button>
      </div>
      <div className="coin-rain">
        {Array.from({ length: 30 }).map((_, index) => (
          <div key={index} className="coin"></div>
        ))}
      </div>
      <div className="dashboard-form-container">

        <h2 className="dashboard-title">Transaction</h2>
        <form className="dashboard-form" onSubmit={(e) => handleSubmit(e)} >
          {/* Name */}
          <div className="dashboard-form-group dashboard-form-group-wide">
            <label className="dashboard-form-label">Transaction Name:</label>
            <input
              className="dashboard-form-input"
              type="text"
              required
              value={Name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter Name"
            />
          </div>

          {/* Amount */}
          <div className="dashboard-form-group dashboard-form-group-wide">
            <label className="dashboard-form-label">Amount:</label>
            <input
              className="dashboard-form-input"
              type="number"
              value={amount}
              required
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
            />
          </div>

          {/* Type and Date Row */}
          <div className="dashboard-form-row">
            {/* Type */}
            <div className="dashboard-form-group">
              <label className="dashboard-form-label">Type:</label>
              <select
                className="dashboard-form-select"
                required
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>

            {/* Date */}
            <div className="dashboard-form-group">
              <label className="dashboard-form-label">Date:</label>
              <input
                className="dashboard-form-input"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>
          <button className="dashboard-form-button" type="submit">
            {dashboardDataid ? "Update Transaction" : "Add Transaction"}
          </button>
        </form>
<br></br>
        {message.msg && (
          <div className={`dashboard-message ${message.error ? 'error' : ''}`}>
            {message.msg}
          </div>
        )}
      </div >

      <DashboardCharts
        userId={userId}
        onRefreshReady={(refreshFn) => {
          refreshChartsRef.current = refreshFn;
        }}
      />

      <DashboardList
        userId={userId}
        onEdit={handleEdit}
        onRefreshReady={(refreshFn) => {
          refreshListRef.current = refreshFn;
        }}
      />
    </div>

  );
}

export default Dashboard;
