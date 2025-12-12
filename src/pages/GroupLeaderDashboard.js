// Group Leader Dashboard
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './GroupLeaderDashboard.css';

const GroupLeaderDashboard = () => {
  const [groups, setGroups] = useState([]);
  const [groupContacts, setGroupContacts] = useState({
    madinahAirportNumber: '',
    madinahAirport: '',
    makkahAirportNumber: '',
    makkahAirport: '',
    madinahRepresentativeNumber: '',
    madinahRepresentative: '',
    makkahRepresentativeNumber: '',
    makkahRepresentative: '',
    operationHeadNumber: '',
    operationHead: ''
  });
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Load groups from localStorage
  useEffect(() => {
    const loadedGroups = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('group_')) {
        const group = JSON.parse(localStorage.getItem(key));
        loadedGroups.push(group);
      }
    }
    setGroups(loadedGroups);
  }, []);

  // Load contacts from localStorage
  useEffect(() => {
    const storedContacts = localStorage.getItem('dashboard_contacts');
    if (storedContacts) {
      setGroupContacts(JSON.parse(storedContacts));
    }
  }, []);

  const handleContactChange = (field, value) => {
    setGroupContacts(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const saveContacts = () => {
    localStorage.setItem('dashboard_contacts', JSON.stringify(groupContacts));
    alert('Contact information saved successfully!');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-page pattern-background">
      {/* Header */}
      <header className="dashboard-header">
        <div className="container flex-between">
          <div>
            <h1 className="dashboard-title">Al Manar Management</h1>
            <p className="dashboard-subtitle">Group Leader Dashboard</p>
          </div>
          <div className="header-actions">
            <span className="user-name">👤 {user?.name}</span>
            <button className="btn btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="container dashboard-content">
        {/* Quick Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div className="stat-value">{groups.length}</div>
            <div className="stat-label">Total Groups</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-value">
              {groups.reduce((total, group) => {
                const passengers = localStorage.getItem(`passengers_${group.id}`);
                return total + (passengers ? JSON.parse(passengers).length : 0);
              }, 0)}
            </div>
            <div className="stat-label">Total Passengers</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">✈️</div>
            <div className="stat-value">
              {groups.reduce((total, group) => {
                const flights = localStorage.getItem(`flights_${group.id}`);
                return total + (flights ? JSON.parse(flights).length : 0);
              }, 0)}
            </div>
            <div className="stat-label">Total Flights</div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🏨</div>
            <div className="stat-value">
              {groups.reduce((total, group) => {
                const accommodations = localStorage.getItem(`accommodations_${group.id}`);
                return total + (accommodations ? JSON.parse(accommodations).length : 0);
              }, 0)}
            </div>
            <div className="stat-label">Hotel Bookings</div>
          </div>
        </div>

        {/* Contact Information Section */}
        <div className="group-contacts-section">
          <h2 className="section-heading">Contact Information</h2>
          <div className="group-contacts-grid">
            <div className="contact-item">
              <label>
                <span className="contact-number">1</span>
                <i className="bi bi-airplane"></i>
                Madinah Airport Staff
              </label>
              <input
                type="text"
                value={groupContacts.madinahAirport}
                onChange={(e) => handleContactChange('madinahAirport', e.target.value)}
                placeholder="Staff name"
              />
              <input
                type="text"
                value={groupContacts.madinahAirportNumber}
                onChange={(e) => handleContactChange('madinahAirportNumber', e.target.value)}
                placeholder="Staff number"
              />
            </div>
            <div className="contact-item">
              <label>
                <span className="contact-number">2</span>
                <i className="bi bi-airplane"></i>
                Makkah Airport Staff
              </label>
              <input
                type="text"
                value={groupContacts.makkahAirport}
                onChange={(e) => handleContactChange('makkahAirport', e.target.value)}
                placeholder="Staff name"
              />
              <input
                type="text"
                value={groupContacts.makkahAirportNumber}
                onChange={(e) => handleContactChange('makkahAirportNumber', e.target.value)}
                placeholder="Staff number"
              />
            </div>
            <div className="contact-item">
              <label>
                <span className="contact-number">3</span>
                <i className="bi bi-person-badge"></i>
                Madinah Representative
              </label>
              <input
                type="text"
                value={groupContacts.madinahRepresentative}
                onChange={(e) => handleContactChange('madinahRepresentative', e.target.value)}
                placeholder="Representative name"
              />
              <input
                type="text"
                value={groupContacts.madinahRepresentativeNumber}
                onChange={(e) => handleContactChange('madinahRepresentativeNumber', e.target.value)}
                placeholder="Phone number"
              />
            </div>
            <div className="contact-item">
              <label>
                <span className="contact-number">4</span>
                <i className="bi bi-person-badge"></i>
                Makkah Representative
              </label>
              <input
                type="text"
                value={groupContacts.makkahRepresentative}
                onChange={(e) => handleContactChange('makkahRepresentative', e.target.value)}
                placeholder="Representative name"
              />
              <input
                type="text"
                value={groupContacts.makkahRepresentativeNumber}
                onChange={(e) => handleContactChange('makkahRepresentativeNumber', e.target.value)}
                placeholder="Phone number"
              />
            </div>
            <div className="contact-item full-width">
              <label>
                <span className="contact-number">5</span>
                <i className="bi bi-person-gear"></i>
                Operation Head
              </label>
              <input
                type="text"
                value={groupContacts.operationHead}
                onChange={(e) => handleContactChange('operationHead', e.target.value)}
                placeholder="Operation head name"
              />
              <input
                type="text"
                value={groupContacts.operationHeadNumber}
                onChange={(e) => handleContactChange('operationHeadNumber', e.target.value)}
                placeholder="Phone number"
              />
            </div>
          </div>
          
          <div className="contacts-actions">
            <button className="btn btn-primary" onClick={saveContacts}>
              <i className="bi bi-check-circle"></i>
              Save Contact Information
            </button>
          </div>
        </div>

        {/* Create New Group Button */}
        <div className="action-section">
          <button 
            className="btn btn-primary btn-large"
            onClick={() => navigate('/create-group')}
          >
            + Create New Group
          </button>
        </div>

        {/* Groups List */}
        <div className="groups-section">
          <h2 className="section-heading">My Groups</h2>
          
          {groups.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No Groups Yet</h3>
              <p>Create your first group to start managing Umrah pilgrimages</p>
              <button 
                className="btn btn-gold"
                onClick={() => navigate('/create-group')}
              >
                Create Your First Group
              </button>
            </div>
          ) : (
            <div className="groups-grid">
              {groups.map((group) => {
                const passengers = localStorage.getItem(`passengers_${group.id}`);
                const passengerCount = passengers ? JSON.parse(passengers).length : 0;
                const profit = (parseFloat(group.sellingPrice) - parseFloat(group.costPerPerson)) * passengerCount;

                return (
                  <div key={group.id} className="group-card luxury-card">
                    <div className="group-card-header">
                      <h3 className="group-name">{group.groupName}</h3>
                      <span className={`badge badge-${group.statusLabel.toLowerCase()}`}>
                        {group.statusLabel}
                      </span>
                    </div>

                    <div className="group-details">
                      <div className="detail-row">
                        <span className="detail-label">Nationality:</span>
                        <span className="detail-value">{group.nationality}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Visa Type:</span>
                        <span className="detail-value">{group.visaType}</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Passengers:</span>
                        <span className="detail-value">{passengerCount} people</span>
                      </div>
                      <div className="detail-row">
                        <span className="detail-label">Expected Profit:</span>
                        <span className="detail-value text-gold">
                          {profit.toFixed(2)} SAR
                        </span>
                      </div>
                    </div>

                    <div className="group-actions">
                      <button className="btn btn-secondary">View Details</button>
                      <button className="btn btn-primary">Manage</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GroupLeaderDashboard;
