// Login Page - Beautiful Saudian Style
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();

  // Handle login
  const handleLogin = (e) => {
    e.preventDefault();
    if (email && password) {
      login(email, password);
      // Redirect happens automatically in App.js
    }
  };

  return (
    <div className="login-page pattern-background">
      <div className="login-container">
        {/* Logo and Title */}
        <div className="login-header">
          <div className="logo-circle">
            <img src="/image/logo-manar.png" alt="Al Manar Logo" className="logo-image" />
          </div>
          <h1 className="login-title">Al Manar Management System</h1>
          <p className="login-subtitle">Premium Umrah Group Management</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-large login-btn">
            Sign In
          </button>

          {/* Demo Instructions */}
          <div className="demo-info">
            <p className="demo-title">🎯 Demo Login Instructions:</p>
            <ul className="demo-list">
              <li><strong>Super Admin:</strong> Use email containing "admin" (e.g., admin@almanar.com)</li>
              <li><strong>Group Leader:</strong> Use email containing "leader" (e.g., leader@almanar.com)</li>
              <li><strong>Staff:</strong> Use any other email (e.g., staff@almanar.com)</li>
              <li>Password: Any password will work for demo</li>
            </ul>
          </div>
        </form>

        {/* Footer */}
        <div className="login-footer">
          <p>Premium Umrah Management Platform</p>
          <p className="text-gold">Kingdom of Saudi Arabia</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
