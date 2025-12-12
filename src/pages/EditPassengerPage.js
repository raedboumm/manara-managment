import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './AddPassengerPage.css';

const EditPassengerPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [groups, setGroups] = useState([]);
  const [formData, setFormData] = useState({
    groupId: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    maritalStatus: '',
    dateOfBirth: '',
    gender: '',
    passportNumber: '',
    passengerPhoto: '',
    idPassportCopy: ''
  });
  const [photoPreview, setPhotoPreview] = useState('');
  const [documentPreview, setDocumentPreview] = useState('');
  const [errors, setErrors] = useState({});
  const [fullScreenImage, setFullScreenImage] = useState(null);

  useEffect(() => {
    loadGroups();
    loadPassenger();
  }, [id]);

  const loadGroups = () => {
    const allGroups = [];
    const groupIds = new Set();

    // Load from individual keys (group_*)
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith('group_')) {
        const group = JSON.parse(localStorage.getItem(key));
        if (!groupIds.has(group.id)) {
          allGroups.push(group);
          groupIds.add(group.id);
        }
      }
    }

    // Load from groups array
    const groupsArray = JSON.parse(localStorage.getItem('groups') || '[]');
    groupsArray.forEach(group => {
      if (!groupIds.has(group.id)) {
        allGroups.push(group);
        groupIds.add(group.id);
      }
    });

    setGroups(allGroups);
  };

  const loadPassenger = () => {
    const passengers = JSON.parse(localStorage.getItem('passengers') || '[]');
    const passenger = passengers.find(p => p.id === parseInt(id));
    
    if (passenger) {
      // Check all field variations for photos
      const photoData = passenger.passengerPhoto || passenger.photo || '';
      const idData = passenger.idPassportCopy || passenger.passportIdPhoto || '';
      
      console.log('Loading passenger:', {
        name: `${passenger.firstName} ${passenger.lastName}`,
        hasPassengerPhoto: !!passenger.passengerPhoto,
        hasPhoto: !!passenger.photo,
        hasIdPassportCopy: !!passenger.idPassportCopy,
        hasPassportIdPhoto: !!passenger.passportIdPhoto,
        photoLength: photoData.length,
        idLength: idData.length
      });
      
      setFormData({
        groupId: passenger.groupId || '',
        firstName: passenger.firstName || '',
        lastName: passenger.lastName || '',
        phoneNumber: passenger.phoneNumber || '',
        maritalStatus: passenger.maritalStatus || '',
        dateOfBirth: passenger.dateOfBirth || '',
        gender: passenger.gender || '',
        passportNumber: passenger.passportNumber || '',
        passengerPhoto: photoData,
        idPassportCopy: idData
      });
      setPhotoPreview(photoData);
      setDocumentPreview(idData);
    } else {
      alert('Passenger not found');
      navigate('/passengers');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      // Check file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }

      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size should be less than 5MB');
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'photo') {
          setPhotoPreview(reader.result);
          setFormData(prev => ({ ...prev, passengerPhoto: reader.result }));
        } else {
          setDocumentPreview(reader.result);
          setFormData(prev => ({ ...prev, idPassportCopy: reader.result }));
        }
      };
      reader.readAsDataURL(file);

      // Clear error
      if (errors[type === 'photo' ? 'passengerPhoto' : 'idPassportCopy']) {
        setErrors(prev => ({
          ...prev,
          [type === 'photo' ? 'passengerPhoto' : 'idPassportCopy']: ''
        }));
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.groupId) newErrors.groupId = 'Please select a group';
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';
    if (!formData.phoneNumber.trim()) newErrors.phoneNumber = 'Phone number is required';
    if (!formData.maritalStatus) newErrors.maritalStatus = 'Marital status is required';
    if (!formData.dateOfBirth) newErrors.dateOfBirth = 'Date of birth is required';
    if (!formData.gender) newErrors.gender = 'Gender is required';
    if (!formData.passportNumber.trim()) newErrors.passportNumber = 'ID/Passport number is required';
    if (!photoPreview) newErrors.passengerPhoto = 'Passenger photo is required';
    if (!documentPreview) newErrors.idPassportCopy = 'ID/Passport copy is required';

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

    // Update passenger object
    const updatedPassenger = {
      id: parseInt(id),
      groupId: formData.groupId,
      fullName: `${formData.firstName} ${formData.lastName}`,
      firstName: formData.firstName,
      lastName: formData.lastName,
      phoneNumber: formData.phoneNumber,
      maritalStatus: formData.maritalStatus,
      dateOfBirth: formData.dateOfBirth,
      gender: formData.gender,
      passportNumber: formData.passportNumber,
      passengerPhoto: photoPreview,
      idPassportCopy: documentPreview,
      updatedAt: new Date().toISOString()
    };

    // Get selected group info
    const selectedGroup = groups.find(g => g.id === formData.groupId);
    if (selectedGroup) {
      updatedPassenger.nationality = selectedGroup.nationality;
      updatedPassenger.groupName = selectedGroup.groupName;
    }

    // Update in localStorage
    const passengers = JSON.parse(localStorage.getItem('passengers') || '[]');
    const index = passengers.findIndex(p => p.id === parseInt(id));
    
    if (index !== -1) {
      // Keep the original createdAt date
      updatedPassenger.createdAt = passengers[index].createdAt;
      passengers[index] = updatedPassenger;
      localStorage.setItem('passengers', JSON.stringify(passengers));
      
      alert('Passenger updated successfully!');
      navigate('/passengers');
    } else {
      alert('Error updating passenger');
    }
  };

  return (
    <div className="add-passenger-page">
      <div className="page-header">
        <button className="btn-back" onClick={() => navigate('/passengers')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
          Back to Passengers
        </button>
        <h1>Edit Passenger</h1>
        <p>Update passenger information and documentation</p>
      </div>

      <form onSubmit={handleSubmit} className="passenger-form">
        {/* Group Selection */}
        <div className="form-section">
          <div className="section-title">
            <h2>Group Selection</h2>
          </div>
          <div className="section-content">
            <div className="form-group">
              <label htmlFor="groupId">Select Group *</label>
              <select
                id="groupId"
                name="groupId"
                value={formData.groupId}
                onChange={handleInputChange}
                className={errors.groupId ? 'error' : ''}
              >
                <option value="">-- Choose a group --</option>
                {groups.map(group => (
                  <option key={group.id} value={group.id}>
                    {group.groupName} - {group.nationality}
                  </option>
                ))}
              </select>
              {errors.groupId && <span className="error-message">{errors.groupId}</span>}
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="form-section">
          <div className="section-title">
            <h2>Personal Information</h2>
          </div>
          <div className="section-content">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="firstName">First Name *</label>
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

              <div className="form-group">
                <label htmlFor="lastName">Last Name *</label>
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
              <div className="form-group">
                <label htmlFor="gender">Gender *</label>
                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  className={errors.gender ? 'error' : ''}
                >
                  <option value="">-- Select gender --</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
                {errors.gender && <span className="error-message">{errors.gender}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="dateOfBirth">Date of Birth *</label>
                <input
                  type="date"
                  id="dateOfBirth"
                  name="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={handleInputChange}
                  className={errors.dateOfBirth ? 'error' : ''}
                />
                {errors.dateOfBirth && <span className="error-message">{errors.dateOfBirth}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="maritalStatus">Marital Status *</label>
                <select
                  id="maritalStatus"
                  name="maritalStatus"
                  value={formData.maritalStatus}
                  onChange={handleInputChange}
                  className={errors.maritalStatus ? 'error' : ''}
                >
                  <option value="">-- Select status --</option>
                  <option value="Single">Single</option>
                  <option value="Married">Married</option>
                </select>
                {errors.maritalStatus && <span className="error-message">{errors.maritalStatus}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="phoneNumber">Phone Number *</label>
                <input
                  type="tel"
                  id="phoneNumber"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                  placeholder="+966 50 123 4567"
                  className={errors.phoneNumber ? 'error' : ''}
                />
                {errors.phoneNumber && <span className="error-message">{errors.phoneNumber}</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Document Information */}
        <div className="form-section">
          <div className="section-title">
            <h2>Document Information</h2>
          </div>
          <div className="section-content">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="passportNumber">ID / Passport Number *</label>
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
            <p className="info-note" style={{marginTop: '10px', color: '#666', fontSize: '14px'}}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{verticalAlign: 'middle', marginRight: '5px'}}>
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="16" x2="12" y2="12"></line>
                <line x1="12" y1="8" x2="12.01" y2="8"></line>
              </svg>
              Room assignment managed in Hotel Room Management
            </p>
          </div>
        </div>

        {/* Upload Documents */}
        <div className="form-section">
          <div className="section-title">
            <h2>Upload Documents</h2>
          </div>
          <div className="section-content">
            <div className="form-row">
              <div className="form-group">
                <label>Passenger Photo *</label>
                <div className={`file-upload-area ${errors.passengerPhoto ? 'error' : ''}`}>
                  {photoPreview ? (
                    <div className="image-preview-container">
                      <div className="image-preview" onClick={() => setFullScreenImage({ src: photoPreview, title: 'Passenger Photo' })}>
                        <img src={photoPreview} alt="Passenger" />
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
                      <input
                        type="file"
                        id="passengerPhoto"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, 'photo')}
                        style={{ display: 'none' }}
                      />
                      <label htmlFor="passengerPhoto" className="modify-image-btn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                        Modify Photo
                      </label>
                    </div>
                  ) : (
                    <>
                      <input
                        type="file"
                        id="passengerPhoto"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, 'photo')}
                        style={{ display: 'none' }}
                      />
                      <label htmlFor="passengerPhoto" className="file-upload-label">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                          <circle cx="8.5" cy="8.5" r="1.5"></circle>
                          <polyline points="21 15 16 10 5 21"></polyline>
                        </svg>
                        <p>Click to upload passenger photo</p>
                        <span>PNG, JPG up to 5MB</span>
                      </label>
                    </>
                  )}
                </div>
                {errors.passengerPhoto && <span className="error-message">{errors.passengerPhoto}</span>}
              </div>

              <div className="form-group">
                <label>ID / Passport Copy *</label>
                <div className={`file-upload-area ${errors.idPassportCopy ? 'error' : ''}`}>
                  {documentPreview ? (
                    <div className="image-preview-container">
                      <div className="image-preview" onClick={() => setFullScreenImage({ src: documentPreview, title: 'ID / Passport Copy' })}>
                        <img src={documentPreview} alt="ID/Passport" />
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
                      <input
                        type="file"
                        id="idPassportCopy"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, 'document')}
                        style={{ display: 'none' }}
                      />
                      <label htmlFor="idPassportCopy" className="modify-image-btn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                        Modify Document
                      </label>
                    </div>
                  ) : (
                    <>
                      <input
                        type="file"
                        id="idPassportCopy"
                        accept="image/*"
                        onChange={(e) => handleFileChange(e, 'document')}
                        style={{ display: 'none' }}
                      />
                      <label htmlFor="idPassportCopy" className="file-upload-label">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                          <polyline points="14 2 14 8 20 8"></polyline>
                          <line x1="16" y1="13" x2="8" y2="13"></line>
                          <line x1="16" y1="17" x2="8" y2="17"></line>
                          <polyline points="10 9 9 9 8 9"></polyline>
                        </svg>
                        <p>Click to upload ID/Passport copy</p>
                        <span>PNG, JPG up to 5MB</span>
                      </label>
                    </>
                  )}
                </div>
                {errors.idPassportCopy && <span className="error-message">{errors.idPassportCopy}</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="form-actions">
          <button type="button" className="btn-cancel-form" onClick={() => navigate('/passengers')}>
            Cancel
          </button>
          <button type="submit" className="btn-submit-form">
            Update Passenger
          </button>
        </div>
      </form>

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

export default EditPassengerPage;
