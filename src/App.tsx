import { useNavigate } from 'react-router-dom';
import './App.css';
import React from 'react';
import logo from '../public/images/personalfinancelogbook.png';
import bg from '../public/images/personalfinancelogbook_bg.gif';


const App: React.FC = () => {
  const navigate = useNavigate();

  const handleLoginClick = (): void => {
    navigate('/registraction');
  };

  return (
    <div className="app-container">
      <div className="background-image" style={{ backgroundImage: `url(${bg})` }}></div>

      <div className="content-wrapper">
        <div className="gold-container">
          <div className="logo-container">
            <img src={logo} alt='logo' className="logo" />
          </div>
          <h1>Personal Finance Logbook</h1>
          <div className="about-project">
            <p className="about-text">
              Track your income and expenses with ease. Manage your personal finances, 
              view detailed charts, and generate reports to stay on top of your financial goals.
            </p>
          </div>
          <button className="gold-login-button" onClick={handleLoginClick}>
            Login
          </button>
        </div>
      </div>
    </div>
  )
}

export default App