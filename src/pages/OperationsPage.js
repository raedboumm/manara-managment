import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './OperationsPage.css';

const OperationsPage = () => {
  const navigate = useNavigate();
  const [hotels, setHotels] = useState([]);
  const [airlines, setAirlines] = useState([]);
  const [newHotel, setNewHotel] = useState('');
  const [newAirline, setNewAirline] = useState('');
  const [editingHotel, setEditingHotel] = useState(null);
  const [editingAirline, setEditingAirline] = useState(null);
  const [editHotelValue, setEditHotelValue] = useState('');
  const [editAirlineValue, setEditAirlineValue] = useState('');

  useEffect(() => {
    loadHotels();
    loadAirlines();
  }, []);

  const loadHotels = () => {
    const stored = localStorage.getItem('hotelsList');
    if (stored) {
      setHotels(JSON.parse(stored));
    }
  };

  const loadAirlines = () => {
    const stored = localStorage.getItem('airlinesList');
    if (stored) {
      setAirlines(JSON.parse(stored));
    }
  };

  const handleAddHotel = () => {
    if (!newHotel.trim()) return;
    
    const hotel = {
      id: Date.now(),
      name: newHotel.trim()
    };
    
    const updatedHotels = [...hotels, hotel];
    setHotels(updatedHotels);
    localStorage.setItem('hotelsList', JSON.stringify(updatedHotels));
    setNewHotel('');
  };

  const handleDeleteHotel = (id) => {
    const updatedHotels = hotels.filter(h => h.id !== id);
    setHotels(updatedHotels);
    localStorage.setItem('hotelsList', JSON.stringify(updatedHotels));
  };

  const handleEditHotel = (hotel) => {
    setEditingHotel(hotel.id);
    setEditHotelValue(hotel.name);
  };

  const handleSaveHotel = () => {
    if (!editHotelValue.trim()) return;
    
    const updatedHotels = hotels.map(h => 
      h.id === editingHotel ? { ...h, name: editHotelValue.trim() } : h
    );
    setHotels(updatedHotels);
    localStorage.setItem('hotelsList', JSON.stringify(updatedHotels));
    setEditingHotel(null);
    setEditHotelValue('');
  };

  const handleAddAirline = () => {
    if (!newAirline.trim()) return;
    
    const airline = {
      id: Date.now(),
      name: newAirline.trim()
    };
    
    const updatedAirlines = [...airlines, airline];
    setAirlines(updatedAirlines);
    localStorage.setItem('airlinesList', JSON.stringify(updatedAirlines));
    setNewAirline('');
  };

  const handleDeleteAirline = (id) => {
    const updatedAirlines = airlines.filter(a => a.id !== id);
    setAirlines(updatedAirlines);
    localStorage.setItem('airlinesList', JSON.stringify(updatedAirlines));
  };

  const handleEditAirline = (airline) => {
    setEditingAirline(airline.id);
    setEditAirlineValue(airline.name);
  };

  const handleSaveAirline = () => {
    if (!editAirlineValue.trim()) return;
    
    const updatedAirlines = airlines.map(a => 
      a.id === editingAirline ? { ...a, name: editAirlineValue.trim() } : a
    );
    setAirlines(updatedAirlines);
    localStorage.setItem('airlinesList', JSON.stringify(updatedAirlines));
    setEditingAirline(null);
    setEditAirlineValue('');
  };

  return (
    <div className="operations-page">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <div className="breadcrumb">
            <a onClick={() => navigate('/')}>Home</a>
            <span className="separator">›</span>
            <span className="current">Operations</span>
          </div>
          <h1>Operations Management</h1>
          <p className="page-description">Manage master lists for hotels and airlines</p>
        </div>
      </div>

      {/* Management Cards Grid */}
      <div className="management-cards-grid">
        {/* Hotels List Card */}
        <div className="management-card">
          <div className="card-header">
            <div className="header-icon">
              <i className="bi bi-building"></i>
            </div>
            <div className="header-text">
              <h2>Hotels List</h2>
              <p>Manage available hotel names</p>
            </div>
          </div>

          <div className="card-body">
            {/* Add Hotel Button */}
            <div className="add-item-section">
              <button className="btn-add-new" onClick={() => navigate('/operations/add-hotel')}>
                <i className="bi bi-plus-lg"></i>
                Add New Hotel
              </button>
            </div>

            {/* Hotels List */}
            <div className="items-list">
              {hotels.length === 0 ? (
                <div className="empty-state-small">
                  <i className="bi bi-building"></i>
                  <p>No hotels added yet</p>
                  <span>Add your first hotel above</span>
                </div>
              ) : (
                hotels.map(hotel => (
                  <div key={hotel.id} className="hotel-item-card">
                    <div className="hotel-header">
                      <div className="hotel-title">
                        <h4>{hotel.name}</h4>
                        <div className="hotel-stars">
                          {hotel.stars ? Array(hotel.stars).fill('⭐').join('') : 'N/A'}
                        </div>
                      </div>
                      <div className="item-actions">
                        <button
                          className="btn-edit"
                          onClick={() => navigate(`/operations/edit-hotel/${hotel.id}`)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn-delete"
                          onClick={() => handleDeleteHotel(hotel.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </div>
                    <div className="hotel-details">
                      <div className="detail-item">
                        <i className="bi bi-geo-alt"></i>
                        <span>{hotel.city || 'N/A'}</span>
                      </div>
                      {hotel.city === 'Makkah' && hotel.distanceFromHaram && (
                        <div className="detail-item">
                          <i className="bi bi-signpost-2"></i>
                          <span>{hotel.distanceFromHaram} from Haram</span>
                        </div>
                      )}
                      {hotel.city === 'Madinah' && hotel.distanceFromMasjidNabawi && (
                        <div className="detail-item">
                          <i className="bi bi-signpost-2"></i>
                          <span>{hotel.distanceFromMasjidNabawi} from Masjid Nabawi</span>
                        </div>
                      )}
                      {hotel.placement && (
                        <div className="detail-item">
                          <i className="bi bi-pin-map"></i>
                          <span>{hotel.placement}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="card-footer">
            <span className="item-count">
              {hotels.length} {hotels.length === 1 ? 'Hotel' : 'Hotels'}
            </span>
          </div>
        </div>

        {/* Airlines List Card */}
        <div className="management-card">
          <div className="card-header">
            <div className="header-icon airline-icon">
              <i className="bi bi-airplane"></i>
            </div>
            <div className="header-text">
              <h2>Airlines List</h2>
              <p>Manage available airline names</p>
            </div>
          </div>

          <div className="card-body">
            {/* Add Airline Section */}
            <div className="add-item-section">
              <input
                type="text"
                className="item-input"
                placeholder="Enter airline name..."
                value={newAirline}
                onChange={(e) => setNewAirline(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddAirline()}
              />
              <button className="btn-add airline-btn" onClick={handleAddAirline}>
                <i className="bi bi-plus-lg"></i>
                Add Airline
              </button>
            </div>

            {/* Airlines List */}
            <div className="items-list">
              {airlines.length === 0 ? (
                <div className="empty-state-small">
                  <i className="bi bi-airplane"></i>
                  <p>No airlines added yet</p>
                  <span>Add your first airline above</span>
                </div>
              ) : (
                airlines.map(airline => (
                  <div key={airline.id} className="item-row">
                    {editingAirline === airline.id ? (
                      <>
                        <input
                          type="text"
                          className="edit-input"
                          value={editAirlineValue}
                          onChange={(e) => setEditAirlineValue(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && handleSaveAirline()}
                          autoFocus
                        />
                        <div className="item-actions">
                          <button
                            className="btn-save"
                            onClick={handleSaveAirline}
                          >
                            <i className="bi bi-check-lg"></i>
                          </button>
                          <button
                            className="btn-cancel"
                            onClick={() => setEditingAirline(null)}
                          >
                            <i className="bi bi-x-lg"></i>
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="item-name">{airline.name}</span>
                        <div className="item-actions">
                          <button
                            className="btn-edit"
                            onClick={() => handleEditAirline(airline)}
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            className="btn-delete"
                            onClick={() => handleDeleteAirline(airline.id)}
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="card-footer">
            <span className="item-count">
              {airlines.length} {airlines.length === 1 ? 'Airline' : 'Airlines'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OperationsPage;
