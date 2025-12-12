// Admin Dashboard - God View
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './GroupLeaderDashboard.css';

const AdminDashboard = () => {
  const [allGroups, setAllGroups] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalCost, setTotalCost] = useState(0);
  const [totalProfit, setTotalProfit] = useState(0);
  const [totalPax, setTotalPax] = useState(0);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    // Load all groups from localStorage
    const loadedGroups = [];
    let revenue = 0;
    let cost = 0;
    let pax = 0;

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('group_')) {
        const group = JSON.parse(localStorage.getItem(key));
        loadedGroups.push(group);

        // Calculate financials
        const passengers = localStorage.getItem(`passengers_${group.id}`);
        const passengerCount = passengers ? JSON.parse(passengers).length : 0;
        
        pax += passengerCount;
        revenue += parseFloat(group.sellingPrice || 0) * passengerCount;
        cost += parseFloat(group.costPerPerson || 0) * passengerCount;
      }
    }

    setAllGroups(loadedGroups);
    setTotalRevenue(revenue);
    setTotalCost(cost);
    setTotalProfit(revenue - cost);
    setTotalPax(pax);
  }, []);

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
            <p className="dashboard-subtitle">Super Admin - God View 👑</p>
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
        {/* Financial Overview */}
        <div className="financial-overview">
          <h2 className="section-heading">💰 Financial Overview</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">💵</div>
              <div className="stat-value">{totalRevenue.toFixed(2)}</div>
              <div className="stat-label">Total Revenue (SAR)</div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">💸</div>
              <div className="stat-value">{totalCost.toFixed(2)}</div>
              <div className="stat-label">Total Cost (SAR)</div>
            </div>

            <div className="stat-card" style={{ borderColor: totalProfit >= 0 ? 'var(--emerald-green)' : '#dc3545' }}>
              <div className="stat-icon">📈</div>
              <div className="stat-value" style={{ color: totalProfit >= 0 ? 'var(--emerald-green)' : '#dc3545' }}>
                {totalProfit.toFixed(2)}
              </div>
              <div className="stat-label">Net Profit (SAR)</div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">📊</div>
              <div className="stat-value">
                {totalCost > 0 ? ((totalProfit / totalCost) * 100).toFixed(1) : 0}%
              </div>
              <div className="stat-label">Profit Margin</div>
            </div>
          </div>
        </div>

        {/* Operational Stats */}
        <div className="operational-section">
          <h2 className="section-heading">📊 Operational Metrics</h2>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📋</div>
              <div className="stat-value">{allGroups.length}</div>
              <div className="stat-label">Active Groups</div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <div className="stat-value">{totalPax}</div>
              <div className="stat-label">Pilgrims in KSA</div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">⭐</div>
              <div className="stat-value">
                {allGroups.filter(g => g.statusLabel === 'VIP').length}
              </div>
              <div className="stat-label">VIP Groups</div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">🕌</div>
              <div className="stat-value">
                {allGroups.filter(g => g.visaType === 'Umrah').length}
              </div>
              <div className="stat-label">Umrah Visas</div>
            </div>
          </div>
        </div>

        {/* Live Operations Feed */}
        <div className="operations-feed">
          <h2 className="section-heading">🔴 Live Operations Feed</h2>
          <div className="luxury-card">
            <div className="feed-list">
              <div className="feed-item">
                <div className="feed-time">Just now</div>
                <div className="feed-message">
                  <strong>Group Al-Falah:</strong> All passengers checked in at Hotel
                </div>
              </div>
              <div className="feed-item">
                <div className="feed-time">5 minutes ago</div>
                <div className="feed-message">
                  <strong>Group Barakah:</strong> Flight SV123 landed at JED
                </div>
              </div>
              <div className="feed-item">
                <div className="feed-time">12 minutes ago</div>
                <div className="feed-message">
                  <strong>Group Noor:</strong> Driver assigned for airport pickup
                </div>
              </div>
              <div className="feed-item">
                <div className="feed-time">28 minutes ago</div>
                <div className="feed-message">
                  <strong>New Group Created:</strong> Al-Khair Umrah Group (45 passengers)
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* All Groups Table */}
        <div className="all-groups-section">
          <h2 className="section-heading">📋 All Groups Overview</h2>
          {allGroups.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No Groups Yet</h3>
              <p>Groups created by leaders will appear here</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="luxury-table">
                <thead>
                  <tr>
                    <th>Group Name</th>
                    <th>Nationality</th>
                    <th>Status</th>
                    <th>Passengers</th>
                    <th>Revenue</th>
                    <th>Profit</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allGroups.map((group) => {
                    const passengers = localStorage.getItem(`passengers_${group.id}`);
                    const passengerCount = passengers ? JSON.parse(passengers).length : 0;
                    const revenue = parseFloat(group.sellingPrice || 0) * passengerCount;
                    const profit = (parseFloat(group.sellingPrice || 0) - parseFloat(group.costPerPerson || 0)) * passengerCount;

                    return (
                      <tr key={group.id}>
                        <td><strong>{group.groupName}</strong></td>
                        <td>{group.nationality}</td>
                        <td>
                          <span className={`badge badge-${group.statusLabel?.toLowerCase()}`}>
                            {group.statusLabel}
                          </span>
                        </td>
                        <td>{passengerCount}</td>
                        <td>{revenue.toFixed(2)} SAR</td>
                        <td style={{ color: profit >= 0 ? 'var(--emerald-green)' : '#dc3545', fontWeight: 700 }}>
                          {profit.toFixed(2)} SAR
                        </td>
                        <td>
                          <button className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem' }}>
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
