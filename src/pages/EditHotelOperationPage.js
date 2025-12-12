import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './AddHotelOperationPage.css';

function EditHotelOperationPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    city: 'Makkah',
    hotelName: '',
    distanceFromHaram: '',
    distanceFromMasjidNabawi: '',
    stars: '3',
    placement: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    loadHotel();
  }, [id]);

  const loadHotel = () => {
    const storedHotels = localStorage.getItem('hotelsList');
    if (storedHotels) {
      const hotels = JSON.parse(storedHotels);
      const hotel = hotels.find(h => h.id === parseInt(id));
      
      if (hotel) {
        setFormData({
          city: hotel.city || 'Makkah',
          hotelName: hotel.name || '',
          distanceFromHaram: hotel.distanceFromHaram || '',
          distanceFromMasjidNabawi: hotel.distanceFromMasjidNabawi || '',
          stars: hotel.stars ? hotel.stars.toString() : '3',
          placement: hotel.placement || ''
        });
      } else {
        alert('Hotel not found');
        navigate('/operations');
      }
    } else {
      navigate('/operations');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.hotelName.trim()) {
      newErrors.hotelName = 'Hotel name is required';
    }

    if (formData.city === 'Makkah' && !formData.distanceFromHaram.trim()) {
      newErrors.distanceFromHaram = 'Distance from Haram is required';
    }

    if (formData.city === 'Madinah' && !formData.distanceFromMasjidNabawi.trim()) {
      newErrors.distanceFromMasjidNabawi = 'Distance from Masjid Nabawi is required';
    }

    if (!formData.placement.trim()) {
      newErrors.placement = 'Placement is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    // Get existing hotels list
    const storedHotels = localStorage.getItem('hotelsList');
    const hotels = storedHotels ? JSON.parse(storedHotels) : [];

    // Update hotel object
    const updatedHotels = hotels.map(hotel => {
      if (hotel.id === parseInt(id)) {
        return {
          ...hotel,
          name: formData.hotelName.trim(),
          city: formData.city,
          distanceFromHaram: formData.city === 'Makkah' ? formData.distanceFromHaram.trim() : null,
          distanceFromMasjidNabawi: formData.city === 'Madinah' ? formData.distanceFromMasjidNabawi.trim() : null,
          stars: parseInt(formData.stars),
          placement: formData.placement.trim()
        };
      }
      return hotel;
    });

    // Save to localStorage
    localStorage.setItem('hotelsList', JSON.stringify(updatedHotels));

    // Navigate back to operations page
    navigate('/operations');
  };

  return (
    <div className="add-hotel-operation-page">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <div className="breadcrumb">
            <a onClick={() => navigate('/')}>Home</a>
            <span className="separator">›</span>
            <a onClick={() => navigate('/operations')}>Operations</a>
            <span className="separator">›</span>
            <span className="current">Edit Hotel</span>
          </div>
          <h1>Edit Hotel</h1>
          <p className="page-description">Update hotel details in the master list</p>
        </div>
      </div>

      {/* Form Card */}
      <div className="form-card">
        <form onSubmit={handleSubmit}>
          {/* City Selection */}
          <div className="form-section">
            <h3 className="section-title">
              <i className="bi bi-geo-alt"></i>
              Location
            </h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="city">City *</label>
                <select
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="form-control"
                >
                  <option value="Makkah">Makkah</option>
                  <option value="Madinah">Madinah</option>
                </select>
              </div>
            </div>
          </div>

          {/* Hotel Information */}
          <div className="form-section">
            <h3 className="section-title">
              <i className="bi bi-building"></i>
              Hotel Information
            </h3>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="hotelName">Hotel Name *</label>
                <input
                  type="text"
                  id="hotelName"
                  name="hotelName"
                  value={formData.hotelName}
                  onChange={handleChange}
                  className={`form-control ${errors.hotelName ? 'error' : ''}`}
                  placeholder="Enter hotel name"
                />
                {errors.hotelName && (
                  <span className="error-message">{errors.hotelName}</span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="stars">Star Rating *</label>
                <select
                  id="stars"
                  name="stars"
                  value={formData.stars}
                  onChange={handleChange}
                  className="form-control"
                >
                  <option value="1">1 Star ⭐</option>
                  <option value="2">2 Stars ⭐⭐</option>
                  <option value="3">3 Stars ⭐⭐⭐</option>
                  <option value="4">4 Stars ⭐⭐⭐⭐</option>
                  <option value="5">5 Stars ⭐⭐⭐⭐⭐</option>
                </select>
              </div>
            </div>
          </div>

          {/* Distance Information */}
          <div className="form-section">
            <h3 className="section-title">
              <i className="bi bi-signpost-2"></i>
              Distance Information
            </h3>
            <div className="form-row">
              {formData.city === 'Makkah' ? (
                <div className="form-group">
                  <label htmlFor="distanceFromHaram">Distance from Haram *</label>
                  <input
                    type="text"
                    id="distanceFromHaram"
                    name="distanceFromHaram"
                    value={formData.distanceFromHaram}
                    onChange={handleChange}
                    className={`form-control ${errors.distanceFromHaram ? 'error' : ''}`}
                    placeholder="e.g., 500m, 1.5km"
                  />
                  {errors.distanceFromHaram && (
                    <span className="error-message">{errors.distanceFromHaram}</span>
                  )}
                </div>
              ) : (
                <div className="form-group">
                  <label htmlFor="distanceFromMasjidNabawi">Distance from Masjid Nabawi *</label>
                  <input
                    type="text"
                    id="distanceFromMasjidNabawi"
                    name="distanceFromMasjidNabawi"
                    value={formData.distanceFromMasjidNabawi}
                    onChange={handleChange}
                    className={`form-control ${errors.distanceFromMasjidNabawi ? 'error' : ''}`}
                    placeholder="e.g., 300m, 2km"
                  />
                  {errors.distanceFromMasjidNabawi && (
                    <span className="error-message">{errors.distanceFromMasjidNabawi}</span>
                  )}
                </div>
              )}

              <div className="form-group">
                <label htmlFor="placement">Placement *</label>
                <input
                  type="text"
                  id="placement"
                  name="placement"
                  value={formData.placement}
                  onChange={handleChange}
                  className={`form-control ${errors.placement ? 'error' : ''}`}
                  placeholder="e.g., City Center, Near Haram"
                />
                {errors.placement && (
                  <span className="error-message">{errors.placement}</span>
                )}
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={() => navigate('/operations')}
            >
              <i className="bi bi-x-lg"></i>
              Cancel
            </button>
            <button type="submit" className="btn-submit">
              <i className="bi bi-check-lg"></i>
              Update Hotel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditHotelOperationPage;
