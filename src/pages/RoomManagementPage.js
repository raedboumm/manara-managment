import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './RoomManagementPage.css';

const RoomManagementPage = () => {
  const navigate = useNavigate();
  const { hotelId } = useParams();
  const [hotel, setHotel] = useState(null);
  const [passengers, setPassengers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [draggedPassenger, setDraggedPassenger] = useState(null);
  const [dragOverRoom, setDragOverRoom] = useState(null);
  const [roomStats, setRoomStats] = useState({
    DBL: 0,
    TRP: 0,
    QUAD: 0,
    QUINT: 0
  });

  useEffect(() => {
    loadHotel();
  }, [hotelId]);

  useEffect(() => {
    if (hotel) {
      loadPassengers();
    }
  }, [hotel]);

  const loadHotel = () => {
    const hotels = JSON.parse(localStorage.getItem('hotels') || '[]');
    const foundHotel = hotels.find(h => h.id === parseInt(hotelId));
    if (foundHotel) {
      setHotel(foundHotel);
    } else {
      navigate('/hotels');
    }
  };

  const loadPassengers = () => {
    const stored = localStorage.getItem('passengers');
    if (stored) {
      const allPassengers = JSON.parse(stored);
      const groupPassengers = allPassengers.filter(p => 
        String(p.groupId) === String(hotel.groupId)
      );
      setPassengers(groupPassengers);
      organizeRooms(groupPassengers);
    }
  };

  const organizeRooms = (passengerList) => {
    // Get unique room assignments from hotel data or create new structure
    const hotelRooms = hotel.rooms || [];
    const roomsArray = [...hotelRooms];

    // Update passenger counts and calculate stats
    const stats = { DBL: 0, TRP: 0, QUAD: 0, QUINT: 0 };
    
    roomsArray.forEach(room => {
      const roomPassengers = passengerList.filter(p => 
        p.roomId === room.id
      );
      room.passengers = roomPassengers;
      
      const count = roomPassengers.length;
      if (count === 2) stats.DBL++;
      else if (count === 3) stats.TRP++;
      else if (count === 4) stats.QUAD++;
      else if (count === 5) stats.QUINT++;
      
      // Set reservation name to oldest male
      const males = roomPassengers.filter(p => p.gender?.toLowerCase() === 'male');
      if (males.length > 0) {
        males.sort((a, b) => calculateAge(b.dateOfBirth) - calculateAge(a.dateOfBirth));
        room.reservationName = males[0].fullName;
      } else if (roomPassengers.length > 0) {
        room.reservationName = roomPassengers[0].fullName;
      }
    });

    setRooms(roomsArray);
    setRoomStats(stats);
  };

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return 0;
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const getUnassignedPassengers = () => {
    return passengers.filter(p => !p.roomId);
  };

  const getRoomType = (count) => {
    if (count === 2) return 'DBL';
    if (count === 3) return 'TRP';
    if (count === 4) return 'QUAD';
    if (count === 5) return 'QUINT';
    return `${count} PPL`;
  };

  // Drag and drop handlers
  const handleDragStart = (e, passenger) => {
    setDraggedPassenger(passenger);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, roomId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverRoom(roomId);
  };

  const handleDragLeave = (e) => {
    setDragOverRoom(null);
  };

  const handleDrop = (e, roomId) => {
    e.preventDefault();
    setDragOverRoom(null);

    if (!draggedPassenger) return;

    // Update passenger's room assignment
    const allPassengers = JSON.parse(localStorage.getItem('passengers') || '[]');
    const updatedPassengers = allPassengers.map(p => 
      p.id === draggedPassenger.id 
        ? { ...p, roomId: roomId }
        : p
    );

    localStorage.setItem('passengers', JSON.stringify(updatedPassengers));
    setDraggedPassenger(null);
    loadPassengers();
  };

  const handleRemoveFromRoom = (passenger) => {
    const allPassengers = JSON.parse(localStorage.getItem('passengers') || '[]');
    const updatedPassengers = allPassengers.map(p => 
      p.id === passenger.id 
        ? { ...p, roomId: null }
        : p
    );

    localStorage.setItem('passengers', JSON.stringify(updatedPassengers));
    loadPassengers();
  };

  const handleCreateRoom = () => {
    const newRoom = {
      id: `room_${Date.now()}`,
      roomNumber: `${rooms.length + 1}`,
      passengers: [],
      reservationName: ''
    };

    const updatedRooms = [...rooms, newRoom];
    
    // Update hotel with new room
    const hotels = JSON.parse(localStorage.getItem('hotels') || '[]');
    const updatedHotels = hotels.map(h => 
      h.id === hotel.id 
        ? { ...h, rooms: updatedRooms }
        : h
    );

    localStorage.setItem('hotels', JSON.stringify(updatedHotels));
    setHotel({ ...hotel, rooms: updatedRooms });
    loadPassengers();
  };

  const handleDeleteRoom = (roomId) => {
    // Remove room and unassign all passengers
    const allPassengers = JSON.parse(localStorage.getItem('passengers') || '[]');
    const updatedPassengers = allPassengers.map(p => 
      p.roomId === roomId 
        ? { ...p, roomId: null }
        : p
    );

    const updatedRooms = rooms.filter(r => r.id !== roomId);

    localStorage.setItem('passengers', JSON.stringify(updatedPassengers));
    
    const hotels = JSON.parse(localStorage.getItem('hotels') || '[]');
    const updatedHotels = hotels.map(h => 
      h.id === hotel.id 
        ? { ...h, rooms: updatedRooms }
        : h
    );

    localStorage.setItem('hotels', JSON.stringify(updatedHotels));
    setHotel({ ...hotel, rooms: updatedRooms });
    loadPassengers();
  };

  if (!hotel) {
    return <div>Loading...</div>;
  }

  const unassignedPassengers = getUnassignedPassengers();

  return (
    <div className="room-management-page">
      {/* Breadcrumb */}
      <div className="breadcrumb">
        <a onClick={() => navigate('/dashboard')}>Home</a>
        <span className="separator">›</span>
        <a onClick={() => navigate('/hotels')}>Hotels</a>
        <span className="separator">›</span>
        <span>Room Management</span>
      </div>

      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Room Management</h1>
          <p className="subtitle">
            {hotel.hotelNameMakkah} & {hotel.hotelNameMadinah} - Group: {hotel.groupName}
          </p>
        </div>
        <button className="btn-create-room" onClick={handleCreateRoom}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Create Room
        </button>
      </div>

      {/* Room Type Statistics */}
      <div className="room-stats-grid">
        <div className="stat-card stat-dbl">
          <div className="stat-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="12" y1="4" x2="12" y2="22"></line>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-label">DBL (Double)</div>
            <div className="stat-value">{roomStats.DBL}</div>
            <div className="stat-description">2 People</div>
          </div>
        </div>

        <div className="stat-card stat-trp">
          <div className="stat-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="9" y1="4" x2="9" y2="22"></line>
              <line x1="15" y1="4" x2="15" y2="22"></line>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-label">TRP (Triple)</div>
            <div className="stat-value">{roomStats.TRP}</div>
            <div className="stat-description">3 People</div>
          </div>
        </div>

        <div className="stat-card stat-quad">
          <div className="stat-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="8" y1="4" x2="8" y2="22"></line>
              <line x1="12" y1="4" x2="12" y2="22"></line>
              <line x1="16" y1="4" x2="16" y2="22"></line>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-label">QUAD (Quadruple)</div>
            <div className="stat-value">{roomStats.QUAD}</div>
            <div className="stat-description">4 People</div>
          </div>
        </div>

        <div className="stat-card stat-quint">
          <div className="stat-icon">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="7" y1="4" x2="7" y2="22"></line>
              <line x1="11" y1="4" x2="11" y2="22"></line>
              <line x1="15" y1="4" x2="15" y2="22"></line>
              <line x1="19" y1="4" x2="19" y2="22"></line>
            </svg>
          </div>
          <div className="stat-content">
            <div className="stat-label">QUINT (Quintuple)</div>
            <div className="stat-value">{roomStats.QUINT}</div>
            <div className="stat-description">5 People</div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="room-management-content">
        {/* Unassigned Passengers Pool */}
        <div className="unassigned-section">
          <div className="section-header">
            <h2>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
              Unassigned Passengers
            </h2>
            <span className="passenger-count">{unassignedPassengers.length}</span>
          </div>

          <div className="passengers-pool">
            {unassignedPassengers.length === 0 ? (
              <div className="empty-pool">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
                <p>All passengers have been assigned to rooms</p>
              </div>
            ) : (
              unassignedPassengers.map(passenger => (
                <div
                  key={passenger.id}
                  className="passenger-card draggable"
                  draggable
                  onDragStart={(e) => handleDragStart(e, passenger)}
                >
                  <div className="passenger-card-avatar">
                    {passenger.gender?.toLowerCase() === 'male' ? (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                    ) : (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                    )}
                  </div>
                  <div className="passenger-card-info">
                    <div className="passenger-card-name">{passenger.fullName}</div>
                    <div className="passenger-card-meta">
                      {passenger.gender} • {calculateAge(passenger.dateOfBirth)} years
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Rooms Grid */}
        <div className="rooms-grid-section">
          <div className="section-header">
            <h2>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
              </svg>
              Rooms
            </h2>
            <span className="room-count">{rooms.length}</span>
          </div>

          <div className="rooms-grid">
            {rooms.length === 0 ? (
              <div className="empty-rooms">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                </svg>
                <h3>No Rooms Created</h3>
                <p>Click "Create Room" to start organizing passengers</p>
              </div>
            ) : (
              rooms.map(room => (
                <div
                  key={room.id}
                  className={`room-drop-zone ${dragOverRoom === room.id ? 'drag-over' : ''} ${room.passengers.length === 0 ? 'empty-room' : ''}`}
                  onDragOver={(e) => handleDragOver(e, room.id)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, room.id)}
                >
                  <div className="room-header">
                    <div className="room-title">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                      </svg>
                      <span>Room {room.roomNumber}</span>
                    </div>
                    <div className="room-actions">
                      {room.passengers.length > 0 && (
                        <span className="room-type-badge">{getRoomType(room.passengers.length)}</span>
                      )}
                      <button 
                        className="btn-delete-room"
                        onClick={() => handleDeleteRoom(room.id)}
                        title="Delete room"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                      </button>
                    </div>
                  </div>

                  {room.passengers.length > 0 && room.reservationName && (
                    <div className="room-reservation">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                      <span>{room.reservationName}</span>
                    </div>
                  )}

                  <div className="room-passengers">
                    {room.passengers.length === 0 ? (
                      <div className="drop-placeholder">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <line x1="12" y1="5" x2="12" y2="19"></line>
                          <line x1="5" y1="12" x2="19" y2="12"></line>
                        </svg>
                        <p>Drag passengers here</p>
                      </div>
                    ) : (
                      room.passengers.map(passenger => (
                        <div
                          key={passenger.id}
                          className="room-passenger-card"
                          draggable
                          onDragStart={(e) => handleDragStart(e, passenger)}
                        >
                          <div className="passenger-card-avatar">
                            {passenger.gender?.toLowerCase() === 'male' ? (
                              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                <circle cx="12" cy="7" r="4"></circle>
                              </svg>
                            ) : (
                              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                <circle cx="12" cy="7" r="4"></circle>
                              </svg>
                            )}
                          </div>
                          <div className="passenger-card-info">
                            <div className="passenger-card-name">{passenger.fullName}</div>
                            <div className="passenger-card-meta">
                              {passenger.gender} • {calculateAge(passenger.dateOfBirth)}y
                            </div>
                          </div>
                          <button
                            className="btn-remove-passenger"
                            onClick={() => handleRemoveFromRoom(passenger)}
                            title="Remove from room"
                          >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <line x1="18" y1="6" x2="6" y2="18"></line>
                              <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomManagementPage;
