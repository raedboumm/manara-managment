// Module B: Passenger Management - Step 2 of Wizard
import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import './PassengerManagement.css';

const PassengerManagement = ({ groupId, onNext, onBack }) => {
  // Toggle between Manual and Excel
  const [isExcelMode, setIsExcelMode] = useState(false);
  
  // List of passengers
  const [passengers, setPassengers] = useState([]);
  
  // Manual form state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    maritalStatus: 'Single',
    age: '',
    gender: 'Male',
    idNumber: '',
    photo: null
  });

  // Handle manual input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Handle photo upload
  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({
        ...formData,
        photo: file.name
      });
    }
  };

  // Add passenger manually
  const handleAddPassenger = (e) => {
    e.preventDefault();
    
    const newPassenger = {
      id: Date.now(),
      ...formData
    };
    
    setPassengers([...passengers, newPassenger]);
    
    // Reset form
    setFormData({
      firstName: '',
      lastName: '',
      phone: '',
      maritalStatus: 'Single',
      age: '',
      gender: 'Male',
      idNumber: '',
      photo: null
    });

    alert('Passenger added successfully!');
  };

  // Download Excel Template
  const downloadTemplate = () => {
    // Create template data
    const template = [
      {
        'First Name': '',
        'Last Name': '',
        'Phone': '',
        'Marital Status': 'Single/Married/Divorced/Widowed',
        'Age': '',
        'Gender': 'Male/Female',
        'ID/Passport Number': ''
      }
    ];

    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Passengers');

    // Download
    XLSX.writeFile(wb, 'AlManar_Passenger_Template.xlsx');
  };

  // Handle Excel Upload
  const handleExcelUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        // Parse Excel file
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        
        // Get first sheet
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        
        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        // Map to our passenger format
        const importedPassengers = jsonData.map((row, index) => ({
          id: Date.now() + index,
          firstName: row['First Name'] || '',
          lastName: row['Last Name'] || '',
          phone: row['Phone'] || '',
          maritalStatus: row['Marital Status'] || 'Single',
          age: row['Age'] || '',
          gender: row['Gender'] || 'Male',
          idNumber: row['ID/Passport Number'] || '',
          photo: null
        }));

        setPassengers([...passengers, ...importedPassengers]);
        alert(`Successfully imported ${importedPassengers.length} passengers!`);
      } catch (error) {
        alert('Error reading Excel file. Please use the provided template.');
        console.error(error);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  // Remove passenger
  const removePassenger = (id) => {
    setPassengers(passengers.filter(p => p.id !== id));
  };

  // Handle next step
  const handleNext = () => {
    if (passengers.length === 0) {
      alert('Please add at least one passenger');
      return;
    }

    // Save to localStorage
    localStorage.setItem(`passengers_${groupId}`, JSON.stringify(passengers));
    
    if (onNext) {
      onNext({ passengers });
    }
  };

  return (
    <div className="module-container">
      <div className="luxury-card pattern-background">
        <div className="luxury-card-header">
          <h2 className="luxury-card-title">
            Step 2: Passenger Management
          </h2>
          <p className="step-description">Add passengers manually or import from Excel</p>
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
          <form onSubmit={handleAddPassenger} className="passenger-form">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  className="form-input"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  className="form-input"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  className="form-input"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Marital Status</label>
                <select
                  name="maritalStatus"
                  className="form-select"
                  value={formData.maritalStatus}
                  onChange={handleChange}
                >
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Age *</label>
                <input
                  type="number"
                  name="age"
                  className="form-input"
                  value={formData.age}
                  onChange={handleChange}
                  min="1"
                  max="120"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Gender</label>
                <select
                  name="gender"
                  className="form-select"
                  value={formData.gender}
                  onChange={handleChange}
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">ID/Passport Number *</label>
                <input
                  type="text"
                  name="idNumber"
                  className="form-input"
                  value={formData.idNumber}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Photo Upload</label>
                <input
                  type="file"
                  className="form-input"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-gold">
              + Add Passenger
            </button>
          </form>
        )}

        {/* Excel Mode */}
        {isExcelMode && (
          <div className="excel-upload-section">
            <div className="excel-instructions">
              <h4>📊 Import Passengers from Excel</h4>
              <ol>
                <li>Download the Excel template</li>
                <li>Fill in passenger information</li>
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

        {/* Passengers List */}
        {passengers.length > 0 && (
          <div className="passengers-list">
            <h3 className="section-title">
              <span className="gold-icon">👥</span>
              Added Passengers ({passengers.length})
            </h3>
            
            <div className="table-wrapper">
              <table className="luxury-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Age</th>
                    <th>Gender</th>
                    <th>ID Number</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {passengers.map((passenger) => (
                    <tr key={passenger.id}>
                      <td>{passenger.firstName} {passenger.lastName}</td>
                      <td>{passenger.phone}</td>
                      <td>{passenger.age}</td>
                      <td>{passenger.gender}</td>
                      <td>{passenger.idNumber}</td>
                      <td>
                        <button
                          className="btn-delete"
                          onClick={() => removePassenger(passenger.id)}
                        >
                          ❌
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="form-actions flex-between">
          <button type="button" className="btn btn-secondary" onClick={onBack}>
            ← Back
          </button>
          <button type="button" className="btn btn-primary" onClick={handleNext}>
            Continue to Flight Schedule →
          </button>
        </div>
      </div>
    </div>
  );
};

export default PassengerManagement;
