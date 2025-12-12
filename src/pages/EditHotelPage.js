import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './HotelFormPage.css';

const EditHotelPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [groups, setGroups] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [modalType, setModalType] = useState('success');
  const [formData, setFormData] = useState({
    cityMakkah: 'Makkah',
    hotelNameMakkah: '',
    checkInMakkah: '',
    checkOutMakkah: '',
    cityMadinah: 'Madinah',
    hotelNameMadinah: '',
    checkInMadinah: '',
    checkOutMadinah: '',
    groupId: ''
  });

  useEffect(() => {
    loadGroups();
    loadHotels();
    loadHotel();
  }, [id]);

  const loadGroups = () => {
    const loadedGroups = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('group_')) {
        try {
          const group = JSON.parse(localStorage.getItem(key));
          loadedGroups.push(group);
        } catch (e) {
          console.error('Error loading group:', e);
        }
      }
    }
    setGroups(loadedGroups);
  };

  const loadHotels = () => {
    const storedHotels = localStorage.getItem('hotelsList');
    if (storedHotels) {
      setHotels(JSON.parse(storedHotels));
    }
  };

  const loadHotel = () => {
    const hotels = JSON.parse(localStorage.getItem('hotels') || '[]');
    const hotel = hotels.find(h => h.id === parseInt(id));
    
    if (hotel) {
      setFormData({
        cityMakkah: hotel.cityMakkah || '',
        hotelNameMakkah: hotel.hotelNameMakkah || '',
        checkInMakkah: hotel.checkInMakkah || '',
        checkOutMakkah: hotel.checkOutMakkah || '',
        cityMadinah: hotel.cityMadinah || '',
        hotelNameMadinah: hotel.hotelNameMadinah || '',
        checkInMadinah: hotel.checkInMadinah || '',
        checkOutMadinah: hotel.checkOutMadinah || '',
        groupId: hotel.groupId || ''
      });
    } else {
      setModalMessage('Hotel reservation not found');
      setModalType('error');
      setShowModal(true);
      setTimeout(() => navigate('/hotels'), 1500);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const calculateDuration = (checkIn, checkOut) => {
    if (checkIn && checkOut) {
      const date1 = new Date(checkIn);
      const date2 = new Date(checkOut);
      const diffTime = Math.abs(date2 - date1);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays;
    }
    return 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validation
    if (!formData.cityMakkah || !formData.hotelNameMakkah || !formData.checkInMakkah || !formData.checkOutMakkah ||
        !formData.cityMadinah || !formData.hotelNameMadinah || !formData.checkInMadinah || !formData.checkOutMadinah || !formData.groupId) {
      setModalMessage('Please fill in all required fields');
      setModalType('error');
      setShowModal(true);
      return;
    }

    // Check if check-out is after check-in for Makkah
    if (new Date(formData.checkOutMakkah) <= new Date(formData.checkInMakkah)) {
      setModalMessage('Makkah check-out date must be after check-in date');
      setModalType('error');
      setShowModal(true);
      return;
    }

    // Check if check-out is after check-in for Madinah
    if (new Date(formData.checkOutMadinah) <= new Date(formData.checkInMadinah)) {
      setModalMessage('Madinah check-out date must be after check-in date');
      setModalType('error');
      setShowModal(true);
      return;
    }

    // Get group name
    const selectedGroup = groups.find(g => g.id === parseInt(formData.groupId));
    const groupName = selectedGroup ? selectedGroup.groupName : '';

    // Update hotel reservation
    const hotels = JSON.parse(localStorage.getItem('hotels') || '[]');
    const hotelIndex = hotels.findIndex(h => h.id === parseInt(id));
    
    if (hotelIndex !== -1) {
      hotels[hotelIndex] = {
        ...hotels[hotelIndex],
        cityMakkah: formData.cityMakkah,
        hotelNameMakkah: formData.hotelNameMakkah,
        checkInMakkah: formData.checkInMakkah,
        checkOutMakkah: formData.checkOutMakkah,
        cityMadinah: formData.cityMadinah,
        hotelNameMadinah: formData.hotelNameMadinah,
        checkInMadinah: formData.checkInMadinah,
        checkOutMadinah: formData.checkOutMadinah,
        groupId: parseInt(formData.groupId),
        groupName: groupName
      };

      localStorage.setItem('hotels', JSON.stringify(hotels));
      setModalMessage('Hotel reservation updated successfully!');
      setModalType('success');
      setShowModal(true);
      setTimeout(() => navigate('/hotels'), 1500);
    } else {
      setModalMessage('Error updating hotel reservation');
      setModalType('error');
      setShowModal(true);
    }
  };

  return (
    <div className="group-initialization-page">
      <div className="breadcrumb">
        <a onClick={() => navigate('/dashboard')}>Home</a>
        <span className="separator">›</span>
        <a onClick={() => navigate('/hotels')}>Hotels</a>
        <span className="separator">›</span>
        <span className="current">Edit</span>
      </div>
      
      <div className="page-header">
        <h1>Edit Hotel Reservation</h1>
        <p>Update the hotel reservation details</p>
      </div>

      <form className="group-form" onSubmit={handleSubmit}>
        <div className="form-section">
          <h2 className="section-title">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
            Hotel Information
          </h2>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">City Makkah *</label>
              <input
                type="text"
                name="cityMakkah"
                className="form-input"
                value="Makkah"
                readOnly
                disabled
              />
            </div>

            <div className="form-group">
              <label className="form-label">Hotel Name Makkah *</label>
              <select
                name="hotelNameMakkah"
                className="form-input"
                value={formData.hotelNameMakkah}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Hotel</option>
                {hotels.filter(h => h.city === 'Makkah').length === 0 ? (
                  <option value="" disabled>No Makkah hotels added - Add in Operations</option>
                ) : (
                  hotels.filter(h => h.city === 'Makkah').map((hotel) => (
                    <option key={hotel.id} value={hotel.name}>{hotel.name}</option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">City Madinah *</label>
              <input
                type="text"
                name="cityMadinah"
                className="form-input"
                value="Madinah"
                readOnly
                disabled
              />
            </div>

            <div className="form-group">
              <label className="form-label">Hotel Name Madinah *</label>
              <select
                name="hotelNameMadinah"
                className="form-input"
                value={formData.hotelNameMadinah}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Hotel</option>
                {hotels.filter(h => h.city === 'Madinah').length === 0 ? (
                  <option value="" disabled>No Madinah hotels added - Add in Operations</option>
                ) : (
                  hotels.filter(h => h.city === 'Madinah').map((hotel) => (
                    <option key={hotel.id} value={hotel.name}>{hotel.name}</option>
                  ))
                )}
              </select>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2 className="section-title">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            Dates
          </h2>

          <h3 style={{fontSize: '1rem', fontWeight: '600', color: '#0D9488', marginBottom: '1rem'}}>Makkah Stay</h3>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Check In Makkah *</label>
              <input
                type="date"
                name="checkInMakkah"
                className="form-input"
                value={formData.checkInMakkah}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Check Out Makkah *</label>
              <input
                type="date"
                name="checkOutMakkah"
                className="form-input"
                value={formData.checkOutMakkah}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

          {calculateDuration(formData.checkInMakkah, formData.checkOutMakkah) > 0 && (
            <div className="duration-display">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              <span>Makkah Duration: {calculateDuration(formData.checkInMakkah, formData.checkOutMakkah)} {calculateDuration(formData.checkInMakkah, formData.checkOutMakkah) === 1 ? 'night' : 'nights'}</span>
            </div>
          )}

          <h3 style={{fontSize: '1rem', fontWeight: '600', color: '#0D9488', marginTop: '2rem', marginBottom: '1rem'}}>Madinah Stay</h3>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Check In Madinah *</label>
              <input
                type="date"
                name="checkInMadinah"
                className="form-input"
                value={formData.checkInMadinah}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Check Out Madinah *</label>
              <input
                type="date"
                name="checkOutMadinah"
                className="form-input"
                value={formData.checkOutMadinah}
                onChange={handleInputChange}
                required
              />
            </div>
          </div>

          {calculateDuration(formData.checkInMadinah, formData.checkOutMadinah) > 0 && (
            <div className="duration-display">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              <span>Madinah Duration: {calculateDuration(formData.checkInMadinah, formData.checkOutMadinah)} {calculateDuration(formData.checkInMadinah, formData.checkOutMadinah) === 1 ? 'night' : 'nights'}</span>
            </div>
          )}
        </div>

        <div className="form-section">
          <h2 className="section-title">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
              <circle cx="9" cy="7" r="4"></circle>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
            </svg>
            Group Assignment
          </h2>

          <div className="form-group">
            <label className="form-label">Group *</label>
            <select
              name="groupId"
              className="form-select"
              value={formData.groupId}
              onChange={handleInputChange}
              required
            >
              <option value="">Select a group</option>
              {groups.map(group => (
                <option key={group.id} value={group.id}>
                  {group.groupName} - {group.nationality} ({group.visaType})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-actions">
          <button 
            type="button" 
            className="btn-cancel"
            onClick={() => navigate('/hotels')}
          >
            Cancel
          </button>
          <button type="submit" className="btn-submit">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
              <polyline points="17 21 17 13 7 13 7 21"></polyline>
              <polyline points="7 3 7 8 15 8"></polyline>
            </svg>
            Update Reservation
          </button>
        </div>
      </form>

      {/* Success/Error Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content-small" onClick={(e) => e.stopPropagation()}>
            <div className={`modal-icon ${modalType}`}>
              {modalType === 'success' ? (
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
              ) : (
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <line x1="15" y1="9" x2="9" y2="15"></line>
                  <line x1="9" y1="9" x2="15" y2="15"></line>
                </svg>
              )}
            </div>
            <p className="modal-message">{modalMessage}</p>
            <button className="btn-modal-ok" onClick={() => setShowModal(false)}>
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditHotelPage;
