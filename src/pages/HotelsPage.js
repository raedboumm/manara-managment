import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import './HotelsPage.css';

const HotelsPage = () => {
  const navigate = useNavigate();
  const [hotels, setHotels] = useState([]);
  const [filteredHotels, setFilteredHotels] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [hotelToDelete, setHotelToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadHotels();
  }, []);

  useEffect(() => {
    filterHotels();
  }, [hotels, searchTerm]);

  const loadHotels = () => {
    const stored = localStorage.getItem('hotels');
    if (stored) {
      const hotelsData = JSON.parse(stored);
      setHotels(hotelsData);
    }
  };

  const filterHotels = () => {
    let filtered = [...hotels];

    if (searchTerm) {
      filtered = filtered.filter(hotel => 
        (hotel.hotelNameMakkah && hotel.hotelNameMakkah.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (hotel.hotelNameMadinah && hotel.hotelNameMadinah.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (hotel.cityMakkah && hotel.cityMakkah.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (hotel.cityMadinah && hotel.cityMadinah.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (hotel.groupName && hotel.groupName.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Sort by check-in date
    filtered.sort((a, b) => new Date(a.checkInDate) - new Date(b.checkInDate));

    setFilteredHotels(filtered);
  };

  const handleDeleteHotel = (hotel) => {
    setHotelToDelete(hotel);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (hotelToDelete) {
      const updated = hotels.filter(h => h.id !== hotelToDelete.id);
      setHotels(updated);
      localStorage.setItem('hotels', JSON.stringify(updated));
      setShowDeleteModal(false);
      setHotelToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setHotelToDelete(null);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const calculateDuration = (checkIn, checkOut) => {
    const date1 = new Date(checkIn);
    const date2 = new Date(checkOut);
    const diffTime = Math.abs(date2 - date1);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleImportExcel = (e) => {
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

        const importedHotels = jsonData.map((row, index) => ({
          id: Date.now() + index,
          hotelName: row['Hotel Name'] || row.hotelName || '',
          city: row.City || row.city || '',
          checkInDate: row['Check In'] || row.checkInDate || '',
          checkOutDate: row['Check Out'] || row.checkOutDate || '',
          groupName: row.Group || row.groupName || ''
        })).filter(hotel => hotel.hotelName);

        const updatedHotels = [...hotels, ...importedHotels];
        setHotels(updatedHotels);
        localStorage.setItem('hotels', JSON.stringify(updatedHotels));
        
        alert(`Successfully imported ${importedHotels.length} hotel reservations!`);
      } catch (error) {
        console.error('Error importing Excel:', error);
        alert('Error importing file. Please make sure the Excel file has the correct format.');
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = '';
  };

  const getTotalHotels = () => hotels.length;

  const getUpcomingReservation = () => {
    const now = new Date();
    
    // Create array of all check-ins with their details
    const allCheckIns = [];
    hotels.forEach(h => {
      if (h.checkInMakkah) {
        const checkInDate = new Date(h.checkInMakkah);
        if (checkInDate > now) {
          allCheckIns.push({
            date: checkInDate,
            city: 'Makkah',
            hotelName: h.hotelNameMakkah,
            time: h.checkInTimeMakkah || '15:00'
          });
        }
      }
      if (h.checkInMadinah) {
        const checkInDate = new Date(h.checkInMadinah);
        if (checkInDate > now) {
          allCheckIns.push({
            date: checkInDate,
            city: 'Madinah',
            hotelName: h.hotelNameMadinah,
            time: h.checkInTimeMadinah || '15:00'
          });
        }
      }
    });
    
    // Sort by date and return the closest one
    allCheckIns.sort((a, b) => a.date - b.date);
    return allCheckIns[0];
  };

  const upcomingReservation = getUpcomingReservation();

  return (
    <div className="hotels-page">
      <div className="page-header">
        <div>
          <h1>Hotels Management</h1>
          <p>Manage all hotel reservations and bookings</p>
        </div>
        <div className="header-actions">
          <label className="btn-import-excel">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Import Excel
            <input 
              type="file" 
              accept=".xlsx, .xls" 
              onChange={handleImportExcel}
              style={{ display: 'none' }}
            />
          </label>
          <button className="btn-add-hotel" onClick={() => navigate('/hotels/add')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Add Hotel
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-cards">
        <div className="stat-card">
          <div className="stat-icon total-hotels">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-label">Total Reservations</div>
            <div className="stat-value">{getTotalHotels()}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon next-reservation">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-label">Next Check-In</div>
            <div className="stat-value-small">
              {upcomingReservation ? (
                <>
                  <div style={{fontWeight: '600', fontSize: '0.95rem'}}>{upcomingReservation.city}: {upcomingReservation.hotelName}</div>
                  <div className="stat-sub" style={{marginTop: '0.25rem'}}>
                    {upcomingReservation.date.toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric',
                      year: 'numeric'
                    })} at {upcomingReservation.time}
                  </div>
                </>
              ) : (
                <div className="stat-empty">No upcoming reservations</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="filters-section">
        <div className="search-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"></circle>
            <path d="m21 21-4.35-4.35"></path>
          </svg>
          <input 
            type="text"
            placeholder="Search by hotel name, city, or group..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button className="clear-search" onClick={() => setSearchTerm('')}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Hotels List */}
      <div className="hotels-container">
        {filteredHotels.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏨</div>
            <h3>{hotels.length === 0 ? 'No hotel reservations' : 'No hotels match your search'}</h3>
            <p>{hotels.length === 0 ? 'Click "Add Hotel" to create your first reservation' : 'Try adjusting your search term'}</p>
          </div>
        ) : (
          <div className="hotels-grid">
            {filteredHotels.map((hotel) => (
              <div key={hotel.id} className="hotel-card">
                <div className="hotel-card-header">
                  <div className="hotel-header-left">
                    <h3 className="hotel-name">
                      Makkah: {hotel.hotelNameMakkah} | Madinah: {hotel.hotelNameMadinah}
                    </h3>
                    <div className="hotel-city">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                        <circle cx="12" cy="10" r="3"></circle>
                      </svg>
                      {hotel.cityMakkah} & {hotel.cityMadinah}
                    </div>
                  </div>
                  <div className="hotel-header-right">
                    {hotel.groupName && (
                      <span className="group-badge">{hotel.groupName}</span>
                    )}
                    <div className="action-buttons">
                      <button 
                        className="btn-edit-hotel"
                        onClick={() => navigate(`/hotels/edit/${hotel.id}`)}
                        title="Edit reservation"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                      </button>
                      <button 
                        className="btn-delete-hotel"
                        onClick={() => handleDeleteHotel(hotel)}
                        title="Delete reservation"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="hotel-dates-section">
                  <div style={{display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%'}}>
                    <div style={{fontWeight: '600', color: '#0D9488', fontSize: '0.9rem'}}>Makkah</div>
                    <div style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
                      <div className="date-box" style={{flex: 1}}>
                        <div className="date-icon">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M5 12h14M12 5l7 7-7 7"/>
                          </svg>
                        </div>
                        <div className="date-info">
                          <div className="date-label">Check In</div>
                          <div className="date-value">{formatDate(hotel.checkInMakkah)}</div>
                        </div>
                      </div>

                      <div className="duration-badge">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10"></circle>
                          <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                        {calculateDuration(hotel.checkInMakkah, hotel.checkOutMakkah)} nights
                      </div>

                      <div className="date-box" style={{flex: 1}}>
                        <div className="date-icon checkout-icon">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M19 12H5M12 19l-7-7 7-7"/>
                          </svg>
                        </div>
                        <div className="date-info">
                          <div className="date-label">Check Out</div>
                          <div className="date-value">{formatDate(hotel.checkOutMakkah)}</div>
                        </div>
                      </div>
                    </div>

                    <div style={{fontWeight: '600', color: '#0D9488', fontSize: '0.9rem', marginTop: '0.5rem'}}>Madinah</div>
                    <div style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
                      <div className="date-box" style={{flex: 1}}>
                        <div className="date-icon">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M5 12h14M12 5l7 7-7 7"/>
                          </svg>
                        </div>
                        <div className="date-info">
                          <div className="date-label">Check In</div>
                          <div className="date-value">{formatDate(hotel.checkInMadinah)}</div>
                        </div>
                      </div>

                      <div className="duration-badge">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10"></circle>
                          <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                        {calculateDuration(hotel.checkInMadinah, hotel.checkOutMadinah)} nights
                      </div>

                      <div className="date-box" style={{flex: 1}}>
                        <div className="date-icon checkout-icon">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M19 12H5M12 19l-7-7 7-7"/>
                          </svg>
                        </div>
                        <div className="date-info">
                          <div className="date-label">Check Out</div>
                          <div className="date-value">{formatDate(hotel.checkOutMadinah)}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="hotel-card-footer">
                  <button 
                    className="btn-check-rooms"
                    onClick={() => navigate(`/hotels/rooms/${hotel.id}`)}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                    </svg>
                    Check Rooms
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={cancelDelete}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                <span className="warning-icon">🗑️</span>
                Delete Hotel Reservation
              </h3>
            </div>
            <div className="modal-body">
              <p className="confirmation-message">
                Are you sure you want to delete the reservation for <strong>Makkah: {hotelToDelete?.hotelNameMakkah}</strong> and <strong>Madinah: {hotelToDelete?.hotelNameMadinah}</strong>? This action cannot be undone.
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

export default HotelsPage;
