// Navigation Bar Component
import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const [contacts, setContacts] = useState({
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

  // Load contacts from localStorage
  useEffect(() => {
    const storedContacts = localStorage.getItem('dashboard_contacts');
    if (storedContacts) {
      setContacts(JSON.parse(storedContacts));
    }
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { 
      path: '/dashboard', 
      label: 'Dashboard', 
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7"></rect>
        <rect x="14" y="3" width="7" height="7"></rect>
        <rect x="14" y="14" width="7" height="7"></rect>
        <rect x="3" y="14" width="7" height="7"></rect>
      </svg>
    },
    { 
      path: '/groups', 
      label: 'Groups', 
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
        <circle cx="9" cy="7" r="4"></circle>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
      </svg>
    },
    { 
      path: '/passengers', 
      label: 'Passengers', 
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
        <circle cx="12" cy="7" r="4"></circle>
      </svg>
    },
    { 
      path: '/flights', 
      label: 'Flights', 
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"></path>
      </svg>
    },
    { 
      path: '/hotels', 
      label: 'Hotels', 
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
        <polyline points="9 22 9 12 15 12 15 22"></polyline>
      </svg>
    },
    { 
      path: '/activities', 
      label: 'Umrah Activity', 
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
        <polyline points="14 2 14 8 20 8"></polyline>
        <line x1="16" y1="13" x2="8" y2="13"></line>
        <line x1="16" y1="17" x2="8" y2="17"></line>
        <polyline points="10 9 9 9 8 9"></polyline>
      </svg>
    },
    { 
      path: '/operations', 
      label: 'Operations', 
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="3"></circle>
        <path d="M12 1v6m0 6v6m-8-8h6m6 0h6"></path>
      </svg>
    }
  ];

  return (
    <>
      {/* Contact Information Top Bar */}
      <div className="contact-topbar">
        <div className="contact-topbar-container">
          <div className="contact-items">
            <div className="contact-item-topbar">
              <i className="bi bi-airplane"></i>
              <span className="contact-label">Madinah Airport:</span>
              <span className="contact-value">{contacts.madinahAirport || 'Not Set'}</span>
              {contacts.madinahAirportNumber && (
                <span className="contact-phone">{contacts.madinahAirportNumber}</span>
              )}
            </div>
            
            <div className="contact-item-topbar">
              <i className="bi bi-airplane"></i>
              <span className="contact-label">Makkah Airport:</span>
              <span className="contact-value">{contacts.makkahAirport || 'Not Set'}</span>
              {contacts.makkahAirportNumber && (
                <span className="contact-phone">{contacts.makkahAirportNumber}</span>
              )}
            </div>
            
            <div className="contact-item-topbar">
              <i className="bi bi-person-badge"></i>
              <span className="contact-label">Madinah Rep:</span>
              <span className="contact-value">{contacts.madinahRepresentative || 'Not Set'}</span>
              {contacts.madinahRepresentativeNumber && (
                <span className="contact-phone">{contacts.madinahRepresentativeNumber}</span>
              )}
            </div>
            
            <div className="contact-item-topbar">
              <i className="bi bi-person-badge"></i>
              <span className="contact-label">Makkah Rep:</span>
              <span className="contact-value">{contacts.makkahRepresentative || 'Not Set'}</span>
              {contacts.makkahRepresentativeNumber && (
                <span className="contact-phone">{contacts.makkahRepresentativeNumber}</span>
              )}
            </div>
            
            <div className="contact-item-topbar">
              <i className="bi bi-person-gear"></i>
              <span className="contact-label">Operation Head:</span>
              <span className="contact-value">{contacts.operationHead || 'Not Set'}</span>
              {contacts.operationHeadNumber && (
                <span className="contact-phone">{contacts.operationHeadNumber}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
        {/* Logo */}
        <div className="navbar-brand">
          <img 
            src="/image/logo-manar.png" 
            alt="Al Manar Logo" 
            className="navbar-logo-img"
          />
          <div className="brand-text">
            <div className="brand-name">Al Manar</div>
            <div className="brand-subtitle">Management System</div>
          </div>
        </div>

        {/* Navigation Links */}
        <div className="navbar-links">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `nav-link ${isActive ? 'active' : ''}`
              }
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
        </div>

        {/* User Menu with Dropdown */}
        <div className="navbar-user" ref={dropdownRef}>
          <button 
            className="user-menu-btn" 
            onClick={() => setShowDropdown(!showDropdown)}
          >
            <span className="user-avatar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </span>
            <span className="user-name">{user?.name || 'Staff User'}</span>
            <svg 
              width="16" 
              height="16" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
              style={{ 
                transform: showDropdown ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s'
              }}
            >
              <polyline points="6 9 12 15 18 9"></polyline>
            </svg>
          </button>

          {/* Dropdown Menu */}
          {showDropdown && (
            <div className="user-dropdown">
              <button 
                className="dropdown-item"
                onClick={() => {
                  navigate('/settings');
                  setShowDropdown(false);
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"></path>
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1Z"></path>
                </svg>
                Settings
              </button>
              <div className="dropdown-divider"></div>
              <button 
                className="dropdown-item logout-item"
                onClick={handleLogout}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                  <polyline points="16 17 21 12 16 7"></polyline>
                  <line x1="21" y1="12" x2="9" y2="12"></line>
                </svg>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
    </>
  );
};

export default Navbar;
