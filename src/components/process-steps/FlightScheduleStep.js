import React, { useState, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';
import Notification from '../Notification';
import './StepStyles.css';

function FlightScheduleStep({ processData, onNext, onBack }) {
  const [flight, setFlight] = useState(processData?.flights || {
    flightNumber: '',
    airline: '',
    departureCity: '',
    arrivalCity: '',
    departureDate: '',
    departureTime: '',
    arrivalTime: '',
    terminal: ''
  });

  const [airlines, setAirlines] = useState([]);
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type) => {
    setNotification({ message, type });
  };

  useEffect(() => {
    loadAirlines();
  }, []);

  const loadAirlines = () => {
    // Load airlines from operations (airlinesList)
    const stored = localStorage.getItem('airlinesList');
    if (stored) {
      const airlinesList = JSON.parse(stored);
      // Extract airline names
      const airlineNames = airlinesList.map(a => a.name).filter(Boolean);
      setAirlines(airlineNames);
    }
  };

  const handleInputChange = (field, value) => {
    setFlight(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleExcelImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(sheet);

        if (jsonData.length > 0) {
          const row = jsonData[0]; // Take first row for flight data
          const airlineName = row['Airline'] || row['airline'] || '';

          // Validate airline exists in the system
          if (airlineName && !airlines.includes(airlineName)) {
            showNotification(
              `Airline "${airlineName}" not found in Operations. Please add it first or use an existing airline name.`,
              'error'
            );
            // Reset file input
            if (fileInputRef.current) {
              fileInputRef.current.value = '';
            }
            return;
          }

          setFlight({
            flightNumber: row['Flight Number'] || row['flightNumber'] || '',
            airline: airlineName,
            departureCity: row['Departure City'] || row['departureCity'] || row['From'] || '',
            arrivalCity: row['Arrival City'] || row['arrivalCity'] || row['To'] || '',
            departureDate: row['Departure Date'] || row['departureDate'] || '',
            departureTime: row['Departure Time'] || row['departureTime'] || '',
            arrivalTime: row['Arrival Time'] || row['arrivalTime'] || '',
            terminal: row['Terminal'] || row['terminal'] || ''
          });
          showNotification('Flight data imported successfully', 'success');
        } else {
          showNotification('No data found in the Excel file', 'error');
        }
      } catch (error) {
        console.error('Error reading Excel file:', error);
        showNotification('Error reading Excel file. Please ensure it matches the template format.', 'error');
      }

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const validateFlight = () => {
    const newErrors = {};

    if (!flight.flightNumber.trim()) {
      newErrors.flightNumber = 'Flight number is required';
    }
    if (!flight.airline.trim()) {
      newErrors.airline = 'Airline is required';
    }
    if (!flight.departureCity.trim()) {
      newErrors.departureCity = 'Departure city is required';
    }
    if (!flight.arrivalCity.trim()) {
      newErrors.arrivalCity = 'Arrival city is required';
    }
    if (!flight.departureDate) {
      newErrors.departureDate = 'Departure date is required';
    }
    if (!flight.departureTime) {
      newErrors.departureTime = 'Departure time is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateFlight()) {
      onNext({ flights: flight });
    }
  };

  return (
    <div className="step-container">
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}
      <div className="step-header">
        <h2>Flight Schedule</h2>
        <p>Configure departure flight</p>
      </div>

      {/* Excel Import Section */}
      <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(173, 140, 82, 0.05)', border: '2px dashed #AD8C52', borderRadius: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
          <svg width="24" height="24" fill="none" stroke="#AD8C52" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <div>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: '#AD8C52' }}>Import from Excel</h3>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', color: '#6B7280' }}>Upload an Excel file to populate flight details</p>
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={handleExcelImport}
          style={{ display: 'none' }}
          id="flight-excel-input"
        />
        <label
          htmlFor="flight-excel-input"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.625rem 1.25rem',
            background: '#AD8C52',
            color: 'white',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '0.875rem',
            fontWeight: 600,
            border: 'none',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => e.target.style.background = '#8B6F3F'}
          onMouseLeave={(e) => e.target.style.background = '#AD8C52'}
        >
          <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          Choose Excel File
        </label>
      </div>

      <div className="step-form">
        <div className="form-section">
          <h3>
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
            Departure Flight
          </h3>

          <div className="form-row">
            <div className="form-group">
              <label>Flight Number <span className="required">*</span></label>
              <input
                type="text"
                value={flight.flightNumber}
                onChange={(e) => handleInputChange('flightNumber', e.target.value)}
                className={errors.flightNumber ? 'error' : ''}
                placeholder="e.g., SV123"
              />
              {errors.flightNumber && (
                <span className="error-message">{errors.flightNumber}</span>
              )}
            </div>

            <div className="form-group">
              <label>Airline <span className="required">*</span></label>
              <select
                value={flight.airline}
                onChange={(e) => handleInputChange('airline', e.target.value)}
                className={errors.airline ? 'error' : ''}
              >
                <option value="">Select airline</option>
                {airlines.map((airline, index) => (
                  <option key={index} value={airline}>{airline}</option>
                ))}
              </select>
              {errors.airline && (
                <span className="error-message">{errors.airline}</span>
              )}
              {airlines.length === 0 && (
                <span className="info-message" style={{ color: '#6B7280', fontSize: '0.875rem', marginTop: '0.25rem', display: 'block' }}>
                  No airlines found. Please add airlines in Operations first.
                </span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>From <span className="required">*</span></label>
              <input
                type="text"
                value={flight.departureCity}
                onChange={(e) => handleInputChange('departureCity', e.target.value)}
                className={errors.departureCity ? 'error' : ''}
                placeholder="Departure city"
              />
              {errors.departureCity && (
                <span className="error-message">{errors.departureCity}</span>
              )}
            </div>

            <div className="form-group">
              <label>To <span className="required">*</span></label>
              <input
                type="text"
                value={flight.arrivalCity}
                onChange={(e) => handleInputChange('arrivalCity', e.target.value)}
                className={errors.arrivalCity ? 'error' : ''}
                placeholder="Arrival city"
              />
              {errors.arrivalCity && (
                <span className="error-message">{errors.arrivalCity}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Departure Date <span className="required">*</span></label>
              <input
                type="date"
                value={flight.departureDate}
                onChange={(e) => handleInputChange('departureDate', e.target.value)}
                className={errors.departureDate ? 'error' : ''}
              />
              {errors.departureDate && (
                <span className="error-message">{errors.departureDate}</span>
              )}
            </div>

            <div className="form-group">
              <label>Departure Time <span className="required">*</span></label>
              <input
                type="time"
                value={flight.departureTime}
                onChange={(e) => handleInputChange('departureTime', e.target.value)}
                className={errors.departureTime ? 'error' : ''}
              />
              {errors.departureTime && (
                <span className="error-message">{errors.departureTime}</span>
              )}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Arrival Time</label>
              <input
                type="time"
                value={flight.arrivalTime}
                onChange={(e) => handleInputChange('arrivalTime', e.target.value)}
                placeholder="Estimated arrival time"
              />
            </div>

            <div className="form-group">
              <label>Terminal</label>
              <input
                type="text"
                value={flight.terminal}
                onChange={(e) => handleInputChange('terminal', e.target.value)}
                placeholder="e.g., Terminal 1"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="step-actions">
        <button onClick={onBack} className="btn-secondary">
          <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <button onClick={handleNext} className="btn-primary">
          Continue
          <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default FlightScheduleStep;
