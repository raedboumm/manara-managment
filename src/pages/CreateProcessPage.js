import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './CreateProcessPage.css';

// Import step components (we'll create these)
import GroupDetailsStep from '../components/process-steps/GroupDetailsStep';
import PassengerManifestStep from '../components/process-steps/PassengerManifestStep';
import FlightScheduleStep from '../components/process-steps/FlightScheduleStep';
import AccommodationStep from '../components/process-steps/AccommodationStep';
import ActivitiesStep from '../components/process-steps/ActivitiesStep';

const CreateProcessPage = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isEditing, setIsEditing] = useState(false);
  const [editingGroupId, setEditingGroupId] = useState(null);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [notification, setNotification] = useState(null);
  const [processData, setProcessData] = useState({
    group: null,
    passengers: [],
    flights: [],
    hotels: [],
    activities: []
  });

  // Show notification helper
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Compress base64 image to reduce size
  const compressImage = (base64String) => {
    if (!base64String || !base64String.startsWith('data:image')) return Promise.resolve(base64String);
    
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        // Compress to 70% quality JPEG
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
      img.onerror = () => resolve(base64String);
      img.src = base64String;
    });
  };

  // Load saved process on mount
  React.useEffect(() => {
    const savedProcess = localStorage.getItem('incompleteProcess');
    if (savedProcess) {
      const { data, step, editing, groupId } = JSON.parse(savedProcess);
      setProcessData(data);
      setCurrentStep(step || 1);
      setIsEditing(editing || false);
      setEditingGroupId(groupId || null);
      
      // If editing, mark all steps as completed
      if (editing) {
        setCompletedSteps([1, 2, 3, 4, 5]);
      }
    }
  }, []);

  // Auto-save process (WITHOUT images to save space)
  React.useEffect(() => {
    if (processData.group) {
      // Save without images to avoid quota issues
      const dataToSave = {
        ...processData,
        passengers: processData.passengers?.map(p => ({
          ...p,
          // Remove images from auto-save, they'll be saved at the end
          passengerPhoto: '',
          photo: '',
          idPassportCopy: '',
          passportIdPhoto: ''
        })) || []
      };
      
      try {
        localStorage.setItem('incompleteProcess', JSON.stringify({
          data: dataToSave,
          step: currentStep
        }));
      } catch (e) {
        console.warn('Could not auto-save process:', e);
      }
    }
  }, [processData.group, currentStep]);

  const isNoVisa = processData?.group?.visaType === 'No Visa';

  const allSteps = [
    {
      id: 1,
      title: 'Group Details',
      subtitle: 'Basic Information',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
          <circle cx="9" cy="7" r="4"></circle>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
        </svg>
      )
    },
    {
      id: 2,
      title: 'Passenger Manifest',
      subtitle: 'Add Travelers',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="16" y1="13" x2="8" y2="13"></line>
          <line x1="16" y1="17" x2="8" y2="17"></line>
          <polyline points="10 9 9 9 8 9"></polyline>
        </svg>
      )
    },
    {
      id: 3,
      title: 'Flight Schedule',
      subtitle: 'Book Flights',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"></path>
        </svg>
      )
    },
    {
      id: 4,
      title: 'Accommodation',
      subtitle: 'Hotel Bookings',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
          <polyline points="9 22 9 12 15 12 15 22"></polyline>
        </svg>
      )
    },
    {
      id: 5,
      title: 'Activities',
      subtitle: 'Umrah Schedule',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="16" y1="2" x2="16" y2="6"></line>
          <line x1="8" y1="2" x2="8" y2="6"></line>
          <line x1="3" y1="10" x2="21" y2="10"></line>
        </svg>
      )
    }
  ];

  // Filter steps based on visa type - only remove Flight Schedule for No Visa
  const steps = isNoVisa 
    ? allSteps.filter(step => step.id !== 3) // Remove only Flight Schedule for No Visa
    : allSteps;

  const handleNext = (stepData) => {
    const updatedData = {
      ...processData,
      ...stepData
    };
    setProcessData(updatedData);
    
    // If "No Visa" was just selected, the steps will be re-filtered
    // Move to next step in the filtered list
    const currentStepIndex = steps.findIndex(s => s.id === currentStep);
    if (currentStepIndex < steps.length - 1) {
      setCurrentStep(steps[currentStepIndex + 1].id);
    } else {
      // Process complete - save all data
      handleComplete();
    }
  };

  const handleBack = () => {
    const currentStepIndex = steps.findIndex(s => s.id === currentStep);
    if (currentStepIndex > 0) {
      setCurrentStep(steps[currentStepIndex - 1].id);
    }
  };

  const handleComplete = async () => {
    try {
      showNotification('⏳ Saving data...', 'info');
      
      // Save passengers to the main passengers array
      if (processData.passengers && processData.passengers.length > 0) {
        let existingPassengers = JSON.parse(localStorage.getItem('passengers') || '[]');
        
        // Compress existing passengers if they have large uncompressed images
        const needsCompression = existingPassengers.some(p => 
          (p.passengerPhoto && p.passengerPhoto.length > 100000) ||
          (p.idPassportCopy && p.idPassportCopy.length > 100000)
        );
        
        if (needsCompression) {
          console.log('🔄 Compressing existing passengers...');
          showNotification('🔄 Optimizing existing data...', 'info');
          existingPassengers = await Promise.all(
            existingPassengers.map(async (p) => ({
              ...p,
              passengerPhoto: p.passengerPhoto?.length > 100000 ? await compressImage(p.passengerPhoto) : p.passengerPhoto,
              photo: p.photo?.length > 100000 ? await compressImage(p.photo) : p.photo,
              idPassportCopy: p.idPassportCopy?.length > 100000 ? await compressImage(p.idPassportCopy) : p.idPassportCopy,
              passportIdPhoto: p.passportIdPhoto?.length > 100000 ? await compressImage(p.passportIdPhoto) : p.passportIdPhoto
            }))
          );
        }
        
        // Images are already compressed during Excel import
        const passengersWithGroupId = processData.passengers.map(p => ({
          ...p,
          groupId: processData.group?.id,
          passengerPhoto: p.passengerPhoto || p.photo || '',
          idPassportCopy: p.idPassportCopy || p.passportIdPhoto || '',
          photo: p.photo || p.passengerPhoto || '',
          passportIdPhoto: p.passportIdPhoto || p.idPassportCopy || ''
        }));
        
        // Merge with existing passengers
        const allPassengers = [...existingPassengers, ...passengersWithGroupId];
        
        try {
          localStorage.setItem('passengers', JSON.stringify(allPassengers));
          console.log('✅ Successfully saved', passengersWithGroupId.length, 'passengers');
        } catch (quotaError) {
          if (quotaError.name === 'QuotaExceededError') {
            showNotification('⚠️ Storage limit reached. Images were compressed but storage is still full. Please reduce the number of passengers or clear old data.', 'error');
            return;
          }
          throw quotaError;
        }
      }
      
      // Clear incomplete process
      localStorage.removeItem('incompleteProcess');
      
      showNotification('✅ Process completed successfully!', 'success');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (error) {
      console.error('Error saving process:', error);
      showNotification('❌ Error saving data: ' + error.message, 'error');
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return <GroupDetailsStep processData={processData} onNext={handleNext} onBack={() => navigate('/dashboard')} isEditing={isEditing} editingGroupId={editingGroupId} />;
      case 2:
        return <PassengerManifestStep processData={processData} onNext={handleNext} onBack={handleBack} isEditing={isEditing} editingGroupId={editingGroupId} />;
      case 3:
        return <FlightScheduleStep processData={processData} onNext={handleNext} onBack={handleBack} isEditing={isEditing} editingGroupId={editingGroupId} />;
      case 4:
        return <AccommodationStep processData={processData} onNext={handleNext} onBack={handleBack} isEditing={isEditing} editingGroupId={editingGroupId} />;
      case 5:
        return <ActivitiesStep processData={processData} onNext={handleNext} onBack={handleBack} isEditing={isEditing} editingGroupId={editingGroupId} />;
      default:
        return null;
    }
  };

  return (
    <div className="create-process-page">
      {/* Progress Timeline */}
      <div className="process-timeline">
        <div className="timeline-container">
          {steps.map((step, index) => (
            <div key={step.id} className="timeline-step-wrapper">
              <div 
                className={`timeline-step ${currentStep === step.id ? 'active' : ''} ${(isEditing || currentStep > step.id) && completedSteps.includes(step.id) ? 'completed' : ''} ${(isEditing || currentStep >= step.id) ? 'clickable' : ''}`}
                onClick={() => {
                  // When editing, allow clicking any step; otherwise only completed/current
                  if (isEditing || currentStep >= step.id) {
                    setCurrentStep(step.id);
                  }
                }}
                style={{ cursor: (isEditing || currentStep >= step.id) ? 'pointer' : 'default' }}
              >
                <div className="step-icon">
                  {((isEditing && completedSteps.includes(step.id)) || currentStep > step.id) ? (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  ) : (
                    step.icon
                  )}
                </div>
                <div className="step-info">
                  <div className="step-title">{step.title}</div>
                  <div className="step-subtitle">{step.subtitle}</div>
                </div>
                <div className="step-number">{index + 1}</div>
              </div>
              {index < steps.length - 1 && (
                <div className={`timeline-connector ${currentStep > step.id ? 'completed' : ''}`}></div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Step Content */}
      <div className="process-content">
        {renderStepContent()}
      </div>

      {/* Notification Popup */}
      {notification && (
        <div className={`notification-popup ${notification.type}`}>
          <div className="notification-content">
            <span className="notification-message">{notification.message}</span>
            <button 
              className="notification-close"
              onClick={() => setNotification(null)}
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateProcessPage;
