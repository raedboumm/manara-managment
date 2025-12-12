import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalGroups: 0,
    totalPassengers: 0,
    totalFlights: 0,
    totalHotels: 0
  });
  const [incompleteProcess, setIncompleteProcess] = useState(null);
  const [recentProcesses, setRecentProcesses] = useState([]);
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

  useEffect(() => {
    loadStats();
    checkIncompleteProcess();
    loadRecentProcesses();
    loadContacts();
  }, []);

  const loadContacts = () => {
    const storedContacts = localStorage.getItem('dashboard_contacts');
    if (storedContacts) {
      setGroupContacts(JSON.parse(storedContacts));
    }
  };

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

  const checkIncompleteProcess = () => {
    const savedProcess = localStorage.getItem('incompleteProcess');
    if (savedProcess) {
      const { data, step } = JSON.parse(savedProcess);
      setIncompleteProcess({ data, step });
    }
  };

  const loadRecentProcesses = () => {
    // Load from both storage formats
    const groupsArray = JSON.parse(localStorage.getItem('groups') || '[]');
    const allGroups = [...groupsArray];

    // Load from individual keys as well
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('group_')) {
        const group = JSON.parse(localStorage.getItem(key) || '{}');
        // Check if not already in array (by id)
        if (!allGroups.some(g => g.id === group.id)) {
          allGroups.push(group);
        }
      }
    }

    // Sort by createdAt (most recent first) and take last 5
    const sorted = allGroups
      .filter(g => g.createdAt) // Only groups with createdAt
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5);

    setRecentProcesses(sorted);
  };

  const loadStats = () => {
    // Count groups (stored as group_*)
    let groupCount = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('group_')) {
        groupCount++;
      }
    }

    // Count passengers
    const passengers = JSON.parse(localStorage.getItem('passengers') || '[]');
    
    // Count flights
    const flights = JSON.parse(localStorage.getItem('flights') || '[]');
    
    // Count hotels
    const hotels = JSON.parse(localStorage.getItem('hotels') || '[]');

    setStats({
      totalGroups: groupCount,
      totalPassengers: passengers.length,
      totalFlights: flights.length,
      totalHotels: hotels.length
    });
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <p>Welcome back, {user?.email}</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </div>
          <div className="stat-info">
            <h3>Total Groups</h3>
            <p className="stat-number">{stats.totalGroups}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>
          <div className="stat-info">
            <h3>Total Passengers</h3>
            <p className="stat-number">{stats.totalPassengers}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"></path>
            </svg>
          </div>
          <div className="stat-info">
            <h3>Total Flights</h3>
            <p className="stat-number">{stats.totalFlights}</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
          </div>
          <div className="stat-info">
            <h3>Total Hotels</h3>
            <p className="stat-number">{stats.totalHotels}</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        {/* Incomplete Process Alert */}
        {incompleteProcess && (
          <div style={{
            padding: '1.5rem',
            background: 'linear-gradient(135deg, rgba(173, 140, 82, 0.1), rgba(201, 169, 110, 0.1))',
            border: '2px solid rgba(173, 140, 82, 0.3)',
            borderRadius: '12px',
            marginBottom: '2rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1.5rem'
          }}>
            <div style={{ 
              width: '60px', 
              height: '60px', 
              background: 'linear-gradient(135deg, #AD8C52, #C9A96E)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}>
              <svg width="32" height="32" fill="white" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1.25rem', fontWeight: 700, color: '#AD8C52' }}>
                You have an incomplete process
              </h3>
              <p style={{ margin: 0, fontSize: '0.875rem', color: '#6B7280' }}>
                Group: <strong>{incompleteProcess.data?.group?.name || 'Unnamed Group'}</strong> • 
                Step {incompleteProcess.step} of 5
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button 
                onClick={() => window.location.href = '/create-process'}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: 'linear-gradient(135deg, #AD8C52, #C9A96E)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
              >
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Resume Process
              </button>
              <button 
                onClick={() => {
                  if (window.confirm('Are you sure you want to dismiss this process? All progress will be lost.')) {
                    localStorage.removeItem('incompleteProcess');
                    setIncompleteProcess(null);
                  }
                }}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: 'transparent',
                  color: '#6B7280',
                  border: '2px solid #D1D5DB',
                  borderRadius: '8px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.borderColor = '#DC2626';
                  e.currentTarget.style.color = '#DC2626';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = '#D1D5DB';
                  e.currentTarget.style.color = '#6B7280';
                }}
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        <div className="quick-actions">
          <div className="action-card create-process-card" onClick={() => window.location.href = '/create-process'}>
            <div className="action-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="16"></line>
                <line x1="8" y1="12" x2="16" y2="12"></line>
              </svg>
            </div>
            <h3>Create New Process</h3>
            <p style={{color:'white'}}>Start a complete journey: Group → Passengers → Flights → Hotels → Activities</p>
            <div className="action-button">
              <span>Get Started</span>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </div>
          </div>
        </div>

        {/* Recent Processes */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ margin: 0 }}>Recent Processes</h2>
            {recentProcesses.length > 0 && (
              <button 
                onClick={() => window.location.href = '/groups'}
                style={{
                  padding: '0.5rem 1rem',
                  background: 'transparent',
                  color: '#AD8C52',
                  border: '1px solid #AD8C52',
                  borderRadius: '6px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = 'rgba(173, 140, 82, 0.1)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                View All
              </button>
            )}
          </div>

          {recentProcesses.length === 0 ? (
            <p className="empty-state">No processes created yet</p>
          ) : (
            <div style={{ display: 'grid', gap: '1rem' }}>
              {recentProcesses.map((process) => (
                <div
                  key={process.id}
                  style={{
                    padding: '1.25rem',
                    background: 'rgba(173, 140, 82, 0.05)',
                    border: '2px solid rgba(173, 140, 82, 0.15)',
                    borderRadius: '10px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(173, 140, 82, 0.15)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                  onClick={() => {
                    // Load the saved process data for editing
                    localStorage.setItem('incompleteProcess', JSON.stringify({
                      data: process.processData || {
                        group: {
                          name: process.name || process.groupName,
                          groupName: process.name || process.groupName,
                          nationality: process.nationality,
                          visaType: process.visaType,
                          status: process.status || process.statusLabel,
                          cost: process.cost || process.costPerPerson,
                          costPerPerson: process.cost || process.costPerPerson,
                          sellingPrice: process.sellingPrice,
                          profit: process.profit
                        },
                        passengers: process.passengers || [],
                        flights: process.processData?.flights || {},
                        accommodations: process.processData?.accommodations || {}
                      },
                      step: 1,
                      editing: true,
                      groupId: process.id
                    }));
                    window.location.href = '/create-process';
                  }}
                >
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                      <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#1F2937' }}>
                        {process.name || process.groupName || 'Unnamed Group'}
                      </h3>
                      <span style={{
                        padding: '0.25rem 0.75rem',
                        background: process.status === 'Active' || process.statusLabel === 'Active' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(173, 140, 82, 0.1)',
                        color: process.status === 'Active' || process.statusLabel === 'Active' ? '#16A34A' : '#AD8C52',
                        borderRadius: '12px',
                        fontSize: '0.75rem',
                        fontWeight: 600
                      }}>
                        {process.status || process.statusLabel || 'Unknown'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '2rem', fontSize: '0.875rem', color: '#6B7280' }}>
                      <div>
                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ display: 'inline', marginRight: '0.25rem', verticalAlign: 'text-bottom' }}>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <strong>{process.passengers?.length || 0}</strong> passengers
                      </div>
                      <div>
                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ display: 'inline', marginRight: '0.25rem', verticalAlign: 'text-bottom' }}>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {new Date(process.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                      <div>
                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ display: 'inline', marginRight: '0.25rem', verticalAlign: 'text-bottom' }}>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        ${process.cost || process.costPerPerson || 0} per person
                      </div>
                    </div>
                  </div>
                  <div>
                    <svg width="24" height="24" fill="none" stroke="#AD8C52" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Contact Information Section */}
        <div className="card" style={{ marginTop: '2rem' }}>
          <h2 style={{ margin: '0 0 1.5rem 0', color: '#8B7042', fontSize: '1.5rem', fontWeight: 700 }}>Contact Information</h2>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', 
            gap: '1.5rem',
            marginBottom: '2rem'
          }}>
            <div style={{
              background: '#FEF3E2',
              border: '2px solid #F4D9A8',
              borderRadius: '16px',
              padding: '1.75rem',
              transition: 'all 0.3s ease'
            }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                fontWeight: 600,
                color: '#8B7042',
                marginBottom: '1.25rem',
                fontSize: '1rem'
              }}>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '32px',
                  height: '32px',
                  background: 'linear-gradient(135deg, #8B7042, #C9A96E)',
                  color: '#fff',
                  borderRadius: '50%',
                  fontSize: '0.875rem',
                  fontWeight: 700
                }}>1</span>
                <i className="bi bi-airplane" style={{ color: '#AD8C52', fontSize: '28px' }}></i>
                Madinah Airport Staff
              </label>
              <input
                type="text"
                value={groupContacts.madinahAirport}
                onChange={(e) => handleContactChange('madinahAirport', e.target.value)}
                placeholder="Staff name"
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem',
                  border: '2px solid #F4D9A8',
                  borderRadius: '10px',
                  background: '#fff',
                  fontSize: '0.95rem',
                  marginBottom: '1rem',
                  color: '#333'
                }}
              />
              <input
                type="text"
                value={groupContacts.madinahAirportNumber}
                onChange={(e) => handleContactChange('madinahAirportNumber', e.target.value)}
                placeholder="Staff number"
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem',
                  border: '2px solid #F4D9A8',
                  borderRadius: '10px',
                  background: '#fff',
                  fontSize: '0.95rem',
                  color: '#333'
                }}
              />
            </div>

            <div style={{
              background: '#FEF3E2',
              border: '2px solid #F4D9A8',
              borderRadius: '16px',
              padding: '1.75rem',
              transition: 'all 0.3s ease'
            }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                fontWeight: 600,
                color: '#8B7042',
                marginBottom: '1.25rem',
                fontSize: '1rem'
              }}>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '32px',
                  height: '32px',
                  background: 'linear-gradient(135deg, #8B7042, #C9A96E)',
                  color: '#fff',
                  borderRadius: '50%',
                  fontSize: '0.875rem',
                  fontWeight: 700
                }}>2</span>
                <i className="bi bi-airplane" style={{ color: '#AD8C52', fontSize: '28px' }}></i>
                Makkah Airport Staff
              </label>
              <input
                type="text"
                value={groupContacts.makkahAirport}
                onChange={(e) => handleContactChange('makkahAirport', e.target.value)}
                placeholder="Staff name"
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem',
                  border: '2px solid #F4D9A8',
                  borderRadius: '10px',
                  background: '#fff',
                  fontSize: '0.95rem',
                  marginBottom: '1rem',
                  color: '#333'
                }}
              />
              <input
                type="text"
                value={groupContacts.makkahAirportNumber}
                onChange={(e) => handleContactChange('makkahAirportNumber', e.target.value)}
                placeholder="Staff number"
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem',
                  border: '2px solid #F4D9A8',
                  borderRadius: '10px',
                  background: '#fff',
                  fontSize: '0.95rem',
                  color: '#333'
                }}
              />
            </div>

            <div style={{
              background: '#FEF3E2',
              border: '2px solid #F4D9A8',
              borderRadius: '16px',
              padding: '1.75rem',
              transition: 'all 0.3s ease'
            }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                fontWeight: 600,
                color: '#8B7042',
                marginBottom: '1.25rem',
                fontSize: '1rem'
              }}>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '32px',
                  height: '32px',
                  background: 'linear-gradient(135deg, #8B7042, #C9A96E)',
                  color: '#fff',
                  borderRadius: '50%',
                  fontSize: '0.875rem',
                  fontWeight: 700
                }}>3</span>
                <i className="bi bi-person-badge" style={{ color: '#AD8C52', fontSize: '28px' }}></i>
                Madinah Representative
              </label>
              <input
                type="text"
                value={groupContacts.madinahRepresentative}
                onChange={(e) => handleContactChange('madinahRepresentative', e.target.value)}
                placeholder="Representative name"
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem',
                  border: '2px solid #F4D9A8',
                  borderRadius: '10px',
                  background: '#fff',
                  fontSize: '0.95rem',
                  marginBottom: '1rem',
                  color: '#333'
                }}
              />
              <input
                type="text"
                value={groupContacts.madinahRepresentativeNumber}
                onChange={(e) => handleContactChange('madinahRepresentativeNumber', e.target.value)}
                placeholder="Phone number"
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem',
                  border: '2px solid #F4D9A8',
                  borderRadius: '10px',
                  background: '#fff',
                  fontSize: '0.95rem',
                  color: '#333'
                }}
              />
            </div>

            <div style={{
              background: '#FEF3E2',
              border: '2px solid #F4D9A8',
              borderRadius: '16px',
              padding: '1.75rem',
              transition: 'all 0.3s ease'
            }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                fontWeight: 600,
                color: '#8B7042',
                marginBottom: '1.25rem',
                fontSize: '1rem'
              }}>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '32px',
                  height: '32px',
                  background: 'linear-gradient(135deg, #8B7042, #C9A96E)',
                  color: '#fff',
                  borderRadius: '50%',
                  fontSize: '0.875rem',
                  fontWeight: 700
                }}>4</span>
                <i className="bi bi-person-badge" style={{ color: '#AD8C52', fontSize: '28px' }}></i>
                Makkah Representative
              </label>
              <input
                type="text"
                value={groupContacts.makkahRepresentative}
                onChange={(e) => handleContactChange('makkahRepresentative', e.target.value)}
                placeholder="Representative name"
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem',
                  border: '2px solid #F4D9A8',
                  borderRadius: '10px',
                  background: '#fff',
                  fontSize: '0.95rem',
                  marginBottom: '1rem',
                  color: '#333'
                }}
              />
              <input
                type="text"
                value={groupContacts.makkahRepresentativeNumber}
                onChange={(e) => handleContactChange('makkahRepresentativeNumber', e.target.value)}
                placeholder="Phone number"
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem',
                  border: '2px solid #F4D9A8',
                  borderRadius: '10px',
                  background: '#fff',
                  fontSize: '0.95rem',
                  color: '#333'
                }}
              />
            </div>

            <div style={{
              background: 'linear-gradient(135deg, #FEF3E2 0%, #F4E5C9 100%)',
              border: '2px solid #F4D9A8',
              borderRadius: '16px',
              padding: '1.75rem',
              gridColumn: 'span 2',
              transition: 'all 0.3s ease'
            }}>
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                fontWeight: 600,
                color: '#8B7042',
                marginBottom: '1.25rem',
                fontSize: '1rem'
              }}>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '32px',
                  height: '32px',
                  background: 'linear-gradient(135deg, #8B7042, #C9A96E)',
                  color: '#fff',
                  borderRadius: '50%',
                  fontSize: '0.875rem',
                  fontWeight: 700
                }}>5</span>
                <i className="bi bi-person-gear" style={{ color: '#AD8C52', fontSize: '28px' }}></i>
                Operation Head
              </label>
              <input
                type="text"
                value={groupContacts.operationHead}
                onChange={(e) => handleContactChange('operationHead', e.target.value)}
                placeholder="Operation head name"
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem',
                  border: '2px solid #F4D9A8',
                  borderRadius: '10px',
                  background: '#fff',
                  fontSize: '0.95rem',
                  marginBottom: '1rem',
                  color: '#333'
                }}
              />
              <input
                type="text"
                value={groupContacts.operationHeadNumber}
                onChange={(e) => handleContactChange('operationHeadNumber', e.target.value)}
                placeholder="Phone number"
                style={{
                  width: '100%',
                  padding: '0.875rem 1rem',
                  border: '2px solid #F4D9A8',
                  borderRadius: '10px',
                  background: '#fff',
                  fontSize: '0.95rem',
                  color: '#333'
                }}
              />
            </div>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'center', paddingTop: '1rem' }}>
            <button 
              onClick={saveContacts}
              style={{
                padding: '1rem 3rem',
                fontSize: '1.1rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                background: 'linear-gradient(135deg, #8B7042, #C9A96E)',
                border: 'none',
                borderRadius: '12px',
                color: '#fff',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 15px rgba(139, 112, 66, 0.3)'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(139, 112, 66, 0.4)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 15px rgba(139, 112, 66, 0.3)';
              }}
            >
              <i className="bi bi-check-circle" style={{ fontSize: '1.25rem' }}></i>
              Save Contact Information
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
