import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';
import Notification from '../components/Notification';
import './PassengersPage.css';

const PassengersPage = () => {
  const navigate = useNavigate();
  const [passengers, setPassengers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [passengerToDelete, setPassengerToDelete] = useState(null);
  const [selectedPassengers, setSelectedPassengers] = useState([]);
  const [notification, setNotification] = useState(null);
  const fileInputRef = useRef(null);
  const passengersPerPage = 10;

  const showNotification = (message, type) => {
    setNotification({ message, type });
  };

  useEffect(() => {
    loadPassengers();
    loadGroups();
  }, []);

  const loadPassengers = () => {
    const stored = localStorage.getItem('passengers');
    if (stored) {
      setPassengers(JSON.parse(stored));
    }
  };

  const loadGroups = () => {
    const allGroups = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith('group_')) {
        const group = JSON.parse(localStorage.getItem(key));
        allGroups.push(group);
      }
    }
    setGroups(allGroups);
  };

  const handleExcelImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(arrayBuffer);
      
      const worksheet = workbook.getWorksheet(1);
      if (!worksheet) {
        showNotification('No worksheet found in Excel file', 'error');
        return;
      }

      // Extract embedded images
      const imageMap = new Map();
      worksheet.getImages().forEach((image) => {
        const img = workbook.getImage(image.imageId);
        if (img && img.buffer) {
          const base64 = btoa(
            new Uint8Array(img.buffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
          );
          let mimeType = 'image/png';
          if (img.extension === 'jpeg' || img.extension === 'jpg') mimeType = 'image/jpeg';
          else if (img.extension === 'png') mimeType = 'image/png';
          
          const dataUrl = `data:${mimeType};base64,${base64}`;
          const key = `${image.range.tl.nativeRow}_${image.range.tl.nativeCol}`;
          imageMap.set(key, dataUrl);
        }
      });

      console.log(`📸 Found ${imageMap.size} embedded images`);

      // Get headers
      const headerRow = worksheet.getRow(1);
      const headers = {};
      headerRow.eachCell((cell, colNumber) => {
        headers[cell.value] = colNumber;
      });

      const validPassengers = [];
      const errors = [];

      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;

        const firstName = row.getCell(headers['First Name'] || 1).value || '';
        const lastName = row.getCell(headers['Last Name'] || 2).value || '';

        if (!firstName || !lastName) {
          if (firstName || lastName) {
            errors.push(`Row ${rowNumber}: First Name and Last Name are required`);
          }
          return;
        }

        const photoCol = headers['Passenger Photo'] || headers['Photo'] || 9;
        const idCol = headers['ID Passport Copy'] || headers['ID Copy'] || 10;
        
        const embeddedPhoto = imageMap.get(`${rowNumber}_${photoCol}`) || '';
        const embeddedId = imageMap.get(`${rowNumber}_${idCol}`) || '';
        
        const textPhoto = row.getCell(photoCol).value || '';
        const textId = row.getCell(idCol).value || '';
        
        const photoData = embeddedPhoto || textPhoto;
        const idData = embeddedId || textId;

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
          photo: photoData,
          passengerPhoto: photoData,
          passportIdPhoto: idData,
          idPassportCopy: idData,
          groupId: null
        });
      });

      if (validPassengers.length > 0) {
        const updatedPassengers = [...passengers, ...validPassengers];
        setPassengers(updatedPassengers);
        localStorage.setItem('passengers', JSON.stringify(updatedPassengers));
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

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSelectPassenger = (passengerId) => {
    setSelectedPassengers(prev => {
      if (prev.includes(passengerId)) {
        return prev.filter(id => id !== passengerId);
      }
      return [...prev, passengerId];
    });
  };

  const handleSelectAll = () => {
    if (selectedPassengers.length === currentPassengers.length) {
      setSelectedPassengers([]);
    } else {
      setSelectedPassengers(currentPassengers.map(p => p.id));
    }
  };

  const handleDeleteSelected = () => {
    if (selectedPassengers.length === 0) return;
    const updated = passengers.filter(p => !selectedPassengers.includes(p.id));
    setPassengers(updated);
    localStorage.setItem('passengers', JSON.stringify(updated));
    showNotification(`Successfully deleted ${selectedPassengers.length} passenger(s)`, 'success');
    setSelectedPassengers([]);
  };

  const getGroupName = (groupId) => {
    if (!groupId) return 'No Group';
    const group = groups.find(g => String(g.id) === String(groupId));
    return group ? group.groupName : 'No Group';
  };

  const getNationality = (groupId) => {
    if (!groupId) return '-';
    const group = groups.find(g => String(g.id) === String(groupId));
    return group ? group.nationality : '-';
  };

  const calculateAge = (dob) => {
    if (!dob) return 0;
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const stats = {
    total: passengers.length,
    male: passengers.filter(p => p.gender === 'Male').length,
    female: passengers.filter(p => p.gender === 'Female').length,
    avgAge: passengers.length > 0 
      ? Math.round(passengers.reduce((sum, p) => sum + calculateAge(p.dateOfBirth), 0) / passengers.length)
      : 0
  };

  const handleDeletePassenger = (passenger) => {
    setPassengerToDelete(passenger);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (passengerToDelete) {
      const updated = passengers.filter(p => p.id !== passengerToDelete.id);
      setPassengers(updated);
      localStorage.setItem('passengers', JSON.stringify(updated));
      setShowDeleteModal(false);
      setPassengerToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setPassengerToDelete(null);
  };

  const handleEditPassenger = (id) => {
    navigate(`/passengers/edit/${id}`);
  };

  const getFullName = (passenger) => {
    if (passenger.fullName) return passenger.fullName;
    if (passenger.firstName && passenger.lastName) {
      return `${passenger.firstName} ${passenger.lastName}`;
    }
    return passenger.firstName || passenger.lastName || 'Unknown';
  };

  const getInitials = (name) => {
    if (!name) return '??';
    const names = name.split(' ');
    return names.map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const filteredPassengers = passengers.filter(p => {
    const fullName = getFullName(p).toLowerCase();
    const searchLower = searchTerm.toLowerCase();
    return fullName.includes(searchLower) ||
      p.passportNumber?.toLowerCase().includes(searchLower) ||
      p.phoneNumber?.includes(searchTerm);
  });

  // Pagination
  const indexOfLastPassenger = currentPage * passengersPerPage;
  const indexOfFirstPassenger = indexOfLastPassenger - passengersPerPage;
  const currentPassengers = filteredPassengers.slice(indexOfFirstPassenger, indexOfLastPassenger);
  const totalPages = Math.ceil(filteredPassengers.length / passengersPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="passengers-page">
      {notification && (
        <Notification
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}

      {/* Header */}
      <div className="passengers-header">
        <div className="header-left">
          <h1>Passengers</h1>
          <p>Manage all passenger information and documentation</p>
        </div>
        <div className="header-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleExcelImport}
            style={{ display: 'none' }}
            id="passenger-import-excel"
          />
          <label htmlFor="passenger-import-excel" className="btn-import" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" y1="3" x2="12" y2="15"></line>
            </svg>
            Import Excel
          </label>
          <button className="btn-add" onClick={() => navigate('/passengers/add')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
            Add Passenger
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-content">
            <p className="stat-label">Total Passengers</p>
            <h2 className="stat-value">{stats.total}</h2>
          </div>
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-content">
            <p className="stat-label">Male</p>
            <h2 className="stat-value">{stats.male}</h2>
          </div>
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-content">
            <p className="stat-label">Female</p>
            <h2 className="stat-value">{stats.female}</h2>
          </div>
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-content">
            <p className="stat-label">Avg Age</p>
            <h2 className="stat-value">{stats.avgAge}</h2>
          </div>
          <div className="stat-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="passengers-search">
        {selectedPassengers.length > 0 && (
          <button className="btn-delete-selected" onClick={handleDeleteSelected} style={{
            padding: '0.625rem 1.25rem',
            background: '#EF4444',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontWeight: 600,
            fontSize: '0.875rem'
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
            Delete Selected ({selectedPassengers.length})
          </button>
        )}
        <div className="search-wrapper">
          <div className="search-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"></circle>
              <path d="m21 21-4.35-4.35"></path>
            </svg>
          </div>
          <input
            type="text"
            className="search-input"
            placeholder="Search by name, passport number, phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      
      </div>

      {/* Passengers Table */}
      <div className="passengers-table-wrapper">
        {filteredPassengers.length === 0 ? (
          <div className="empty-state">
            <p>No passengers found. Click "Add Passenger" to create one.</p>
          </div>
        ) : (
          <table className="passengers-table">
            <thead>
              <tr>
                <th style={{ width: '50px' }}>
                  <input
                    type="checkbox"
                    checked={selectedPassengers.length === currentPassengers.length && currentPassengers.length > 0}
                    onChange={handleSelectAll}
                    style={{ cursor: 'pointer', width: '18px', height: '18px' }}
                  />
                </th>
                <th>Passenger</th>
                <th>Contact</th>
                <th>Details</th>
                <th>Group</th>
                <th>Passport</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {currentPassengers.map(passenger => (
                <tr key={passenger.id} style={{ background: selectedPassengers.includes(passenger.id) ? 'rgba(173, 140, 82, 0.05)' : 'transparent' }}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedPassengers.includes(passenger.id)}
                      onChange={() => handleSelectPassenger(passenger.id)}
                      style={{ cursor: 'pointer', width: '18px', height: '18px' }}
                    />
                  </td>
                  <td>
                    <div className="passenger-cell">
                      {(passenger.photo || passenger.passengerPhoto) ? (
                        <img 
                          src={passenger.passengerPhoto || passenger.photo} 
                          alt={getFullName(passenger)}
                          className="passenger-avatar"
                          style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover' }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                            e.target.nextElementSibling.style.display = 'flex';
                          }}
                        />
                      ) : null}
                      <div className="passenger-avatar" style={{ display: (passenger.photo || passenger.passengerPhoto) ? 'none' : 'flex' }}>{getInitials(getFullName(passenger))}</div>
                      <div>
                        <div className="passenger-name">{getFullName(passenger)}</div>
                        <div className="passenger-nationality">{getNationality(passenger.groupId)}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="contact-cell">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                      </svg>
                      <span>{passenger.phoneNumber}</span>
                    </div>
                  </td>
                  <td>
                    <div className="details-cell">
                      <div className="detail-primary">{passenger.gender}</div>
                      <div className="detail-secondary">{passenger.age || calculateAge(passenger.dateOfBirth)} years</div>
                      <div className="detail-tertiary">{passenger.maritalStatus}</div>
                    </div>
                  </td>
                  <td>
                    <span className="group-badge">{getGroupName(passenger.groupId)}</span>
                  </td>
                  <td>
                    <div className="passport-cell">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                        <polyline points="14 2 14 8 20 8"></polyline>
                      </svg>
                      <span>{passenger.passportNumber}</span>
                    </div>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="btn-edit-row"
                        onClick={() => handleEditPassenger(passenger.id)}
                        title="Edit passenger"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                      </button>
                      <button 
                        className="btn-delete-row"
                        onClick={() => handleDeletePassenger(passenger)}
                        title="Delete passenger"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {filteredPassengers.length > passengersPerPage && (
        <div className="pagination">
          <button 
            className="pagination-btn"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
            Previous
          </button>
          
          <div className="pagination-numbers">
            {[...Array(totalPages)].map((_, index) => {
              const pageNumber = index + 1;
              // Show first page, last page, current page, and pages around current
              if (
                pageNumber === 1 ||
                pageNumber === totalPages ||
                (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
              ) {
                return (
                  <button
                    key={pageNumber}
                    className={`pagination-number ${currentPage === pageNumber ? 'active' : ''}`}
                    onClick={() => handlePageChange(pageNumber)}
                  >
                    {pageNumber}
                  </button>
                );
              } else if (pageNumber === currentPage - 2 || pageNumber === currentPage + 2) {
                return <span key={pageNumber} className="pagination-ellipsis">...</span>;
              }
              return null;
            })}
          </div>

          <button 
            className="pagination-btn"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={cancelDelete}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="12" y1="8" x2="12" y2="12"></line>
                  <line x1="12" y1="16" x2="12.01" y2="16"></line>
                </svg>
                Delete Passenger
              </h3>
            </div>
            <div className="modal-body">
              <p className="confirmation-message">
                Are you sure you want to delete <strong>{passengerToDelete?.fullName}</strong>? This action cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn-modal-cancel" onClick={cancelDelete}>
                Cancel
              </button>
              <button className="btn-modal-delete" onClick={confirmDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PassengersPage;
