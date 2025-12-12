import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';
import Notification from '../Notification';
import './StepStyles.css';

function PassengerManifestStep({ processData, onNext, onBack }) {
  const [passengers, setPassengers] = useState(processData?.passengers || []);
  const [currentPassenger, setCurrentPassenger] = useState({
    firstName: '',
    lastName: '',
    passportNumber: '',
    nationality: '',
    dateOfBirth: '',
    gender: '',
    maritalStatus: '',
    phoneNumber: '',
    photo: '',
    passportIdPhoto: ''
  });
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);
  const [notification, setNotification] = useState(null);

  const showNotification = (message, type) => {
    setNotification({ message, type });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentPassenger(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e, fieldName) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCurrentPassenger(prev => ({
          ...prev,
          [fieldName]: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const validatePassenger = () => {
    const newErrors = {};
    
    if (!currentPassenger.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }
    
    if (!currentPassenger.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }
    
    if (!currentPassenger.passportNumber.trim()) {
      newErrors.passportNumber = 'Passport number is required';
    }
    
    if (!currentPassenger.nationality) {
      newErrors.nationality = 'Nationality is required';
    }
    
    if (!currentPassenger.dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
    }
    
    if (!currentPassenger.gender) {
      newErrors.gender = 'Gender is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddPassenger = () => {
    if (validatePassenger()) {
      setPassengers([...passengers, { ...currentPassenger, id: Date.now() }]);
      setCurrentPassenger({
        firstName: '',
        lastName: '',
        passportNumber: '',
        nationality: '',
        dateOfBirth: '',
        gender: '',
        maritalStatus: '',
        phoneNumber: '',
        photo: '',
        passportIdPhoto: ''
      });
      setErrors({});
    }
  };

  const handleRemovePassenger = (id) => {
    setPassengers(passengers.filter(p => p.id !== id));
  };

  const handleExcelImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      // Read file as ArrayBuffer
      const arrayBuffer = await file.arrayBuffer();
      
      // Use ExcelJS to read the workbook
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(arrayBuffer);
      
      const worksheet = workbook.getWorksheet(1);
      if (!worksheet) {
        showNotification('No worksheet found in Excel file', 'error');
        return;
      }

      // Helper function to compress image immediately
      const compressImage = (dataUrl) => {
        return new Promise((resolve) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_SIZE = 600; // Smaller size for better storage
            let width = img.width;
            let height = img.height;

            if (width > height) {
              if (width > MAX_SIZE) {
                height *= MAX_SIZE / width;
                width = MAX_SIZE;
              }
            } else {
              if (height > MAX_SIZE) {
                width *= MAX_SIZE / height;
                height = MAX_SIZE;
              }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            
            // Compress to 60% quality JPEG
            resolve(canvas.toDataURL('image/jpeg', 0.6));
          };
          img.onerror = () => resolve(dataUrl);
          img.src = dataUrl;
        });
      };

      // Extract all images from the worksheet and compress them
      const imageMap = new Map();
      const imagePromises = [];
      
      worksheet.getImages().forEach((image) => {
        const img = workbook.getImage(image.imageId);
        if (img && img.buffer) {
          const base64 = btoa(
            new Uint8Array(img.buffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
          );
          
          let mimeType = 'image/png';
          if (img.extension === 'jpeg' || img.extension === 'jpg') mimeType = 'image/jpeg';
          else if (img.extension === 'png') mimeType = 'image/png';
          else if (img.extension === 'gif') mimeType = 'image/gif';
          
          const dataUrl = `data:${mimeType};base64,${base64}`;
          // ExcelJS uses 0-based rows, but worksheet.eachRow uses 1-based
          // So we add 1 to match: nativeRow 0 = header (row 1), nativeRow 1 = first data (row 2)
          const rowIndex = image.range.tl.nativeRow + 1;
          const colIndex = image.range.tl.nativeCol;
          const key = `${rowIndex}_${colIndex}`;
          
          const colName = colIndex === 8 ? 'I (Passenger Photo)' : colIndex === 9 ? 'J (ID/Passport)' : `Col ${colIndex}`;
          console.log(`📸 Image: nativeRow=${image.range.tl.nativeRow} nativeCol=${colIndex} -> KEY="${key}" [${colName}]`);
          
          // Compress and store
          imagePromises.push(
            compressImage(dataUrl).then(compressed => {
              imageMap.set(key, compressed);
              console.log(`✅ Compressed & stored: KEY="${key}" (${compressed.length} chars)`);
            })
          );
        }
      });

      // Wait for all images to be compressed
      await Promise.all(imagePromises);
      console.log(`\n🎯 TOTAL IMAGES COMPRESSED: ${imageMap.size}`);
      console.log('📋 ALL IMAGE KEYS:', Array.from(imageMap.keys()).sort());

      // Get header row to find column indices
      const headerRow = worksheet.getRow(1);
      const headers = {};
      headerRow.eachCell((cell, colNumber) => {
        headers[cell.value] = colNumber;
      });

      console.log('\n📊 Headers found:', headers);
      console.log('📏 Worksheet rowCount:', worksheet.rowCount);

      // Find the maximum row number from images (since images might be in rows beyond text data)
      let maxRow = worksheet.rowCount;
      imageMap.forEach((value, key) => {
        const [rowNum] = key.split('_').map(Number);
        if (rowNum > maxRow) maxRow = rowNum;
      });
      console.log('🎯 Max row (including images):', maxRow);
      console.log('\n━━━━━━━━━━━ PROCESSING PASSENGERS ━━━━━━━━━━━\n');

      const validPassengers = [];
      const errors = [];

      // Process each data row - iterate up to maxRow to catch all passengers with images
      for (let rowNumber = 2; rowNumber <= maxRow; rowNumber++) {
        const row = worksheet.getRow(rowNumber);
        
        const firstName = row.getCell(headers['First Name'] || 1).value || '';
        const lastName = row.getCell(headers['Last Name'] || 2).value || '';

        console.log(`\n👤 ROW ${rowNumber}: ${firstName || '(empty)'} ${lastName || '(empty)'}`);

        if (!firstName || !lastName) {
          console.log(`⏭️  SKIPPING - No name data`);
          if (firstName || lastName) {
            errors.push(`Row ${rowNumber}: First Name and Last Name are required`);
          }
          continue;
        }

        // Look for images - ALWAYS use columns 8 and 9 (I and J) regardless of headers
        // This is because images are embedded at fixed column positions
        const photoColIndex = 8; // Column I in Excel
        const idColIndex = 9;    // Column J in Excel
        
        const photoKey = `${rowNumber}_${photoColIndex}`;
        const idKey = `${rowNumber}_${idColIndex}`;
        
        console.log(`   🔑 Looking for: photoKey="${photoKey}" idKey="${idKey}"`);
        
        const embeddedPhoto = imageMap.get(photoKey) || '';
        const embeddedId = imageMap.get(idKey) || '';
        
        console.log(`   ${embeddedPhoto ? '✅' : '❌'} Photo: ${embeddedPhoto ? embeddedPhoto.length + ' chars' : 'NOT FOUND'}`);
        console.log(`   ${embeddedId ? '✅' : '❌'} ID: ${embeddedId ? embeddedId.length + ' chars' : 'NOT FOUND'}`);
        
        // Fallback to text data if no embedded images (columns 9 and 10 in Excel = I and J)
        const textPhoto = row.getCell(9).value || '';
        const textId = row.getCell(10).value || '';
        
        const photoData = embeddedPhoto || textPhoto;
        const idData = embeddedId || textId;
        
        console.log(`✅ Row ${rowNumber}: ${firstName} ${lastName}`, {
          embeddedPhoto: embeddedPhoto ? `${embeddedPhoto.substring(0, 30)}... (${embeddedPhoto.length} chars)` : 'NONE',
          embeddedId: embeddedId ? `${embeddedId.substring(0, 30)}... (${embeddedId.length} chars)` : 'NONE',
          finalPhotoLength: photoData.length,
          finalIdLength: idData.length
        });

        validPassengers.push({
          id: Date.now() + rowNumber,
          firstName: String(firstName),
          lastName: String(lastName),
          fullName: `${firstName} ${lastName}`,
          passportNumber: String(row.getCell(headers['Passport Number'] || 3).value || ''),
          nationality: String(row.getCell(headers['Nationality'] || 4).value || ''),
          dateOfBirth: row.getCell(headers['Date of Birth'] || 5).value || '',
          gender: String(row.getCell(headers['Gender'] || 6).value || ''),
          maritalStatus: String(row.getCell(headers['Marital Status'] || 7).value || ''),
          phoneNumber: String(row.getCell(headers['Phone Number'] || 8).value || ''),
          // Map to ALL field name variations
          photo: photoData,
          passengerPhoto: photoData,
          passportIdPhoto: idData,
          idPassportCopy: idData
        });
      }

      if (validPassengers.length > 0) {
          setPassengers(prev => [...prev, ...validPassengers]);
          showNotification(`Successfully imported ${validPassengers.length} passenger(s)`, 'success');
          if (errors.length > 0) {
            console.warn('Import warnings:', errors);
          }
        } else {
          showNotification('No valid passenger data found in the Excel file', 'error');
        }

        if (errors.length > 0 && validPassengers.length === 0) {
          showNotification(errors[0], 'error');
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

  const handleNext = () => {
    if (passengers.length === 0) {
      alert('Please add at least one passenger');
      return;
    }
    
    onNext({ passengers });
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
        <h2>Add Passengers</h2>
        <p>Add travelers to your group</p>
      </div>

      {/* Excel Import Section */}
      <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(173, 140, 82, 0.05)', border: '2px dashed #AD8C52', borderRadius: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
          <svg width="24" height="24" fill="none" stroke="#AD8C52" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          <div>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600, color: '#AD8C52' }}>Import from Excel</h3>
            <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.875rem', color: '#6B7280' }}>Upload an Excel file to import multiple passengers at once</p>
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls"
          onChange={handleExcelImport}
          style={{ display: 'none' }}
          id="passenger-excel-input"
        />
        <label
          htmlFor="passenger-excel-input"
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
        {/* Add Passenger Form */}
        <div className="form-section">
          <h3>
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Passenger Information
          </h3>

          <div className="form-row">
            <div className="form-group">
              <label>First Name <span className="required">*</span></label>
              <input
                type="text"
                name="firstName"
                value={currentPassenger.firstName}
                onChange={handleInputChange}
                className={errors.firstName ? 'error' : ''}
              />
              {errors.firstName && <span className="error-message">{errors.firstName}</span>}
            </div>

            <div className="form-group">
              <label>Last Name <span className="required">*</span></label>
              <input
                type="text"
                name="lastName"
                value={currentPassenger.lastName}
                onChange={handleInputChange}
                className={errors.lastName ? 'error' : ''}
              />
              {errors.lastName && <span className="error-message">{errors.lastName}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Passport Number <span className="required">*</span></label>
              <input
                type="text"
                name="passportNumber"
                value={currentPassenger.passportNumber}
                onChange={handleInputChange}
                className={errors.passportNumber ? 'error' : ''}
              />
              {errors.passportNumber && <span className="error-message">{errors.passportNumber}</span>}
            </div>

            <div className="form-group">
              <label>Nationality <span className="required">*</span></label>
              <select
                name="nationality"
                value={currentPassenger.nationality}
                onChange={handleInputChange}
                className={errors.nationality ? 'error' : ''}
              >
                <option value="">Select Nationality</option>
                <option value="American">American</option>
                <option value="British">British</option>
                <option value="Canadian">Canadian</option>
                <option value="French">French</option>
                <option value="German">German</option>
                <option value="Indian">Indian</option>
                <option value="Indonesian">Indonesian</option>
                <option value="Malaysian">Malaysian</option>
                <option value="Pakistani">Pakistani</option>
                <option value="Saudi">Saudi</option>
                <option value="Turkish">Turkish</option>
              </select>
              {errors.nationality && <span className="error-message">{errors.nationality}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Date of Birth <span className="required">*</span></label>
              <input
                type="date"
                name="dateOfBirth"
                value={currentPassenger.dateOfBirth}
                onChange={handleInputChange}
                className={errors.dateOfBirth ? 'error' : ''}
              />
              {errors.dateOfBirth && <span className="error-message">{errors.dateOfBirth}</span>}
            </div>

            <div className="form-group">
              <label>Gender <span className="required">*</span></label>
              <select
                name="gender"
                value={currentPassenger.gender}
                onChange={handleInputChange}
                className={errors.gender ? 'error' : ''}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              {errors.gender && <span className="error-message">{errors.gender}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Marital Status</label>
              <select
                name="maritalStatus"
                value={currentPassenger.maritalStatus}
                onChange={handleInputChange}
              >
                <option value="">Select Marital Status</option>
                <option value="Single">Single</option>
                <option value="Married">Married</option>
              </select>
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phoneNumber"
                value={currentPassenger.phoneNumber}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Passenger Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, 'photo')}
              />
              {currentPassenger.photo && (
                <div style={{ marginTop: '0.5rem' }}>
                  <img src={currentPassenger.photo} alt="Preview" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px' }} />
                </div>
              )}
            </div>

            <div className="form-group">
              <label>Passport/ID Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, 'passportIdPhoto')}
              />
              {currentPassenger.passportIdPhoto && (
                <div style={{ marginTop: '0.5rem' }}>
                  <img src={currentPassenger.passportIdPhoto} alt="Preview" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px' }} />
                </div>
              )}
            </div>
          </div>

          <button 
            type="button" 
            onClick={handleAddPassenger}
            className="btn-primary"
            style={{ marginTop: '1rem' }}
          >
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Passenger
          </button>
        </div>

        {/* Passengers List */}
        {passengers.length > 0 && (
          <div className="form-section">
            <h3>
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Added Passengers ({passengers.length})
            </h3>

            <div style={{ display: 'grid', gap: '1rem' }}>
              {passengers.map((passenger) => (
                <div
                  key={passenger.id}
                  style={{
                    padding: '1rem',
                    background: 'rgba(173, 140, 82, 0.05)',
                    border: '2px solid rgba(173, 140, 82, 0.15)',
                    borderRadius: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.25rem' }}>
                      {passenger.firstName} {passenger.lastName}
                    </div>
                    <div style={{ fontSize: '0.875rem', color: '#6B7280' }}>
                      {passenger.passportNumber} • {passenger.nationality} • {passenger.gender}
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemovePassenger(passenger.id)}
                    style={{
                      padding: '0.5rem',
                      background: '#DC2626',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.25rem'
                    }}
                  >
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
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

export default PassengerManifestStep;
