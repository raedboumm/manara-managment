import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../components/modules/GroupInitialization.css';

const AddFlightPage = () => {
  const navigate = useNavigate();
  const [showToast, setShowToast] = useState(false);
  const [formData, setFormData] = useState({
    date: '',
    flightNo: '',
    from: '',
    to: '',
    etd: '', // Estimated Time of Departure
    eta: '', // Estimated Time of Arrival
    airlineName: '',
    groupName: ''
  });

  const [groups, setGroups] = useState([]);
  const [airlines, setAirlines] = useState([]);

  useEffect(() => {
    // Load groups from BOTH storage formats
    const loadedGroups = [];
    const groupIds = new Set();

    // Load from individual keys (group_*)
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('group_')) {
        const group = JSON.parse(localStorage.getItem(key));
        if (!groupIds.has(group.id)) {
          loadedGroups.push(group);
          groupIds.add(group.id);
        }
      }
    }

    // Load from groups array
    const groupsArray = JSON.parse(localStorage.getItem('groups') || '[]');
    groupsArray.forEach(group => {
      if (!groupIds.has(group.id)) {
        loadedGroups.push(group);
        groupIds.add(group.id);
      }
    });

    console.log('Loaded groups:', loadedGroups);
    setGroups(loadedGroups);

    // Load airlines from localStorage
    const storedAirlines = localStorage.getItem('airlinesList');
    if (storedAirlines) {
      setAirlines(JSON.parse(storedAirlines));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation
    if (!formData.date || !formData.flightNo || !formData.from || !formData.to || !formData.etd || !formData.eta || !formData.airlineName || !formData.groupName) {
      alert('Please fill in all required fields');
      return;
    }

    // Get existing flights
    const existingFlights = JSON.parse(localStorage.getItem('flights') || '[]');

    // Create new flight
    const newFlight = {
      ...formData,
      id: Date.now(),
      createdAt: new Date().toISOString()
    };

    // Add to flights array
    existingFlights.push(newFlight);

    // Save to localStorage
    localStorage.setItem('flights', JSON.stringify(existingFlights));

    // Show success toast
    setShowToast(true);

    // Navigate back after 2 seconds
    setTimeout(() => {
      setShowToast(false);
      navigate('/flights');
    }, 2000);
  };

  const handleCancel = () => {
    if (window.confirm('Are you sure you want to cancel? All changes will be lost.')) {
      navigate('/flights');
    }
  };

  return (
    <div className="module-container">
      {/* Back Button */}
      <button className="btn-back-top" onClick={() => navigate('/flights')}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
        Back to Flights
      </button>

      <div className="luxury-card pattern-background">
        <div className="luxury-card-header">
          <h2 className="luxury-card-title">
            Add New Flight
          </h2>
          <p className="step-description">Enter flight details and schedule information</p>
        </div>

        <form onSubmit={handleSubmit} className="group-form">
          {/* Flight Date */}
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

          {/* Flight Number */}
          <div className="form-group">
            <label className="form-label">
              Flight Number <span className="required">*</span>
            </label>
            <input
              type="text"
              name="flightNo"
              className="form-input"
              placeholder="e.g., SV123"
              value={formData.flightNo}
              onChange={handleChange}
              required
            />
          </div>

          {/* Airline Name and Group - Side by side */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                Airline Name <span className="required">*</span>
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

          {/* From and To - Side by side */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                From (Departure) <span className="required">*</span>
              </label>
              <input
                type="text"
                name="from"
                className="form-input"
                placeholder="e.g., Jeddah (JED)"
                value={formData.from}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                To (Arrival) <span className="required">*</span>
              </label>
              <input
                type="text"
                name="to"
                className="form-input"
                placeholder="e.g., Cairo (CAI)"
                value={formData.to}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* ETD and ETA - Side by side */}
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

          {/* Form Actions */}
          <div className="form-actions">
            <button type="button" onClick={handleCancel} className="btn-cancel-form">
              ← Cancel
            </button>
            <button type="submit" className="btn-submit-form">
              Add Flight
            </button>
          </div>
        </form>
      </div>

      {/* Toast Notification */}
      {showToast && (
        <div className="toast-notification">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          <span>Flight added successfully!</span>
        </div>
      )}
    </div>
  );
};

export default AddFlightPage;
