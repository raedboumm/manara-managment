import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import '../components/modules/GroupInitialization.css';
import './ViewFlightPage.css';

const ViewFlightPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [flight, setFlight] = useState(null);

  useEffect(() => {
    const storedFlights = localStorage.getItem('flights');
    if (storedFlights) {
      const flights = JSON.parse(storedFlights);
      const foundFlight = flights.find(f => f.id === parseInt(id));
      if (foundFlight) {
        setFlight(foundFlight);
      } else {
        navigate('/flights');
      }
    } else {
      navigate('/flights');
    }
  }, [id, navigate]);

  const handleClose = () => {
    navigate('/flights');
  };

  const formatTime = (time) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  if (!flight) {
    return (
      <div className="group-initialization-container">
        <div className="group-init-card">
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="group-initialization-container">
      <div className="group-init-card">
        <div className="card-header">
          <button className="back-button" onClick={handleClose}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
          </button>
          <div>
            <h1 className="card-title">Flight Details</h1>
            <p className="card-subtitle">Read-only view</p>
          </div>
        </div>

        <div className="group-form">
          <div className="view-section">
            <div className="view-header">
              <div className="view-flight-number">{flight.flightNo}</div>
            </div>
            <div className="view-airline">{flight.airlineName}</div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Flight Date</label>
              <div className="form-input-readonly">
                {formatDate(flight.date)}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Group</label>
              <div className="form-input-readonly">
                <span className="group-badge-view">{flight.groupName || 'No Group'}</span>
              </div>
            </div>
          </div>

          <div className="view-route-section">
            <div className="view-route-box">
              <div className="route-icon-view">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 2v20M2 12h20"/>
                </svg>
              </div>
              <div>
                <div className="route-label-view">Departure</div>
                <div className="route-location-view">{flight.from}</div>
                <div className="route-time-view">{formatTime(flight.etd)}</div>
              </div>
            </div>

            <div className="view-route-arrow">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"></path>
              </svg>
            </div>

            <div className="view-route-box">
              <div className="route-icon-view arrival-icon-view">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
              </div>
              <div>
                <div className="route-label-view">Arrival</div>
                <div className="route-location-view">{flight.to}</div>
                <div className="route-time-view">{formatTime(flight.eta)}</div>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={handleClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewFlightPage;
