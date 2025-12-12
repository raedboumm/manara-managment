// Main App Component - Al Manar Management System
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import GroupsPage from './pages/GroupsPage';
import EditGroupPage from './pages/EditGroupPage';
import PassengersPage from './pages/PassengersPage';
import AddPassengerPage from './pages/AddPassengerPage';
import EditPassengerPage from './pages/EditPassengerPage';
import FlightsPage from './pages/FlightsPage';
import AddFlightPage from './pages/AddFlightPage';
import EditFlightPage from './pages/EditFlightPage';
import ViewFlightPage from './pages/ViewFlightPage';
import HotelsPage from './pages/HotelsPage';
import AddHotelPage from './pages/AddHotelPage';
import EditHotelPage from './pages/EditHotelPage';
import RoomManagementPage from './pages/RoomManagementPage';
import OperationsPage from './pages/OperationsPage';
import AddHotelOperationPage from './pages/AddHotelOperationPage';
import EditHotelOperationPage from './pages/EditHotelOperationPage';
import ActivitiesPage from './pages/ActivitiesPage';
import AddActivityPage from './pages/AddActivityPage';
import EditActivityPage from './pages/EditActivityPage';
import GroupInitialization from './components/modules/GroupInitialization';
import CreateProcessPage from './pages/CreateProcessPage';
import SettingsPage from './pages/SettingsPage';
import Navbar from './components/Navbar';
import './styles/globals.css';

// Protected Route Component
function ProtectedRoute({ children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" />;
  }

  return children;
}

function AppContent() {
  const { user } = useAuth();

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route 
          path="/login" 
          element={user ? <Navigate to="/dashboard" /> : <Login />} 
        />

        {/* Protected Routes with Navbar */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <Dashboard />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/groups" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <GroupsPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/groups/edit/:id" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <EditGroupPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/groups/create" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <GroupInitialization />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/create-process" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <CreateProcessPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/passengers" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <PassengersPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/passengers/add" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <AddPassengerPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/passengers/edit/:id" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <EditPassengerPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/flights" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <FlightsPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/flights/add" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <AddFlightPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/flights/edit/:id" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <EditFlightPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/flights/view/:id" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <ViewFlightPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/hotels" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <HotelsPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/hotels/add" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <AddHotelPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/hotels/edit/:id" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <EditHotelPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/hotels/rooms/:hotelId" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <RoomManagementPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/operations" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <OperationsPage />
              </>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/operations/add-hotel" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <AddHotelOperationPage />
              </>
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/operations/edit-hotel/:id" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <EditHotelOperationPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/activities" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <ActivitiesPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/activities/:groupName" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <ActivitiesPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/activities/:groupName/add" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <AddActivityPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/activities/:groupName/edit/:id" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <EditActivityPage />
              </>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/settings" 
          element={
            <ProtectedRoute>
              <>
                <Navbar />
                <SettingsPage />
              </>
            </ProtectedRoute>
          } 
        />

        {/* Default Route */}
        <Route 
          path="*" 
          element={<Navigate to={user ? "/dashboard" : "/login"} />} 
        />
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
