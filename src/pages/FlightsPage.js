import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import './FlightsPage.css';

const FlightsPage = () => {
  const navigate = useNavigate();
  const [flights, setFlights] = useState([]);
  const [filteredFlights, setFilteredFlights] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [flightToDelete, setFlightToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadFlights();
  }, []);

  useEffect(() => {
    filterAndSortFlights();
  }, [flights, searchTerm]);

  const loadFlights = () => {
    const stored = localStorage.getItem('flights');
    if (stored) {
      const flightsData = JSON.parse(stored);
      setFlights(flightsData);
    }
  };

  const filterAndSortFlights = () => {
    let filtered = [...flights];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(flight => 
        flight.flightNo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        flight.from.toLowerCase().includes(searchTerm.toLowerCase()) ||
        flight.to.toLowerCase().includes(searchTerm.toLowerCase()) ||
        flight.airlineName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (flight.groupName && flight.groupName.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Sort by date
    filtered.sort((a, b) => {
      const dateA = new Date(`${a.date} ${a.etd}`);
      const dateB = new Date(`${b.date} ${b.etd}`);
      return dateA - dateB;
    });

    setFilteredFlights(filtered);
  };

  const handleDeleteFlight = (flight) => {
    setFlightToDelete(flight);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (flightToDelete) {
      const updated = flights.filter(f => f.id !== flightToDelete.id);
      setFlights(updated);
      localStorage.setItem('flights', JSON.stringify(updated));
      setShowDeleteModal(false);
      setFlightToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setFlightToDelete(null);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatTime = (time) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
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

        const importedFlights = jsonData.map((row, index) => ({
          id: Date.now() + index,
          date: row.Date || row.date || '',
          flightNo: row['Flight Number'] || row.flightNo || '',
          from: row.From || row.from || '',
          to: row.To || row.to || '',
          etd: row.ETD || row.etd || '',
          eta: row.ETA || row.eta || '',
          airlineName: row.Airline || row.airline || row.airlineName || ''
        })).filter(flight => flight.flightNo); // Only import valid flights

        const updatedFlights = [...flights, ...importedFlights];
        setFlights(updatedFlights);
        localStorage.setItem('flights', JSON.stringify(updatedFlights));
        
        // Show success message
        alert(`Successfully imported ${importedFlights.length} flights!`);
      } catch (error) {
        console.error('Error importing Excel:', error);
        alert('Error importing file. Please make sure the Excel file has the correct format.');
      }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = ''; // Reset input
  };

  const getUniqueAirlines = () => {
    const airlines = [...new Set(flights.map(f => f.airlineName))];
    return airlines.sort();
  };

  // Calculate statistics
  const getNextFlight = () => {
    const now = new Date();
    const upcoming = flights
      .filter(f => new Date(`${f.date} ${f.etd}`) > now)
      .sort((a, b) => new Date(`${a.date} ${a.etd}`) - new Date(`${b.date} ${b.etd}`));
    return upcoming[0];
  };

  const getTotalFlights = () => flights.length;

  const nextFlight = getNextFlight();

  return (
    <div className="flights-page">
      <div className="page-header">
        <div>
          <h1>Flights Management</h1>
          <p>Manage all flight schedules and itineraries</p>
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
          <button className="btn-add-flight" onClick={() => navigate('/flights/add')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Add Flight
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-cards">
        <div className="stat-card">
          <div className="stat-icon total-flights">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-label">Total Flights</div>
            <div className="stat-value">{getTotalFlights()}</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon next-flight">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-label">Next Flight</div>
            <div className="stat-value-small">
              {nextFlight ? (
                <>
                  <div>{nextFlight.flightNo}</div>
                  <div className="stat-sub">{nextFlight.from} → {nextFlight.to}</div>
                </>
              ) : (
                <div className="stat-empty">No upcoming flights</div>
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
            placeholder="Search by flight number, city, airline, or group..."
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

      {/* Flights Timeline */}
      <div className="flights-timeline-container">
        {filteredFlights.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✈️</div>
            <h3>{flights.length === 0 ? 'No flights scheduled' : 'No flights match your search'}</h3>
            <p>{flights.length === 0 ? 'Click "Add Flight" to create your first flight schedule' : 'Try adjusting your filters or search term'}</p>
          </div>
        ) : (
          <div className="flights-timeline">
            {filteredFlights.map((flight, index) => (
              <div key={flight.id} className="timeline-item">
              
                
                <div className="timeline-content">
                  <div className="flight-card-timeline">
                    {/* Header with Flight Number, Status, Group and Action Buttons */}
                    <div className="flight-card-header-new">
                      <div className="flight-header-left">
                        <div className="flight-number-section">
                          <span className="flight-number-label">{flight.flightNo}</span>
                          <span className="flight-status-badge">Scheduled</span>
                        </div>
                        <div className="airline-name-header">{flight.airlineName}</div>
                      </div>
                      <div className="flight-header-right">
                        <span className="group-badge">{flight.groupName}</span>
                        <div className="action-buttons">
                          <button 
                            className="btn-edit-flight"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/flights/edit/${flight.id}`);
                            }}
                            title="Edit flight"
                          >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                          </button>
                          <button 
                            className="btn-delete-flight"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteFlight(flight);
                            }}
                            title="Delete flight"
                          >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="3 6 5 6 21 6"></polyline>
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Departure and Arrival Section - Clickable */}
                    <div 
                      className="flight-route-section"
                      onClick={() => navigate(`/flights/view/${flight.id}`)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="route-point-box">
                        <div className="route-icon">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M12 2v20M2 12h20"/>
                          </svg>
                        </div>
                        <div className="route-info">
                          <div className="route-label">Departure</div>
                          <div className="route-location">{flight.from}</div>
                          <div className="route-time">{formatTime(flight.etd)}</div>
                        </div>
                      </div>

                      <div className="route-journey-line">
                        <div className="journey-line-horizontal"></div>
                        <svg className="journey-plane" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17.8 19.2L16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"></path>
                        </svg>
                        <div className="flight-date-center">
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                            <line x1="16" y1="2" x2="16" y2="6"></line>
                            <line x1="8" y1="2" x2="8" y2="6"></line>
                            <line x1="3" y1="10" x2="21" y2="10"></line>
                          </svg>
                          <span>{formatDate(flight.date).split(',')[1]}</span>
                        </div>
                        <div className="journey-line-horizontal"></div>
                      </div>

                      <div className="route-point-box">
                        <div className="route-icon arrival-icon">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                            <circle cx="12" cy="10" r="3"></circle>
                          </svg>
                        </div>
                        <div className="route-info">
                          <div className="route-label">Arrival</div>
                          <div className="route-location">{flight.to}</div>
                          <div className="route-time">{formatTime(flight.eta)}</div>
                        </div>
                      </div>
                    </div>
                  </div>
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
                Delete Flight
              </h3>
            </div>
            <div className="modal-body">
              <p className="confirmation-message">
                Are you sure you want to delete flight <strong>{flightToDelete?.flightNo}</strong> ({flightToDelete?.from} → {flightToDelete?.to})? This action cannot be undone.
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

export default FlightsPage;
