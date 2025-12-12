import React, { useState, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';
import Notification from '../Notification';
import './StepStyles.css';

function AccommodationStep({ processData, onNext, onBack }) {
  const [accommodations, setAccommodations] = useState({
    makkah: processData?.accommodations?.makkah || {
      hotelId: '',
      checkIn: '',
      checkInTime: '',
      checkOut: '',
      checkOutTime: ''
    },
    madinah: processData?.accommodations?.madinah || {
      hotelId: '',
      checkIn: '',
      checkInTime: '',
      checkOut: '',
      checkOutTime: ''
    }
  });

  const [hotels, setHotels] = useState([]);
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type) => {
    setNotification({ message, type });
  };

  useEffect(() => {
    loadHotels();
  }, []);

  const loadHotels = () => {
    // Load hotels from operations (hotelsList)
    const operationsHotels = localStorage.getItem('hotelsList');
    if (operationsHotels) {
      setHotels(JSON.parse(operationsHotels));
    }
  };

  const getMakkahHotels = () => hotels.filter(h => h.city === 'Makkah');
  const getMadinahHotels = () => hotels.filter(h => h.city === 'Madinah');

  const handleInputChange = (city, field, value) => {
    setAccommodations(prev => ({
      ...prev,
      [city]: {
        ...prev[city],
        [field]: value
      }
    }));

    if (errors[`${city}.${field}`]) {
      setErrors(prev => ({ ...prev, [`${city}.${field}`]: '' }));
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
          const newAccommodations = { ...accommodations };
          const validationErrors = [];
          
          jsonData.forEach((row, index) => {
            const rowNum = index + 2;
            const city = (row['City'] || row['city'] || '').toLowerCase();
            const hotelName = row['Hotel Name'] || row['hotelName'] || '';
            
            if (city === 'makkah' || city === 'mecca') {
              // Find hotel by name
              const hotel = hotels.find(h => 
                (h.name || h.hotelName || '').toLowerCase() === hotelName.toLowerCase() && 
                h.city === 'Makkah'
              );
              
              if (!hotel && hotelName) {
                validationErrors.push(`Row ${rowNum}: Hotel "${hotelName}" not found in Makkah. Please add it in Operations first or use an existing hotel name.`);
              }
              
              newAccommodations.makkah = {
                hotelId: hotel ? hotel.id : '',
                checkIn: row['Check-in Date'] || row['checkIn'] || '',
                checkInTime: row['Check-in Time'] || row['checkInTime'] || '',
                checkOut: row['Check-out Date'] || row['checkOut'] || '',
                checkOutTime: row['Check-out Time'] || row['checkOutTime'] || ''
              };
            } else if (city === 'madinah' || city === 'medina') {
              const hotel = hotels.find(h => 
                (h.name || h.hotelName || '').toLowerCase() === hotelName.toLowerCase() && 
                h.city === 'Madinah'
              );
              
              if (!hotel && hotelName) {
                validationErrors.push(`Row ${rowNum}: Hotel "${hotelName}" not found in Madinah. Please add it in Operations first or use an existing hotel name.`);
              }
              
              newAccommodations.madinah = {
                hotelId: hotel ? hotel.id : '',
                checkIn: row['Check-in Date'] || row['checkIn'] || '',
                checkInTime: row['Check-in Time'] || row['checkInTime'] || '',
                checkOut: row['Check-out Date'] || row['checkOut'] || '',
                checkOutTime: row['Check-out Time'] || row['checkOutTime'] || ''
              };
            }
          });
          
          if (validationErrors.length > 0) {
            showNotification(validationErrors[0], 'error');
            console.warn('Hotel validation errors:', validationErrors);
          } else {
            setAccommodations(newAccommodations);
            showNotification('Accommodation data imported successfully', 'success');
          }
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

  const validateAccommodations = () => {
    const newErrors = {};

    // Validate Makkah hotel
    if (!accommodations.makkah.hotelId) {
      newErrors['makkah.hotelId'] = 'Hotel is required';
    }
    if (!accommodations.makkah.checkIn) {
      newErrors['makkah.checkIn'] = 'Check-in date is required';
    }
    if (!accommodations.makkah.checkInTime) {
      newErrors['makkah.checkInTime'] = 'Check-in time is required';
    }
    if (!accommodations.makkah.checkOut) {
      newErrors['makkah.checkOut'] = 'Check-out date is required';
    }
    if (!accommodations.makkah.checkOutTime) {
      newErrors['makkah.checkOutTime'] = 'Check-out time is required';
    }

    // Validate Madinah hotel
    if (!accommodations.madinah.hotelId) {
      newErrors['madinah.hotelId'] = 'Hotel is required';
    }
    if (!accommodations.madinah.checkIn) {
      newErrors['madinah.checkIn'] = 'Check-in date is required';
    }
    if (!accommodations.madinah.checkInTime) {
      newErrors['madinah.checkInTime'] = 'Check-in time is required';
    }
    if (!accommodations.madinah.checkOut) {
      newErrors['madinah.checkOut'] = 'Check-out date is required';
    }
    if (!accommodations.madinah.checkOutTime) {
      newErrors['madinah.checkOutTime'] = 'Check-out time is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateAccommodations()) {
      onNext({ accommodations });
    }
  };

  const renderHotelForm = (city, title, icon) => {
    const hotel = accommodations[city];
    const availableHotels = city === 'makkah' ? getMakkahHotels() : getMadinahHotels();
    
    return (
      <div className="form-section">
        <h3>
          {icon}
          {title}
        </h3>

        <div className="form-group">
          <label>Select Hotel <span className="required">*</span></label>
          <select
            value={hotel.hotelId}
            onChange={(e) => handleInputChange(city, 'hotelId', e.target.value)}
            className={errors[`${city}.hotelId`] ? 'error' : ''}
          >
            <option value="">Select a hotel</option>
            {availableHotels.map(h => (
              <option key={h.id} value={h.id}>{h.name || h.hotelName}</option>
            ))}
          </select>
          {errors[`${city}.hotelId`] && (
            <span className="error-message">{errors[`${city}.hotelId`]}</span>
          )}
          {availableHotels.length === 0 && (
            <span className="info-message" style={{ color: '#6B7280', fontSize: '0.875rem', marginTop: '0.25rem', display: 'block' }}>
              No hotels found for {city === 'makkah' ? 'Makkah' : 'Madinah'}. Please add hotels in Operations first.
            </span>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Check-in Date <span className="required">*</span></label>
            <input
              type="date"
              value={hotel.checkIn}
              onChange={(e) => handleInputChange(city, 'checkIn', e.target.value)}
              className={errors[`${city}.checkIn`] ? 'error' : ''}
            />
            {errors[`${city}.checkIn`] && (
              <span className="error-message">{errors[`${city}.checkIn`]}</span>
            )}
          </div>

          <div className="form-group">
            <label>Check-in Time <span className="required">*</span></label>
            <input
              type="time"
              value={hotel.checkInTime}
              onChange={(e) => handleInputChange(city, 'checkInTime', e.target.value)}
              className={errors[`${city}.checkInTime`] ? 'error' : ''}
            />
            {errors[`${city}.checkInTime`] && (
              <span className="error-message">{errors[`${city}.checkInTime`]}</span>
            )}
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Check-out Date <span className="required">*</span></label>
            <input
              type="date"
              value={hotel.checkOut}
              onChange={(e) => handleInputChange(city, 'checkOut', e.target.value)}
              className={errors[`${city}.checkOut`] ? 'error' : ''}
            />
            {errors[`${city}.checkOut`] && (
              <span className="error-message">{errors[`${city}.checkOut`]}</span>
            )}
          </div>

          <div className="form-group">
            <label>Check-out Time <span className="required">*</span></label>
            <input
              type="time"
              value={hotel.checkOutTime}
              onChange={(e) => handleInputChange(city, 'checkOutTime', e.target.value)}
              className={errors[`${city}.checkOutTime`] ? 'error' : ''}
            />
            {errors[`${city}.checkOutTime`] && (
              <span className="error-message">{errors[`${city}.checkOutTime`]}</span>
            )}
          </div>
        </div>

      </div>
    );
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
        <h2>Accommodation</h2>
        <p>Configure hotels for Makkah and Madinah</p>
      </div>

      {/* Excel Import Section */}
      <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(173, 140, 82, 0.05)', border: '2px dashed #AD8C52', borderRadius: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
          <svg width="24" height="24" fill="none" stroke="#AD8C52" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <div>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: '#AD8C52' }}>Import from Excel</h3>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', color: '#6B7280' }}>Upload an Excel file to populate accommodation details</p>
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={handleExcelImport}
          style={{ display: 'none' }}
          id="accommodation-excel-input"
        />
        <label
          htmlFor="accommodation-excel-input"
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
        {renderHotelForm('makkah', 'Makkah Hotel', (
          <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        ))}

        {renderHotelForm('madinah', 'Madinah Hotel', (
          <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
        ))}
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

export default AccommodationStep;
