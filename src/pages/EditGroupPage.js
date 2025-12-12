import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import '../components/modules/GroupInitialization.css';

const EditGroupPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [showToast, setShowToast] = useState(false);
  const [formData, setFormData] = useState({
    groupName: '',
    nationality: '',
    visaType: 'Umrah',
    statusLabel: 'Normal',
    costPerPerson: '',
    sellingPrice: ''
  });

  const nationalities = [
    'Saudi Arabia', 'Egypt', 'Jordan', 'Lebanon', 'Syria', 'Iraq', 
    'Palestine', 'Morocco', 'Tunisia', 'Algeria', 'Libya', 'Sudan',
    'Yemen', 'Bahrain', 'Kuwait', 'Oman', 'Qatar', 'UAE',
    'Pakistan', 'India', 'Bangladesh', 'Indonesia', 'Malaysia',
    'Turkey', 'Other'
  ];

  useEffect(() => {
    // Load group data
    const group = JSON.parse(localStorage.getItem(`group_${id}`));
    if (group) {
      setFormData({
        groupName: group.groupName || '',
        nationality: group.nationality || '',
        visaType: group.visaType || 'Umrah',
        statusLabel: group.statusLabel || 'Normal',
        costPerPerson: group.costPerPerson || '',
        sellingPrice: group.sellingPrice || ''
      });
    } else {
      navigate('/groups');
    }
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const calculateProfit = () => {
    const cost = parseFloat(formData.costPerPerson) || 0;
    const selling = parseFloat(formData.sellingPrice) || 0;
    const profit = selling - cost;
    const margin = cost > 0 ? ((profit / cost) * 100).toFixed(2) : 0;
    return { profit, margin };
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Get existing group data
    const existingGroup = JSON.parse(localStorage.getItem(`group_${id}`));
    
    // Update group with new data while preserving createdAt
    const updatedGroup = {
      ...existingGroup,
      ...formData,
      id: id,
      updatedAt: new Date().toISOString()
    };

    // Save to localStorage
    localStorage.setItem(`group_${id}`, JSON.stringify(updatedGroup));

    // Show success toast
    setShowToast(true);
    
    // Hide toast and navigate after 2 seconds
    setTimeout(() => {
      setShowToast(false);
      navigate('/groups');
    }, 2000);
  };

  const handleCancel = () => {
    if (window.confirm('Are you sure you want to cancel? All changes will be lost.')) {
      navigate('/groups');
    }
  };

  const { profit, margin } = calculateProfit();

  return (
    <div className="module-container">
      {/* Back Button */}
      <button className="btn-back-top" onClick={() => navigate('/groups')}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <polyline points="15 18 9 12 15 6"></polyline>
        </svg>
        Back to Groups
      </button>

      <div className="luxury-card pattern-background">
        <div className="luxury-card-header">
          <h2 className="luxury-card-title">
            Edit Group
          </h2>
          <p className="step-description">Update group information and financial details</p>
        </div>

        <form onSubmit={handleSubmit} className="group-form">
          {/* Group Name */}
          <div className="form-group">
            <label className="form-label">
              Group Name <span className="required">*</span>
            </label>
            <input
              type="text"
              name="groupName"
              className="form-input"
              placeholder="e.g., Al-Falah Umrah Group 2024"
              value={formData.groupName}
              onChange={handleChange}
              required
            />
          </div>

          {/* Nationality */}
          <div className="form-group">
            <label className="form-label">
              Nationality <span className="required">*</span>
            </label>
            <select
              name="nationality"
              className="form-select"
              value={formData.nationality}
              onChange={handleChange}
              required
            >
              <option value="">Select Nationality</option>
              {nationalities.map((country) => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>
          </div>

          {/* Visa Type and Status Label - Side by side */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Visa Type</label>
              <select
                name="visaType"
                className="form-select"
                value={formData.visaType}
                onChange={handleChange}
              >
                <option value="Umrah">Umrah Visa</option>
                <option value="Tourist">Tourist Visa</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Status Label</label>
              <select
                name="statusLabel"
                className="form-select"
                value={formData.statusLabel}
                onChange={handleChange}
              >
                <option value="Normal">Normal</option>
                <option value="VIP">VIP</option>
              </select>
            </div>
          </div>

          {/* Financial Section */}
          <div className="financial-section">
            <h3 className="section-title">
              <span className="gold-icon">💰</span>
              Financial Details
            </h3>
            
            <div className="form-row">
              {/* Cost Price */}
              <div className="form-group">
                <label className="form-label">
                  Cost Per Person (Buy) <span className="required">*</span>
                </label>
                <div className="currency-input">
                  <span className="currency-symbol">SAR</span>
                  <input
                    type="number"
                    name="costPerPerson"
                    className="form-input with-currency"
                    placeholder="0.00"
                    value={formData.costPerPerson}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              {/* Selling Price */}
              <div className="form-group">
                <label className="form-label">
                  Selling Price Per Person <span className="required">*</span>
                </label>
                <div className="currency-input">
                  <span className="currency-symbol">SAR</span>
                  <input
                    type="number"
                    name="sellingPrice"
                    className="form-input with-currency"
                    placeholder="0.00"
                    value={formData.sellingPrice}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Profit Display */}
            {formData.costPerPerson && formData.sellingPrice && (
              <div className="profit-display">
                <div className="profit-card">
                  <div className="profit-label">Profit Per Person</div>
                  <div className="profit-value" style={{ color: profit >= 0 ? 'var(--emerald-green)' : '#dc3545' }}>
                    {profit >= 0 ? '+' : ''}{profit.toFixed(2)} SAR
                  </div>
                </div>
                <div className="profit-card">
                  <div className="profit-label">Profit Margin</div>
                  <div className="profit-value" style={{ color: margin >= 0 ? 'var(--metallic-gold)' : '#dc3545' }}>
                    {margin}%
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button type="button" onClick={handleCancel} className="btn-cancel-form">
              ← Cancel
            </button>
            <button type="submit" className="btn-submit-form">
              Update Group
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
          <span>Group updated successfully!</span>
        </div>
      )}
    </div>
  );
};

export default EditGroupPage;
