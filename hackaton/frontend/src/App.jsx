import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, TrendingUp } from 'lucide-react';
import Dashboard from './components/Dashboard';
import ApplicationForm from './components/ApplicationForm';

function Sidebar() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <TrendingUp style={{ color: 'var(--accent-primary)' }} />
        <span>Aura Credit</span>
      </div>
      <div className="nav-links">
        <Link to="/" className={`nav-link ${isActive('/')}`}>
          <LayoutDashboard size={20} />
          Dashboard
        </Link>
        <Link to="/apply" className={`nav-link ${isActive('/apply')}`}>
          <FileText size={20} />
          New Application
        </Link>
      </div>
    </div>
  );
}

function App() {
  const [applications, setApplications] = useState([]);

  const addApplication = (app) => {
    setApplications([app, ...applications]);
  };

  return (
    <BrowserRouter>
      <div className="app-container">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard applications={applications} />} />
            <Route path="/apply" element={<ApplicationForm onAdd={addApplication} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
