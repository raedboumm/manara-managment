import React, { useState, useEffect } from 'react';
import './RoomManagementModal.css';

const RoomManagementModal = ({ hotel, onClose }) => {
  const [passengers, setPassengers] = useState([]);
  const [rooms, setRooms] = useState({});
  const [editMode, setEditMode] = useState(false);
  const [selectedPassenger, setSelectedPassenger] = useState(null);
  const [newRoomNumber, setNewRoomNumber] = useState('');
  const [newReservationName, setNewReservationName] = useState('');
  const [editingRoom, setEditingRoom] = useState(null);

  useEffect(() => {
    loadPassengers();
  }, [hotel]);

  const loadPassengers = () => {
    const stored = localStorage.getItem('passengers');
    if (stored) {
      const allPassengers = JSON.parse(stored);
      // Filter passengers by hotel's groupId
      const groupPassengers = allPassengers.filter(p => 
        String(p.groupId) === String(hotel.groupId)
      );
      setPassengers(groupPassengers);
      organizeRooms(groupPassengers);
    }
  };

  const organizeRooms = (passengerList) => {
    const roomsMap = {};
    
    passengerList.forEach(passenger => {
      const roomNum = passenger.roomNumber || 'Unassigned';
      
      if (!roomsMap[roomNum]) {
        roomsMap[roomNum] = {
          roomNumber: roomNum,
          passengers: [],
          reservationName: ''
        };
      }
      
      roomsMap[roomNum].passengers.push(passenger);
    });

    // For each room, set reservation name to oldest male
    Object.keys(roomsMap).forEach(roomNum => {
      const room = roomsMap[roomNum];
      const males = room.passengers.filter(p => p.gender?.toLowerCase() === 'male');
      
      if (males.length > 0) {
        // Sort by age (oldest first)
        males.sort((a, b) => {
          const ageA = calculateAge(a.dateOfBirth);
          const ageB = calculateAge(b.dateOfBirth);
          return ageB - ageA;
        });
        
        room.reservationName = males[0].fullName;
      } else if (room.passengers.length > 0) {
        // If no males, use first passenger
        room.reservationName = room.passengers[0].fullName;
      }
    });

    setRooms(roomsMap);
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

  const handleMovePassenger = (passenger) => {
    setSelectedPassenger(passenger);
    setNewRoomNumber(passenger.roomNumber || '');
    setEditMode(true);
  };

  const handleUpdateRoom = () => {
    if (!selectedPassenger || !newRoomNumber.trim()) return;

    // Update passenger's room number
    const allPassengers = JSON.parse(localStorage.getItem('passengers') || '[]');
    const updatedPassengers = allPassengers.map(p => 
      p.id === selectedPassenger.id 
        ? { ...p, roomNumber: newRoomNumber.trim() }
        : p
    );

    localStorage.setItem('passengers', JSON.stringify(updatedPassengers));
    
    // Reload passengers
    loadPassengers();
    setEditMode(false);
    setSelectedPassenger(null);
    setNewRoomNumber('');
  };

  const handleUpdateReservationName = (roomNumber) => {
    if (!newReservationName.trim()) return;

    // Update all passengers in this room with custom reservation name
    const allPassengers = JSON.parse(localStorage.getItem('passengers') || '[]');
    const updatedPassengers = allPassengers.map(p => 
      p.roomNumber === roomNumber && String(p.groupId) === String(hotel.groupId)
        ? { ...p, customReservationName: newReservationName.trim() }
        : p
    );

    localStorage.setItem('passengers', JSON.stringify(updatedPassengers));
    
    // Reload passengers
    loadPassengers();
    setEditingRoom(null);
    setNewReservationName('');
  };

  const roomNumbers = Object.keys(rooms).sort((a, b) => {
    if (a === 'Unassigned') return 1;
    if (b === 'Unassigned') return -1;
    return a.localeCompare(b, undefined, { numeric: true });
  });

  return (
    <div className="room-modal-overlay" onClick={onClose}>
      <div className="room-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="room-modal-header">
          <div>
            <h2>Room Management</h2>
            <p className="room-modal-subtitle">
              {hotel.hotelNameMakkah} & {hotel.hotelNameMadinah} - Group: {hotel.groupName}
            </p>
          </div>
          <button className="room-modal-close" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="room-modal-body">
          {roomNumbers.length === 0 ? (
            <div className="room-empty-state">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
              <h3>No Passengers Found</h3>
              <p>There are no passengers assigned to this group yet.</p>
            </div>
          ) : (
            <div className="rooms-grid">
              {roomNumbers.map((roomNum, index) => {
                const room = rooms[roomNum];
                const displayName = room.passengers[0]?.customReservationName || room.reservationName;
                
                return (
                  <div key={roomNum} className="room-card">
                    <div className="room-card-header">
                      <div className="room-card-title">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect>
                          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                        </svg>
                        <h3>Room {roomNum === 'Unassigned' ? 'Unassigned' : roomNum}</h3>
                      </div>
                      <span className="room-count">{room.passengers.length} {room.passengers.length === 1 ? 'Person' : 'People'}</span>
                    </div>

                    <div className="room-reservation-name">
                      {editingRoom === roomNum ? (
                        <div className="edit-reservation-form">
                          <input
                            type="text"
                            className="reservation-name-input"
                            value={newReservationName}
                            onChange={(e) => setNewReservationName(e.target.value)}
                            placeholder="Enter reservation name"
                            autoFocus
                          />
                          <div className="edit-reservation-actions">
                            <button 
                              className="btn-save-reservation"
                              onClick={() => handleUpdateReservationName(roomNum)}
                            >
                              Save
                            </button>
                            <button 
                              className="btn-cancel-reservation"
                              onClick={() => {
                                setEditingRoom(null);
                                setNewReservationName('');
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="reservation-name-display">
                          <span className="reservation-label">Reservation:</span>
                          <strong>{displayName}</strong>
                          <button 
                            className="btn-edit-reservation"
                            onClick={() => {
                              setEditingRoom(roomNum);
                              setNewReservationName(displayName);
                            }}
                            title="Edit reservation name"
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="room-passengers-list">
                      {room.passengers.map(passenger => (
                        <div key={passenger.id} className="room-passenger-item">
                          <div className="passenger-info">
                            <div className="passenger-avatar">
                              {passenger.gender?.toLowerCase() === 'male' ? '👨' : '👩'}
                            </div>
                            <div className="passenger-details">
                              <div className="passenger-name">{passenger.fullName}</div>
                              <div className="passenger-meta">
                                {passenger.gender} • Age {calculateAge(passenger.dateOfBirth)}
                              </div>
                            </div>
                          </div>
                          <button 
                            className="btn-move-passenger"
                            onClick={() => handleMovePassenger(passenger)}
                            title="Change room"
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <polyline points="9 14 4 9 9 4"></polyline>
                              <path d="M20 20v-7a4 4 0 0 0-4-4H4"></path>
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {editMode && selectedPassenger && (
          <div className="edit-passenger-modal">
            <div className="edit-passenger-content">
              <h3>Move Passenger</h3>
              <p>Moving: <strong>{selectedPassenger.fullName}</strong></p>
              <div className="form-group">
                <label>New Room Number</label>
                <input
                  type="text"
                  className="form-input"
                  value={newRoomNumber}
                  onChange={(e) => setNewRoomNumber(e.target.value)}
                  placeholder="Enter room number"
                  autoFocus
                />
              </div>
              <div className="edit-passenger-actions">
                <button className="btn-save" onClick={handleUpdateRoom}>
                  Update Room
                </button>
                <button 
                  className="btn-cancel" 
                  onClick={() => {
                    setEditMode(false);
                    setSelectedPassenger(null);
                    setNewRoomNumber('');
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoomManagementModal;
