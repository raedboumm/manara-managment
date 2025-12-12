// Authentication Context - Manages user login and roles
import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

// Easy function to use authentication anywhere in the app
export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  // Store user information
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check if user is already logged in when app starts
  useEffect(() => {
    const savedUser = localStorage.getItem('alManarUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  // Login function
  const login = (email, password) => {
    // Simple login logic (in real app, this would call backend API)
    // For now, we'll simulate different user types
    
    let userRole = '';
    let userName = '';

    // Simple role assignment based on email
    if (email.includes('admin')) {
      userRole = 'Super Admin';
      userName = 'Admin User';
    } else if (email.includes('leader')) {
      userRole = 'Group Leader';
      userName = 'Group Leader User';
    } else {
      userRole = 'Operational Staff';
      userName = 'Staff User';
    }

    const userData = {
      id: Date.now(),
      email: email,
      name: userName,
      role: userRole
    };

    // Save to localStorage and state
    localStorage.setItem('alManarUser', JSON.stringify(userData));
    setUser(userData);

    return userData;
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('alManarUser');
    setUser(null);
  };

  // Register function
  const register = (name, email, password, role) => {
    // Simple registration (in real app, this would call backend API)
    const userData = {
      id: Date.now(),
      email: email,
      name: name,
      role: role
    };

    localStorage.setItem('alManarUser', JSON.stringify(userData));
    setUser(userData);

    return userData;
  };

  const value = {
    user,
    login,
    logout,
    register,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
