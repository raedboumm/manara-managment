// Create Group Wizard - Step-by-step process
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GroupInitialization from '../components/modules/GroupInitialization';
import PassengerManagement from '../components/modules/PassengerManagement';
import FlightTimeline from '../components/modules/FlightTimeline';
import Accommodation from '../components/modules/Accommodation';
import './CreateGroupWizard.css';

const CreateGroupWizard = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [groupData, setGroupData] = useState({});
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const totalSteps = 4;

  const handleStepComplete = (stepData) => {
    setGroupData({ ...groupData, ...stepData });
    
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      // Save complete group data
      alert('Group created successfully! 🎉');
      navigate('/dashboard');
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    } else {
      navigate('/dashboard');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="wizard-page">
      {/* Header */}
      <div className="wizard-header">
        <button className="btn-back" onClick={() => navigate('/groups')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
          Back
        </button>
        <div className="wizard-branding">
          <h1 className="wizard-logo">Create New Group</h1>
          <p className="wizard-user">Step-by-step group creation</p>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="wizard-progress-section">
        <div className="container">
          <div className="progress-bar-container">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            ></div>
          </div>
          
          <div className="steps-indicator">
            {[
              { num: 1, label: 'Group Info' },
              { num: 2, label: 'Passengers' },
              { num: 3, label: 'Flights' },
              { num: 4, label: 'Hotels' }
            ].map((step) => (
              <div 
                key={step.num}
                className={`step-item ${currentStep === step.num ? 'active' : ''} ${currentStep > step.num ? 'completed' : ''}`}
              >
                <div className="step-circle">
                  {currentStep > step.num ? '✓' : step.num}
                </div>
                <div className="step-label">{step.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Wizard Content */}
      <div className="wizard-content">
        {currentStep === 1 && (
          <GroupInitialization 
            onNext={handleStepComplete}
            onBack={handleBack}
            initialData={groupData}
          />
        )}
        
        {currentStep === 2 && (
          <PassengerManagement 
            groupId={groupData.id}
            onNext={handleStepComplete}
            onBack={handleBack}
          />
        )}
        
        {currentStep === 3 && (
          <FlightTimeline 
            groupId={groupData.id}
            onNext={handleStepComplete}
            onBack={handleBack}
          />
        )}
        
        {currentStep === 4 && (
          <Accommodation 
            groupId={groupData.id}
            onNext={handleStepComplete}
            onBack={handleBack}
          />
        )}
      </div>
    </div>
  );
};

export default CreateGroupWizard;
