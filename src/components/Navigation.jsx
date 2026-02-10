import React from 'react';
import 'bootstrap-icons/font/bootstrap-icons.css';
import './Navigation.css';

const Navigation = () => {
  return (
    <nav className="nav-container">
      <div className="nav-left">
        <div className="logo">
          <i className="bi bi-shield-check"></i>
        </div>
        <div className="nav-links">
          <a href="#" className="nav-link">Customer</a>
          <a href="#" className="nav-link">Opportunities</a>
          <a href="#" className="nav-link">Jobs</a>
          <a href="#" className="nav-link">Diary</a>
          <a href="#" className="nav-link">Suppliers</a>
          <a href="#" className="nav-link active">Travaux Management</a>
          <a href="#" className="nav-link">Reporting</a>
        </div>
      </div>
      <div className="nav-right">
        <span className="help-text">
          <i className="bi bi-question-circle"></i> Need help
        </span>
        <div className="divider"></div>
        <button className="icon-btn">
          <i className="bi bi-search"></i>
        </button>
        <button className="icon-btn">
          <i className="bi bi-zoom-in"></i>
        </button>
        <button className="icon-btn">
          <i className="bi bi-grid-3x3"></i>
        </button>
        <button className="icon-btn notification-btn">
          <i className="bi bi-bell"></i>
          <span className="notification-dot"></span>
        </button>
        <div className="user-avatar">BF</div>
      </div>
    </nav>
  );
};

export default Navigation;