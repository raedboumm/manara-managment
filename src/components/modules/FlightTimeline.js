// Module C: Flight Timeline - Step 3 of Wizard
import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import './FlightTimeline.css';

const FlightTimeline = ({ groupId, onNext, onBack }) => {
  const [isExcelMode, setIsExcelMode] = useState(false);
  const [flights, setFlights] = useState([]);
  
  const [formData, setFormData] = useState({
    date: '',
    flightNumber: '',
    airlineName: '',
    originAirport: '',
    destinationAirport: '',
    departureTime: '',
    arrivalTime: ''
  });

  // Common airports in Saudi Arabia
  const airports = [
    'King Abdulaziz International Airport (JED) - Jeddah',
    'King Khalid International Airport (RUH) - Riyadh',
    'Prince Mohammad Bin Abdulaziz Airport (MED) - Madinah',
    'King Fahd International Airport (DMM) - Dammam',
    'Abu Dhabi International Airport (AUH)',
    'Dubai International Airport (DXB)',
    'Cairo International Airport (CAI)',
    'Kuwait International Airport (KWI)',
    'Other'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleAddFlight = (e) => {
    e.preventDefault();
    
    const newFlight = {
      id: Date.now(),
      ...formData
    };
    
    setFlights([...flights, newFlight]);
    
    // Reset form
    setFormData({
      date: '',
      flightNumber: '',
      airlineName: '',
      originAirport: '',
      destinationAirport: '',
      departureTime: '',
      arrivalTime: ''
    });

    alert('Flight added successfully!');
  };

  // Download Excel Template
  const downloadTemplate = () => {
    const template = [
      {
        'Date (YYYY-MM-DD)': '',
        'Flight Number': '',
        'Airline Name': '',
        'Origin Airport': '',
        'Destination Airport': '',
        'Departure Time (HH:MM)': '',
        'Arrival Time (HH:MM)': ''
      }
    ];

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Flights');
    XLSX.writeFile(wb, 'AlManar_Flight_Template.xlsx');
  };

  // Handle Excel Upload
  const handleExcelUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        const importedFlights = jsonData.map((row, index) => ({
          id: Date.now() + index,
          date: row['Date (YYYY-MM-DD)'] || '',
          flightNumber: row['Flight Number'] || '',
          airlineName: row['Airline Name'] || '',
          originAirport: row['Origin Airport'] || '',
          destinationAirport: row['Destination Airport'] || '',
          departureTime: row['Departure Time (HH:MM)'] || '',
          arrivalTime: row['Arrival Time (HH:MM)'] || ''
        }));

        setFlights([...flights, ...importedFlights]);
        alert(`Successfully imported ${importedFlights.length} flights!`);
      } catch (error) {
        alert('Error reading Excel file. Please use the provided template.');
        console.error(error);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const removeFlight = (id) => {
    setFlights(flights.filter(f => f.id !== id));
  };

  const handleNext = () => {
    if (flights.length === 0) {
      alert('Please add at least one flight');
      return;
    }

    localStorage.setItem(`flights_${groupId}`, JSON.stringify(flights));
    
    if (onNext) {
      onNext({ flights });
    }
  };

  return (
    <div className="module-container">
      <div className="luxury-card pattern-background">
        <div className="luxury-card-header">
          <h2 className="luxury-card-title">
            Step 3: Flight Schedule & Timeline
          </h2>
          <p className="step-description">Add flight information with beautiful timeline visualization</p>
        </div>

        {/* Toggle Switch */}
        <div className="toggle-container">
          <span className="toggle-label">Manual Entry</span>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={isExcelMode}
              onChange={(e) => setIsExcelMode(e.target.checked)}
            />
            <span className="toggle-slider"></span>
          </label>
          <span className="toggle-label">Excel Upload</span>
        </div>

        {/* Manual Mode */}
        {!isExcelMode && (
          <form onSubmit={handleAddFlight} className="flight-form">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Flight Date *</label>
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
                <label className="form-label">Flight Number *</label>
                <input
                  type="text"
                  name="flightNumber"
                  className="form-input"
                  placeholder="e.g., SV123"
                  value={formData.flightNumber}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Airline Name *</label>
                <input
                  type="text"
                  name="airlineName"
                  className="form-input"
                  placeholder="e.g., Saudi Airlines"
                  value={formData.airlineName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Origin Airport *</label>
                <select
                  name="originAirport"
                  className="form-select"
                  value={formData.originAirport}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Origin</option>
                  {airports.map((airport) => (
                    <option key={airport} value={airport}>{airport}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Destination Airport *</label>
                <select
                  name="destinationAirport"
                  className="form-select"
                  value={formData.destinationAirport}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Destination</option>
                  {airports.map((airport) => (
                    <option key={airport} value={airport}>{airport}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Departure Time (ETD) *</label>
                <input
                  type="time"
                  name="departureTime"
                  className="form-input"
                  value={formData.departureTime}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Arrival Time (ETA) *</label>
                <input
                  type="time"
                  name="arrivalTime"
                  className="form-input"
                  value={formData.arrivalTime}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-gold">
              ✈️ Add Flight
            </button>
          </form>
        )}

        {/* Excel Mode */}
        {isExcelMode && (
          <div className="excel-upload-section">
            <div className="excel-instructions">
              <h4>✈️ Import Flights from Excel</h4>
              <ol>
                <li>Download the Excel template</li>
                <li>Fill in flight information</li>
                <li>Upload the completed file</li>
              </ol>
            </div>

            <div className="excel-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={downloadTemplate}
              >
                📥 Download Template
              </button>

              <label className="btn btn-primary file-upload-btn">
                📤 Upload Excel File
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleExcelUpload}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
          </div>
        )}

        {/* Beautiful Timeline Visualization */}
        {flights.length > 0 && (
          <div className="timeline-section">
            <h3 className="section-title">
              <span className="gold-icon">🛫</span>
              Flight Timeline ({flights.length} Flights)
            </h3>
            
            <div className="timeline-container">
              {flights.sort((a, b) => new Date(a.date) - new Date(b.date)).map((flight, index) => (
                <div key={flight.id} className="timeline-item">
                  <div className="timeline-date">
                    {new Date(flight.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </div>
                  
                  <div className="timeline-card">
                    <div className="flight-header">
                      <div className="flight-number">{flight.flightNumber}</div>
                      <div className="airline-name">{flight.airlineName}</div>
                      <button
                        className="btn-delete-timeline"
                        onClick={() => removeFlight(flight.id)}
                      >
                        ❌
                      </button>
                    </div>
                    
                    <div className="flight-route">
                      <div className="route-point">
                        <div className="route-icon">🛫</div>
                        <div className="route-info">
                          <div className="route-label">Departure</div>
                          <div className="route-location">{flight.originAirport.split(' ')[0]}</div>
                          <div className="route-time">{flight.departureTime}</div>
                        </div>
                      </div>
                      
                      <div className="route-line">
                        <div className="plane-icon">✈️</div>
                      </div>
                      
                      <div className="route-point">
                        <div className="route-icon">🛬</div>
                        <div className="route-info">
                          <div className="route-label">Arrival</div>
                          <div className="route-location">{flight.destinationAirport.split(' ')[0]}</div>
                          <div className="route-time">{flight.arrivalTime}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {index < flights.length - 1 && <div className="timeline-connector"></div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="form-actions flex-between">
          <button type="button" className="btn btn-secondary" onClick={onBack}>
            ← Back
          </button>
          <button type="button" className="btn btn-primary" onClick={handleNext}>
            Continue to Accommodation →
          </button>
        </div>
      </div>
    </div>
  );
};

export default FlightTimeline;
