import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import { Registraction } from './assets/Components/Registraction.tsx';
import Dashboard from './assets/Components/Dashboard.tsx';
import AuthRoute from './AuthRoute.tsx';


ReactDOM.createRoot(document.getElementById('root')!).render(
  
<React.StrictMode>
  <Router>
    <Routes>
      <Route path='/' element={<App />} />
      <Route path='/registraction' element={<Registraction />} />
      <Route path='/dashboard' element={<AuthRoute><Dashboard /></AuthRoute>} />
      <Route path='*' element={<Navigate to="/" />} />
    </Routes>
  </Router>
</React.StrictMode>
)
