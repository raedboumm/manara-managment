// Module D: Accommodation - Step 4 of Wizard
import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import './Accommodation.css';

const Accommodation = ({ groupId, onNext, onBack }) => {
  const [isExcelMode, setIsExcelMode] = useState(false);
  const [accommodations, setAccommodations] = useState([]);
  
  const [formData, setFormData] = useState({
    city: 'Makkah',
    hotelName: '',
    checkInDate: '',
    checkOutDate: '',
    duration: 0
  });

  // Auto-calculate duration when dates change
  useEffect(() => {
    if (formData.checkInDate && formData.checkOutDate) {
      const checkIn = new Date(formData.checkInDate);
      const checkOut = new Date(formData.checkOutDate);
      const diffTime = Math.abs(checkOut - checkIn);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      setFormData(prev => ({
        ...prev,
        duration: diffDays
      }));
    }
  }, [formData.checkInDate, formData.checkOutDate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleAddAccommodation = (e) => {
    e.preventDefault();
    
    if (new Date(formData.checkOutDate) <= new Date(formData.checkInDate)) {
      alert('Check-out date must be after check-in date');
      return;
    }

    const newAccommodation = {
      id: Date.now(),
      ...formData
    };
    
    setAccommodations([...accommodations, newAccommodation]);
    
    setFormData({
      city: 'Makkah',
      hotelName: '',
      checkInDate: '',
      checkOutDate: '',
      duration: 0
    });

    alert('Accommodation added successfully!');
  };

  const downloadTemplate = () => {
    const template = [
      {
        'City': 'Makkah/Madinah',
        'Hotel Name': '',
        'Check-In Date (YYYY-MM-DD)': '',
        'Check-Out Date (YYYY-MM-DD)': ''
      }
    ];

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Accommodations');
    XLSX.writeFile(wb, 'AlManar_Accommodation_Template.xlsx');
  };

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
        
        const importedAccommodations = jsonData.map((row, index) => {
          const checkIn = new Date(row['Check-In Date (YYYY-MM-DD)']);
          const checkOut = new Date(row['Check-Out Date (YYYY-MM-DD)']);
          const duration = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));

          return {
            id: Date.now() + index,
            city: row['City'] || 'Makkah',
            hotelName: row['Hotel Name'] || '',
            checkInDate: row['Check-In Date (YYYY-MM-DD)'] || '',
            checkOutDate: row['Check-Out Date (YYYY-MM-DD)'] || '',
            duration: duration || 0
          };
        });

        setAccommodations([...accommodations, ...importedAccommodations]);
        alert(`Successfully imported ${importedAccommodations.length} accommodations!`);
      } catch (error) {
        alert('Error reading Excel file. Please use the provided template.');
        console.error(error);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const removeAccommodation = (id) => {
    setAccommodations(accommodations.filter(a => a.id !== id));
  };

  const handleNext = () => {
    if (accommodations.length === 0) {
      alert('Please add at least one accommodation');
      return;
    }

    localStorage.setItem(`accommodations_${groupId}`, JSON.stringify(accommodations));
    
    if (onNext) {
      onNext({ accommodations });
    }
  };

  return (
    <div className="module-container">
      <div className="luxury-card pattern-background">
        <div className="luxury-card-header">
          <h2 className="luxury-card-title">
            Step 4: Accommodation Details
          </h2>
          <p className="step-description">Add hotel bookings with automatic duration calculation</p>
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
          <form onSubmit={handleAddAccommodation} className="accommodation-form">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">City *</label>
                <select
                  name="city"
                  className="form-select"
                  value={formData.city}
                  onChange={handleChange}
                  required
                >
                  <option value="Makkah">Makkah</option>
                  <option value="Madinah">Madinah</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Hotel Name *</label>
                <input
                  type="text"
                  name="hotelName"
                  className="form-input"
                  placeholder="Enter hotel name"
                  value={formData.hotelName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Check-In Date *</label>
                <input
                  type="date"
                  name="checkInDate"
                  className="form-input"
                  value={formData.checkInDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Check-Out Date *</label>
                <input
                  type="date"
                  name="checkOutDate"
                  className="form-input"
                  value={formData.checkOutDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Duration (Nights)</label>
                <div className="duration-display">
                  <span className="duration-value">{formData.duration}</span>
                  <span className="duration-label">Nights</span>
                </div>
              </div>
            </div>

            <button type="submit" className="btn btn-gold">
              🏨 Add Accommodation
            </button>
          </form>
        )}

        {/* Excel Mode */}
        {isExcelMode && (
          <div className="excel-upload-section">
            <div className="excel-instructions">
              <h4>🏨 Import Accommodations from Excel</h4>
              <ol>
                <li>Download the Excel template</li>
                <li>Fill in accommodation information</li>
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

        {/* Accommodations List */}
        {accommodations.length > 0 && (
          <div className="accommodations-list">
            <h3 className="section-title">
              <span className="gold-icon">🏨</span>
              Added Accommodations ({accommodations.length})
            </h3>
            
            <div className="accommodations-grid">
              {accommodations.map((acc) => (
                <div key={acc.id} className="accommodation-card">
                  <div className="accommodation-header">
                    <div className="city-badge" data-city={acc.city}>
                      {acc.city}
                    </div>
                    <button
                      className="btn-delete"
                      onClick={() => removeAccommodation(acc.id)}
                    >
                      ❌
                    </button>
                  </div>
                  
                  <div className="hotel-name">{acc.hotelName}</div>
                  
                  <div className="dates-info">
                    <div className="date-item">
                      <span className="date-label">Check-In</span>
                      <span className="date-value">
                        {new Date(acc.checkInDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </span>
                    </div>
                    <div className="date-separator">→</div>
                    <div className="date-item">
                      <span className="date-label">Check-Out</span>
                      <span className="date-value">
                        {new Date(acc.checkOutDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </span>
                    </div>
                  </div>
                  
                  <div className="duration-badge">
                    {acc.duration} {acc.duration === 1 ? 'Night' : 'Nights'}
                  </div>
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
            Continue to Logistics →
          </button>
        </div>
      </div>
    </div>
  );
};

export default Accommodation;
