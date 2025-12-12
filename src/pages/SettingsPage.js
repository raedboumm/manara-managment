import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './SettingsPage.css';

const SettingsPage = () => {
  const navigate = useNavigate();
  const [showClearModal, setShowClearModal] = useState(false);
  const [clearOption, setClearOption] = useState('all');
  const [confirmText, setConfirmText] = useState('');

  const getDataCounts = () => {
    const groups = JSON.parse(localStorage.getItem('groups') || '[]');
    let oldGroupsCount = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('group_')) {
        oldGroupsCount++;
      }
    }
    
    return {
      groups: groups.length + oldGroupsCount,
      passengers: JSON.parse(localStorage.getItem('passengers') || '[]').length,
      flights: JSON.parse(localStorage.getItem('flights') || '[]').length,
      hotels: JSON.parse(localStorage.getItem('hotels') || '[]').length,
      activities: JSON.parse(localStorage.getItem('activities') || '[]').length,
      operations: JSON.parse(localStorage.getItem('operations') || '[]').length
    };
  };

  const [counts, setCounts] = useState(getDataCounts());

  const handleClearData = () => {
    if (confirmText !== 'DELETE') {
      alert('Please type DELETE to confirm');
      return;
    }

    switch (clearOption) {
      case 'all':
        // Clear all data except user authentication
        const userEmail = localStorage.getItem('userEmail');
        const userRole = localStorage.getItem('userRole');
        localStorage.clear();
        if (userEmail) localStorage.setItem('userEmail', userEmail);
        if (userRole) localStorage.setItem('userRole', userRole);
        break;
      
      case 'groups':
        // Clear groups and related data
        localStorage.removeItem('groups');
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const key = localStorage.key(i);
          if (key && key.startsWith('group_')) {
            localStorage.removeItem(key);
          }
        }
        localStorage.removeItem('passengers');
        localStorage.removeItem('incompleteProcess');
        break;
      
      case 'operations':
        // Clear operations data (flights, hotels, activities)
        localStorage.removeItem('flights');
        localStorage.removeItem('hotels');
        localStorage.removeItem('activities');
        localStorage.removeItem('operations');
        break;
      
      default:
        break;
    }

    setCounts(getDataCounts());
    setShowClearModal(false);
    setConfirmText('');
    alert('Data cleared successfully!');
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <button className="btn-back" onClick={() => navigate(-1)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
          Back
        </button>
        <div>
          <h1>Settings</h1>
          <p>Manage your application settings and data</p>
        </div>
      </div>

      <div className="settings-content">
        {/* Data Overview */}
        <div className="settings-card">
          <div className="settings-card-header">
            <div className="settings-icon">
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" />
              </svg>
            </div>
            <div>
              <h2>Data Overview</h2>
              <p>Current data stored in your application</p>
            </div>
          </div>

          <div className="data-stats">
            <div className="data-stat-item">
              <div className="data-stat-label">Groups</div>
              <div className="data-stat-value">{counts.groups}</div>
            </div>
            <div className="data-stat-item">
              <div className="data-stat-label">Passengers</div>
              <div className="data-stat-value">{counts.passengers}</div>
            </div>
            <div className="data-stat-item">
              <div className="data-stat-label">Flights</div>
              <div className="data-stat-value">{counts.flights}</div>
            </div>
            <div className="data-stat-item">
              <div className="data-stat-label">Hotels</div>
              <div className="data-stat-value">{counts.hotels}</div>
            </div>
            <div className="data-stat-item">
              <div className="data-stat-label">Activities</div>
              <div className="data-stat-value">{counts.activities}</div>
            </div>
            <div className="data-stat-item">
              <div className="data-stat-label">Operations</div>
              <div className="data-stat-value">{counts.operations}</div>
            </div>
          </div>
        </div>

        {/* Clear Data Section */}
        <div className="settings-card danger-card">
          <div className="settings-card-header">
            <div className="settings-icon danger-icon">
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <div>
              <h2>Clear Data</h2>
              <p>Permanently delete data from your application</p>
            </div>
          </div>

          <div className="danger-zone">
            <div className="warning-box">
              <svg width="20" height="20" fill="none" stroke="#F59E0B" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <strong>Warning:</strong> This action cannot be undone. Please make sure you have backed up any important data.
              </div>
            </div>

            <button 
              className="btn-danger"
              onClick={() => setShowClearModal(true)}
            >
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Clear Data
            </button>
          </div>
        </div>
      </div>

      {/* Clear Data Modal */}
      {showClearModal && (
        <div className="modal-overlay" onClick={() => setShowClearModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Clear Data</h2>
              <button className="modal-close" onClick={() => setShowClearModal(false)}>
                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="modal-body">
              <div className="form-group">
                <label>What would you like to clear?</label>
                <select 
                  value={clearOption} 
                  onChange={(e) => setClearOption(e.target.value)}
                  className="form-control"
                >
                  <option value="all">All Data (Groups, Passengers, Operations)</option>
                  <option value="groups">Groups & Passengers Only</option>
                  <option value="operations">Operations Only (Flights, Hotels, Activities)</option>
                </select>
              </div>

              <div className="clear-details">
                {clearOption === 'all' && (
                  <div className="clear-info">
                    <strong>This will delete:</strong>
                    <ul>
                      <li>All groups ({counts.groups})</li>
                      <li>All passengers ({counts.passengers})</li>
                      <li>All flights ({counts.flights})</li>
                      <li>All hotels ({counts.hotels})</li>
                      <li>All activities ({counts.activities})</li>
                      <li>All operations ({counts.operations})</li>
                      <li>Any incomplete processes</li>
                    </ul>
                    <p className="keep-info">✓ Your login credentials will be preserved</p>
                  </div>
                )}
                {clearOption === 'groups' && (
                  <div className="clear-info">
                    <strong>This will delete:</strong>
                    <ul>
                      <li>All groups ({counts.groups})</li>
                      <li>All passengers ({counts.passengers})</li>
                      <li>Any incomplete processes</li>
                    </ul>
                    <p className="keep-info">✓ Operations data (flights, hotels, activities) will be preserved</p>
                  </div>
                )}
                {clearOption === 'operations' && (
                  <div className="clear-info">
                    <strong>This will delete:</strong>
                    <ul>
                      <li>All flights ({counts.flights})</li>
                      <li>All hotels ({counts.hotels})</li>
                      <li>All activities ({counts.activities})</li>
                      <li>All operations ({counts.operations})</li>
                    </ul>
                    <p className="keep-info">✓ Groups and passengers will be preserved</p>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Type <strong>DELETE</strong> to confirm</label>
                <input
                  type="text"
                  value={confirmText}
                  onChange={(e) => setConfirmText(e.target.value)}
                  placeholder="Type DELETE"
                  className="form-control"
                  autoComplete="off"
                />
              </div>
            </div>

            <div className="modal-footer">
              <button 
                className="btn-secondary" 
                onClick={() => {
                  setShowClearModal(false);
                  setConfirmText('');
                }}
              >
                Cancel
              </button>
              <button 
                className="btn-danger"
                onClick={handleClearData}
                disabled={confirmText !== 'DELETE'}
              >
                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Clear Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
