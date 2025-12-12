// Staff Dashboard - Mobile-First Simple Interface
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './StaffDashboard.css';

const StaffDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleStatusUpdate = (status) => {
    alert(`Status updated to: ${status}`);
    // In real app, this would call backend API
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="staff-dashboard">
      {/* Header */}
      <div className="staff-header">
        <h1 className="staff-title">Al Manar Operations</h1>
        <p className="staff-subtitle">{user?.name}</p>
        <button className="btn btn-secondary" onClick={handleLogout}>
          Logout
        </button>
      </div>

      {/* Big Action Buttons */}
      <div className="staff-content">
        <h2 className="staff-section-title">Update Status</h2>
        
        <div className="big-buttons-grid">
          <button 
            className="big-action-btn arrived"
            onClick={() => handleStatusUpdate('Arrived at Airport')}
          >
            <div className="btn-icon">✈️</div>
            <div className="btn-label">Arrived at Airport</div>
          </button>

          <button 
            className="big-action-btn picked-up"
            onClick={() => handleStatusUpdate('Picked Up')}
          >
            <div className="btn-icon">🚐</div>
            <div className="btn-label">Picked Up</div>
          </button>

          <button 
            className="big-action-btn hotel-checkin"
            onClick={() => handleStatusUpdate('Hotel Check-In')}
          >
            <div className="btn-icon">🏨</div>
            <div className="btn-label">Hotel Check-In</div>
          </button>

          <button 
            className="big-action-btn departure"
            onClick={() => handleStatusUpdate('Departure Ready')}
          >
            <div className="btn-icon">🛫</div>
            <div className="btn-label">Departure Ready</div>
          </button>

          <button 
            className="big-action-btn issue"
            onClick={() => handleStatusUpdate('Report Issue')}
          >
            <div className="btn-icon">⚠️</div>
            <div className="btn-label">Report Issue</div>
          </button>

          <button 
            className="big-action-btn completed"
            onClick={() => handleStatusUpdate('Completed')}
          >
            <div className="btn-icon">✅</div>
            <div className="btn-label">Task Completed</div>
          </button>
        </div>

        {/* Current Assignment */}
        <div className="current-assignment">
          <h3 className="assignment-title">Current Assignment</h3>
          <div className="assignment-card">
            <div className="assignment-detail">
              <span className="label">Group:</span>
              <span className="value">Al-Falah Umrah Group</span>
            </div>
            <div className="assignment-detail">
              <span className="label">Location:</span>
              <span className="value">Madinah Airport</span>
            </div>
            <div className="assignment-detail">
              <span className="label">Time:</span>
              <span className="value">14:30 - Today</span>
            </div>
            <div className="assignment-detail">
              <span className="label">Passengers:</span>
              <span className="value">45 people</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffDashboard;
