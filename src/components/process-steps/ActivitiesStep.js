import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './StepStyles.css';

function ActivitiesStep({ processData, onNext, onBack, isEditing, editingGroupId }) {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleComplete = async () => {
    setIsSubmitting(true);

    try {
      // Save all data to localStorage
      const groups = JSON.parse(localStorage.getItem('groups') || '[]');
      
      // Use existing groupId if editing, otherwise create new
      const groupId = isEditing && editingGroupId ? editingGroupId : Date.now();
      const newGroup = {
        id: groupId,
        name: processData?.group?.name || processData?.group?.groupName || '',
        groupName: processData?.group?.groupName || processData?.group?.name || '',
        nationality: processData?.group?.nationality || '',
        visaType: processData?.group?.visaType || '',
        status: processData?.group?.status || 'Active',
        statusLabel: processData?.group?.statusLabel || processData?.group?.status || 'Active',
        cost: processData?.group?.cost || 0,
        costPerPerson: processData?.group?.costPerPerson || processData?.group?.cost || 0,
        sellingPrice: processData?.group?.sellingPrice || 0,
        profit: processData?.group?.profit || 0,
        passengers: processData?.passengers || [],
        createdAt: new Date().toISOString(),
        // Save complete process data for editing
        processData: {
          group: processData?.group,
          passengers: processData?.passengers,
          flights: processData?.flights,
          accommodations: processData?.accommodations
        }
      };
      
      if (isEditing && editingGroupId) {
        // UPDATE MODE: Replace existing group
        const groupIndex = groups.findIndex(g => g.id === editingGroupId);
        if (groupIndex !== -1) {
          groups[groupIndex] = newGroup;
        } else {
          groups.push(newGroup);
        }
        localStorage.setItem('groups', JSON.stringify(groups));
        localStorage.setItem(`group_${groupId}`, JSON.stringify(newGroup));

        // Remove old passengers for this group and add updated ones
        let passengers = JSON.parse(localStorage.getItem('passengers') || '[]');
        passengers = passengers.filter(p => p.groupId !== groupId);
        if (processData?.passengers && processData.passengers.length > 0) {
          processData.passengers.forEach(passenger => {
            passengers.push({
              ...passenger,
              groupId: newGroup.id
            });
          });
        }
        localStorage.setItem('passengers', JSON.stringify(passengers));

        // Remove old flights for this group and add updated ones
        let flights = JSON.parse(localStorage.getItem('flights') || '[]');
        flights = flights.filter(f => f.groupId !== groupId);
      } else {
        // CREATE MODE: Add new group
        groups.push(newGroup);
        localStorage.setItem('groups', JSON.stringify(groups));
        localStorage.setItem(`group_${groupId}`, JSON.stringify(newGroup));

        // Save passengers
        const passengers = JSON.parse(localStorage.getItem('passengers') || '[]');
        if (processData?.passengers && processData.passengers.length > 0) {
          processData.passengers.forEach(passenger => {
            passengers.push({
              ...passenger,
              groupId: newGroup.id
            });
          });
          localStorage.setItem('passengers', JSON.stringify(passengers));
        }
      }

      // Save flight (only if not "No Visa")
      if (processData?.flights && processData.group?.visaType !== 'No Visa') {
        let flights = JSON.parse(localStorage.getItem('flights') || '[]');
        if (isEditing) {
          // Remove old flights for this group
          flights = flights.filter(f => f.groupId !== groupId);
        }
        
        // Map process flight structure to FlightsPage expected structure
        flights.push({
          id: Date.now(),
          groupId: newGroup.id,
          groupName: newGroup.name,
          flightNo: processData.flights.flightNumber || '',
          from: processData.flights.departureCity || '',
          to: processData.flights.arrivalCity || '',
          date: processData.flights.departureDate || '',
          etd: processData.flights.departureTime || '',
          eta: processData.flights.arrivalTime || '',
          airlineName: processData.flights.airline || '',
          terminal: processData.flights.terminal || '',
          type: 'Departure',
          createdAt: new Date().toISOString()
        });
        
        localStorage.setItem('flights', JSON.stringify(flights));
      }

      // Save hotels
      if (processData?.accommodations) {
        let hotels = JSON.parse(localStorage.getItem('hotels') || '[]');
        if (isEditing) {
          // Remove old hotels for this group
          hotels = hotels.filter(h => h.groupId !== groupId);
        }
        
        if (processData.accommodations.makkah?.hotelId) {
          hotels.push({
            id: Date.now(),
            groupId: newGroup.id,
            groupName: newGroup.name,
            cityMakkah: 'Makkah',
            hotelNameMakkah: processData.accommodations.makkah.hotelName || getHotelName(processData.accommodations.makkah.hotelId),
            checkInMakkah: processData.accommodations.makkah.checkIn || '',
            checkOutMakkah: processData.accommodations.makkah.checkOut || '',
            cityMadinah: processData.accommodations.madinah?.hotelId ? 'Madinah' : '',
            hotelNameMadinah: processData.accommodations.madinah?.hotelId ? (processData.accommodations.madinah.hotelName || getHotelName(processData.accommodations.madinah.hotelId)) : '',
            checkInMadinah: processData.accommodations.madinah?.checkIn || '',
            checkOutMadinah: processData.accommodations.madinah?.checkOut || '',
            createdAt: new Date().toISOString()
          });
        } else if (processData.accommodations.madinah?.hotelId) {
          // If only Madinah hotel exists
          hotels.push({
            id: Date.now(),
            groupId: newGroup.id,
            groupName: newGroup.name,
            cityMakkah: '',
            hotelNameMakkah: '',
            checkInMakkah: '',
            checkOutMakkah: '',
            cityMadinah: 'Madinah',
            hotelNameMadinah: processData.accommodations.madinah.hotelName || getHotelName(processData.accommodations.madinah.hotelId),
            checkInMadinah: processData.accommodations.madinah.checkIn || '',
            checkOutMadinah: processData.accommodations.madinah.checkOut || '',
            createdAt: new Date().toISOString()
          });
        }
        
        localStorage.setItem('hotels', JSON.stringify(hotels));
      }

      // Clear incomplete process
      localStorage.removeItem('incompleteProcess');
      
      // Show success notification
      setShowSuccess(true);
      
      // Redirect to activities page after short delay
      setTimeout(() => {
        navigate('/activities', { state: { groupId: newGroup.id, groupName: newGroup.name } });
      }, 1500);
      
    } catch (error) {
      console.error('Error saving data:', error);
      setShowSuccess(false);
      setIsSubmitting(false);
      alert('Error saving data. Please try again.');
    }
  };

  // Get hotel names from operations hotelsList
  const getHotelName = (hotelId) => {
    const hotels = JSON.parse(localStorage.getItem('hotelsList') || '[]');
    const hotel = hotels.find(h => h.id === parseInt(hotelId));
    return hotel?.name || hotel?.hotelName || 'Hotel';
  };

  return (
    <div className="step-container">
      {/* Success Notification */}
      {showSuccess && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          padding: '1.5rem 2rem',
          background: 'linear-gradient(135deg, #10B981, #059669)',
          color: 'white',
          borderRadius: '12px',
          boxShadow: '0 10px 40px rgba(16, 185, 129, 0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          zIndex: 9999,
          animation: 'slideInRight 0.3s ease-out'
        }}>
          <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.125rem' }}>Success!</div>
            <div style={{ fontSize: '0.875rem', opacity: 0.95 }}>Process saved. Redirecting to activities...</div>
          </div>
        </div>
      )}

      <div className="step-header">
        <h2>Review & Confirm</h2>
        <p>Review your process details before saving</p>
      </div>

      <div className="step-form">
        {/* Group Summary */}
        <div className="form-section">
          <h3>
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Group Information
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginTop: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.875rem', color: '#6B7280', marginBottom: '0.25rem' }}>Group Name</div>
              <div style={{ fontWeight: 600 }}>{processData?.group?.name || ''}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', color: '#6B7280', marginBottom: '0.25rem' }}>Nationality</div>
              <div style={{ fontWeight: 600 }}>{processData?.group?.nationality || ''}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', color: '#6B7280', marginBottom: '0.25rem' }}>Visa Type</div>
              <div style={{ fontWeight: 600 }}>{processData?.group?.visaType || ''}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.875rem', color: '#6B7280', marginBottom: '0.25rem' }}>Status</div>
              <div style={{ fontWeight: 600 }}>{processData?.group?.status || 'Active'}</div>
            </div>
          </div>
        </div>

        {/* Passengers Summary */}
        <div className="form-section">
          <h3>
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Passengers ({processData?.passengers?.length || 0})
          </h3>
          <div style={{ fontSize: '0.875rem', color: '#6B7280', marginTop: '0.5rem' }}>
            {processData?.passengers?.length || 0} passenger(s) added to this group
          </div>
        </div>

        {/* Flight Summary */}
        {processData?.flights && processData.group?.visaType !== 'No Visa' && (
          <div className="form-section">
            <h3>
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
              Departure Flight
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginTop: '1rem' }}>
              <div>
                <div style={{ fontSize: '0.875rem', color: '#6B7280', marginBottom: '0.25rem' }}>Airline</div>
                <div style={{ fontWeight: 600 }}>{processData.flights.airline || ''}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.875rem', color: '#6B7280', marginBottom: '0.25rem' }}>Flight Number</div>
                <div style={{ fontWeight: 600 }}>{processData.flights.flightNumber || ''}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.875rem', color: '#6B7280', marginBottom: '0.25rem' }}>From</div>
                <div style={{ fontWeight: 600 }}>{processData.flights.departureCity || ''}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.875rem', color: '#6B7280', marginBottom: '0.25rem' }}>To</div>
                <div style={{ fontWeight: 600 }}>{processData.flights.arrivalCity || ''}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.875rem', color: '#6B7280', marginBottom: '0.25rem' }}>Departure</div>
                <div style={{ fontWeight: 600 }}>{processData.flights.departureDate || ''} {processData.flights.departureTime ? `at ${processData.flights.departureTime}` : ''}</div>
              </div>
            </div>
          </div>
        )}

        {/* Accommodation Summary */}
        {processData?.accommodations && (
          <div className="form-section">
            <h3>
              <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              Accommodation
            </h3>
            <div style={{ display: 'grid', gap: '1rem', marginTop: '1rem' }}>
              {processData.accommodations.makkah?.hotelId && (
                <div style={{ padding: '1rem', background: 'rgba(173, 140, 82, 0.05)', borderRadius: '8px' }}>
                  <div style={{ fontWeight: 700, color: '#AD8C52', marginBottom: '0.5rem' }}>Makkah</div>
                  <div style={{ fontSize: '0.875rem' }}>
                    <div><strong>Hotel:</strong> {getHotelName(processData.accommodations.makkah.hotelId)}</div>
                    <div><strong>Check-in:</strong> {processData.accommodations.makkah.checkIn} at {processData.accommodations.makkah.checkInTime}</div>
                    <div><strong>Check-out:</strong> {processData.accommodations.makkah.checkOut} at {processData.accommodations.makkah.checkOutTime}</div>
                  </div>
                </div>
              )}
              {processData.accommodations.madinah?.hotelId && (
                <div style={{ padding: '1rem', background: 'rgba(173, 140, 82, 0.05)', borderRadius: '8px' }}>
                  <div style={{ fontWeight: 700, color: '#AD8C52', marginBottom: '0.5rem' }}>Madinah</div>
                  <div style={{ fontSize: '0.875rem' }}>
                    <div><strong>Hotel:</strong> {getHotelName(processData.accommodations.madinah.hotelId)}</div>
                    <div><strong>Check-in:</strong> {processData.accommodations.madinah.checkIn} at {processData.accommodations.madinah.checkInTime}</div>
                    <div><strong>Check-out:</strong> {processData.accommodations.madinah.checkOut} at {processData.accommodations.madinah.checkOutTime}</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Next Steps Info */}
        <div style={{
          padding: '1.25rem',
          background: 'linear-gradient(135deg, rgba(173, 140, 82, 0.1), rgba(201, 169, 110, 0.1))',
          border: '2px solid rgba(173, 140, 82, 0.2)',
          borderRadius: '12px',
          marginTop: '1.5rem'
        }}>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <svg width="24" height="24" fill="none" stroke="#AD8C52" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <div style={{ fontWeight: 700, color: '#AD8C52', marginBottom: '0.5rem' }}>Next: Add Umrah Activities</div>
              <div style={{ fontSize: '0.875rem', color: '#6B7280' }}>
                After saving this process, you'll be redirected to the Activities page where you can add Umrah activities for this group.
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="step-actions">
        <button onClick={onBack} className="btn-secondary" disabled={isSubmitting}>
          <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <button 
          onClick={handleComplete} 
          className="btn-primary"
          disabled={isSubmitting}
          style={{ 
            background: isSubmitting ? '#9CA3AF' : 'linear-gradient(135deg, #AD8C52, #C9A96E)',
            cursor: isSubmitting ? 'not-allowed' : 'pointer',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {isSubmitting ? (
            <>
              <svg 
                width="20" 
                height="20" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
                style={{ animation: 'spin 1s linear infinite' }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {isEditing ? 'Updating Process...' : 'Saving Process...'}
            </>
          ) : (
            <>
              {isEditing ? (
                <>
                  Update Process
                  <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </>
              ) : (
                <>
                  Save & Continue to Activities
                  <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </>
              )}
            </>
          )}
        </button>
      </div>

      <style>{`
        @keyframes slideInRight {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default ActivitiesStep;
