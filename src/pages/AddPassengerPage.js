import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AddPassengerPage.css';

const AddPassengerPage = () => {
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [showToast, setShowToast] = useState(false);
  const [formData, setFormData] = useState({
    groupId: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    maritalStatus: '',
    dateOfBirth: '',
    gender: '',
    passportNumber: '',
    passengerPhoto: null,
    idPassportCopy: null
  });
  const [errors, setErrors] = useState({});
  const [photoPreview, setPhotoPreview] = useState(null);
  const [documentPreview, setDocumentPreview] = useState(null);
  const [fullScreenImage, setFullScreenImage] = useState(null);

  useEffect(() => {
    // Load groups from both storage formats
    const loadedGroups = [];
    const groupIds = new Set();
    
    // Load from old format (group_* keys)
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('group_')) {
        const group = JSON.parse(localStorage.getItem(key));
        if (!groupIds.has(group.id)) {
          loadedGroups.push(group);
          groupIds.add(group.id);
        }
      }
    }
    
    // Load from new format (groups array)
    const groupsArray = JSON.parse(localStorage.getItem('groups') || '[]');
    groupsArray.forEach(group => {
      if (!groupIds.has(group.id)) {
        loadedGroups.push(group);
        groupIds.add(group.id);
      }
    });
    
    setGroups(loadedGroups);
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (files && files[0]) {
      const file = files[0];
      setFormData(prev => ({ ...prev, [name]: file }));
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        if (name === 'passengerPhoto') {
          setPhotoPreview(reader.result);
        } else if (name === 'idPassportCopy') {
          setDocumentPreview(reader.result);
        }
      };
      reader.readAsDataURL(file);
      
      // Clear error
      if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: '' }));
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.groupId) newErrors.groupId = 'Group selection is required';
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.phoneNumber.trim()) newErrors.phoneNumber = 'Phone number is required';
    if (!formData.maritalStatus) newErrors.maritalStatus = 'Marital status is required';
    if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
    if (!formData.gender) newErrors.gender = 'Gender is required';
    if (!formData.passportNumber.trim()) newErrors.passportNumber = 'ID/Passport number is required';
    if (!formData.passengerPhoto) newErrors.passengerPhoto = 'Passenger photo is required';
    if (!formData.idPassportCopy) newErrors.idPassportCopy = 'ID/Passport copy is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      // Scroll to first error
      const firstError = document.querySelector('.error-message');
      if (firstError) {
        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // Create passenger object
    const newPassenger = {
      id: Date.now(),
      groupId: formData.groupId,
      fullName: `${formData.firstName} ${formData.lastName}`,
      firstName: formData.firstName,
      lastName: formData.lastName,
      phoneNumber: formData.phoneNumber,
      maritalStatus: formData.maritalStatus,
      dateOfBirth: formData.dateOfBirth,
      gender: formData.gender,
      passportNumber: formData.passportNumber,
      passengerPhoto: photoPreview, // Store base64 image
      idPassportCopy: documentPreview, // Store base64 image
      createdAt: new Date().toISOString()
    };

    // Get selected group info
    const selectedGroup = groups.find(g => g.id === formData.groupId);
    if (selectedGroup) {
      newPassenger.nationality = selectedGroup.nationality;
      newPassenger.groupName = selectedGroup.groupName;
    }

    // Save to localStorage
    const existingPassengers = JSON.parse(localStorage.getItem('passengers') || '[]');
    existingPassengers.push(newPassenger);
    localStorage.setItem('passengers', JSON.stringify(existingPassengers));

    // Show success toast
    setShowToast(true);
    
    // Hide toast and navigate after 2 seconds
    setTimeout(() => {
      setShowToast(false);
      navigate('/passengers');
    }, 2000);
  };

  const handleCancel = () => {
    if (window.confirm('Are you sure you want to cancel? All data will be lost.')) {
      navigate('/passengers');
    }
  };

  return (
    <div className="add-passenger-page">
      <div className="add-passenger-container">
        {/* Header */}
        <div className="page-header-add">
          <button className="btn-back" onClick={() => navigate('/passengers')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
            Back to Passengers
          </button>
          <div>
            <h1>Add New Passenger</h1>
            <p>Fill in all required information to add a passenger to a group</p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="passenger-form-page">
          {/* Group Selection - Full Width */}
          <div className="form-section">
            <h2 className="section-title">Group Information</h2>
            <div className="form-row">
              <div className="form-field full-width">
                <label htmlFor="groupId">
                  Select Group <span className="required">*</span>
                </label>
                <select
                  id="groupId"
                  name="groupId"
                  value={formData.groupId}
                  onChange={handleInputChange}
                  className={errors.groupId ? 'error' : ''}
                >
                  <option value="">-- Select a Group --</option>
                  {groups.map(group => (
                    <option key={group.id} value={group.id}>
                      {group.groupName} - {group.nationality} ({group.visaType})
                    </option>
                  ))}
                </select>
                {errors.groupId && <span className="error-message">{errors.groupId}</span>}
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div className="form-section">
            <h2 className="section-title">Personal Information</h2>
            <div className="form-row">
              <div className="form-field">
                <label htmlFor="firstName">
                  First Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  placeholder="Enter first name"
                  className={errors.firstName ? 'error' : ''}
                />
                {errors.firstName && <span className="error-message">{errors.firstName}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="lastName">
                  Last Name <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  placeholder="Enter last name"
                  className={errors.lastName ? 'error' : ''}
                />
                {errors.lastName && <span className="error-message">{errors.lastName}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="gender">
                  Gender <span className="required">*</span>
                </label>
                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  className={errors.gender ? 'error' : ''}
                >
                  <option value="">-- Select Gender --</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
                {errors.gender && <span className="error-message">{errors.gender}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="dateOfBirth">
                  Date of Birth <span className="required">*</span>
                </label>
                <input
                  type="date"
                  id="dateOfBirth"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleInputChange}
                  max={new Date().toISOString().split('T')[0]}
                  className={errors.dateOfBirth ? 'error' : ''}
                />
                {errors.dateOfBirth && <span className="error-message">{errors.dateOfBirth}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="maritalStatus">
                  Marital Status <span className="required">*</span>
                </label>
                <select
                  id="maritalStatus"
                  name="maritalStatus"
                  value={formData.maritalStatus}
                  onChange={handleInputChange}
                  className={errors.maritalStatus ? 'error' : ''}
                >
                  <option value="">-- Select Status --</option>
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                </select>
                {errors.maritalStatus && <span className="error-message">{errors.maritalStatus}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="phoneNumber">
                  Phone Number <span className="required">*</span>
                </label>
                <input
                  type="tel"
                  id="phoneNumber"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                  placeholder="+1234567890"
                  className={errors.phoneNumber ? 'error' : ''}
                />
                {errors.phoneNumber && <span className="error-message">{errors.phoneNumber}</span>}
              </div>
            </div>
          </div>

          {/* Document Information */}
          <div className="form-section">
            <h2 className="section-title">Document Information</h2>
            <div className="form-row">
              <div className="form-field">
                <label htmlFor="passportNumber">
                  ID/Passport Number <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="passportNumber"
                  name="passportNumber"
                  value={formData.passportNumber}
                  onChange={handleInputChange}
                  placeholder="Enter ID or passport number"
                  className={errors.passportNumber ? 'error' : ''}
                />
                {errors.passportNumber && <span className="error-message">{errors.passportNumber}</span>}
              </div>
            </div>
            <p className="info-note">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
              </svg>
              Room assignment will be managed in the Hotel Room Management section
            </p>
          </div>

          {/* File Uploads */}
          <div className="form-section">
            <h2 className="section-title">Upload Documents</h2>
            <div className="form-row">
              {/* Passenger Photo */}
              <div className="form-field">
                <label htmlFor="passengerPhoto">
                  Passenger Photo <span className="required">*</span>
                </label>
                <div className="file-upload-area">
                  <input
                    type="file"
                    id="passengerPhoto"
                    name="passengerPhoto"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="file-input"
                  />
                  {photoPreview ? (
                    <div className="image-preview-container">
                      <div className="preview-container" onClick={() => setFullScreenImage({ src: photoPreview, title: 'Passenger Photo' })}>
                        <img src={photoPreview} alt="Passenger preview" className="image-preview" />
                        <div className="image-overlay">
                          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                            <circle cx="11" cy="11" r="8"></circle>
                            <path d="m21 21-4.35-4.35"></path>
                            <line x1="11" y1="8" x2="11" y2="14"></line>
                            <line x1="8" y1="11" x2="14" y2="11"></line>
                          </svg>
                          <p>Click to view full screen</p>
                        </div>
                      </div>
                      <label htmlFor="passengerPhoto" className="modify-image-btn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                        Modify Photo
                      </label>
                    </div>
                  ) : (
                    <label htmlFor="passengerPhoto" className="file-upload-label">
                      <div className="upload-placeholder">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                          <circle cx="8.5" cy="8.5" r="1.5"></circle>
                          <polyline points="21 15 16 10 5 21"></polyline>
                        </svg>
                        <span>Click to upload passenger photo</span>
                        <span className="upload-hint">PNG, JPG up to 5MB</span>
                      </div>
                    </label>
                  )}
                </div>
                {errors.passengerPhoto && <span className="error-message">{errors.passengerPhoto}</span>}
              </div>

              {/* ID/Passport Copy */}
              <div className="form-field">
                <label htmlFor="idPassportCopy">
                  ID/Passport Copy <span className="required">*</span>
                </label>
                <div className="file-upload-area">
                  <input
                    type="file"
                    id="idPassportCopy"
                    name="idPassportCopy"
                    accept="image/*,.pdf"
                    onChange={handleFileChange}
                    className="file-input"
                  />
                  {documentPreview ? (
                    <div className="image-preview-container">
                      <div className="preview-container" onClick={() => setFullScreenImage({ src: documentPreview, title: 'ID / Passport Copy' })}>
                        <img src={documentPreview} alt="Document preview" className="image-preview" />
                        <div className="image-overlay">
                          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                            <circle cx="11" cy="11" r="8"></circle>
                            <path d="m21 21-4.35-4.35"></path>
                            <line x1="11" y1="8" x2="11" y2="14"></line>
                            <line x1="8" y1="11" x2="14" y2="11"></line>
                          </svg>
                          <p>Click to view full screen</p>
                        </div>
                      </div>
                      <label htmlFor="idPassportCopy" className="modify-image-btn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                        Modify Document
                      </label>
                    </div>
                  ) : (
                    <label htmlFor="idPassportCopy" className="file-upload-label">
                      <div className="upload-placeholder">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                          <polyline points="14 2 14 8 20 8"></polyline>
                          <line x1="16" y1="13" x2="8" y2="13"></line>
                          <line x1="16" y1="17" x2="8" y2="17"></line>
                          <polyline points="10 9 9 9 8 9"></polyline>
                        </svg>
                        <span>Click to upload ID/Passport copy</span>
                        <span className="upload-hint">PNG, JPG, PDF up to 5MB</span>
                      </div>
                    </label>
                  )}
                </div>
                {errors.idPassportCopy && <span className="error-message">{errors.idPassportCopy}</span>}
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button type="button" onClick={handleCancel} className="btn-cancel-form">
              Cancel
            </button>
            <button type="submit" className="btn-submit-form">
              Add Passenger
            </button>
          </div>
        </form>
      </div>

      {/* Toast Notification */}
      {showToast && (
        <div className="toast-notification">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          <span>Passenger created successfully!</span>
        </div>
      )}

      {/* Full Screen Image Modal */}
      {fullScreenImage && (
        <div className="fullscreen-modal" onClick={() => setFullScreenImage(null)}>
          <div className="fullscreen-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal" onClick={() => setFullScreenImage(null)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
            <h3>{fullScreenImage.title}</h3>
            <div className="fullscreen-image-container">
              <img src={fullScreenImage.src} alt={fullScreenImage.title} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddPassengerPage;
