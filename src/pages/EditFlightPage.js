import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import '../components/modules/GroupInitialization.css';
import './EditFlightPage.css';

const EditFlightPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [groups, setGroups] = useState([]);
  const [airlines, setAirlines] = useState([]);
  const [formData, setFormData] = useState({
    date: '',
    flightNo: '',
    from: '',
    to: '',
    etd: '',
    eta: '',
    airlineName: '',
    groupName: ''
  });

  useEffect(() => {
    // Load groups from localStorage (they are stored as individual keys like group_1, group_2, etc.)
    const loadedGroups = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('group_')) {
        const group = JSON.parse(localStorage.getItem(key));
        loadedGroups.push(group);
      }
    }
    console.log('EditFlight - Loaded groups:', loadedGroups);
    setGroups(loadedGroups);

    // Load airlines from localStorage
    const storedAirlines = localStorage.getItem('airlinesList');
    if (storedAirlines) {
      setAirlines(JSON.parse(storedAirlines));
    }

    // Load flight data
    const storedFlights = localStorage.getItem('flights');
    if (storedFlights) {
      const flights = JSON.parse(storedFlights);
      const flight = flights.find(f => f.id === parseInt(id));
      if (flight) {
        setFormData({
          date: flight.date,
          flightNo: flight.flightNo,
          from: flight.from,
          to: flight.to,
          etd: flight.etd,
          eta: flight.eta,
          airlineName: flight.airlineName,
          groupName: flight.groupName || ''
        });
      } else {
        navigate('/flights');
      }
    }
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation
    if (!formData.date || !formData.flightNo || !formData.from || !formData.to || !formData.etd || !formData.eta || !formData.airlineName || !formData.groupName) {
      alert('Please fill in all required fields');
      return;
    }

    // Load existing flights
    const storedFlights = localStorage.getItem('flights');
    const flights = storedFlights ? JSON.parse(storedFlights) : [];

    // Update flight
    const updatedFlights = flights.map(f => 
      f.id === parseInt(id) ? { ...f, ...formData } : f
    );

    // Save to localStorage
    localStorage.setItem('flights', JSON.stringify(updatedFlights));

    // Navigate back to flights page
    navigate('/flights');
  };

  const handleCancel = () => {
    navigate('/flights');
  };

  return (
    <div className="group-initialization-container">
      <div className="group-init-card">
        <div className="card-header">
          <button className="back-button" onClick={handleCancel}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
          </button>
          <div>
            <h1 className="card-title">Edit Flight</h1>
            <p className="card-subtitle">Update flight schedule information</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="group-form">
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                Flight Date <span className="required">*</span>
              </label>
              <input
                type="date"
                name="date"
                className="form-input"
                value={formData.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Flight Number <span className="required">*</span>
              </label>
              <input
                type="text"
                name="flightNo"
                className="form-input"
                placeholder="e.g., SV-1234"
                value={formData.flightNo}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                From <span className="required">*</span>
              </label>
              <input
                type="text"
                name="from"
                className="form-input"
                placeholder="Departure city"
                value={formData.from}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                To <span className="required">*</span>
              </label>
              <input
                type="text"
                name="to"
                className="form-input"
                placeholder="Arrival city"
                value={formData.to}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                ETD (Estimated Time of Departure) <span className="required">*</span>
              </label>
              <input
                type="time"
                name="etd"
                className="form-input"
                value={formData.etd}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                ETA (Estimated Time of Arrival) <span className="required">*</span>
              </label>
              <input
                type="time"
                name="eta"
                className="form-input"
                value={formData.eta}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                Airline <span className="required">*</span>
              </label>
              <select
                name="airlineName"
                className="form-select"
                value={formData.airlineName}
                onChange={handleChange}
                required
              >
                <option value="">Select Airline</option>
                {airlines.length === 0 ? (
                  <option value="" disabled>No airlines added yet - Add in Operations page</option>
                ) : (
                  airlines.map((airline) => (
                    <option key={airline.id} value={airline.name}>{airline.name}</option>
                  ))
                )}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">
                Group <span className="required">*</span>
              </label>
              <select
                name="groupName"
                className="form-select"
                value={formData.groupName}
                onChange={handleChange}
                required
              >
                <option value="">Select Group</option>
                {groups.map((group) => (
                  <option key={group.id} value={group.groupName}>
                    {group.groupName} - {group.nationality} ({group.visaType})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn-cancel" onClick={handleCancel}>
              Cancel
            </button>
            <button type="submit" className="btn-submit">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                <polyline points="17 21 17 13 7 13 7 21"></polyline>
                <polyline points="7 3 7 8 15 8"></polyline>
              </svg>
              Update Flight
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditFlightPage;
