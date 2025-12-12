import React, { useState } from 'react';
import './StepStyles.css';

const GroupDetailsStep = ({ processData, onNext, onBack }) => {
  // Initialize form data, handling both old and new property names
  const existingGroup = processData?.group;
  const [formData, setFormData] = useState({
    groupName: existingGroup?.groupName || existingGroup?.name || '',
    nationality: existingGroup?.nationality || '',
    visaType: existingGroup?.visaType || 'Umrah',
    statusLabel: existingGroup?.statusLabel || existingGroup?.status || 'Normal',
    costPerPerson: existingGroup?.costPerPerson || existingGroup?.cost || '',
    sellingPrice: existingGroup?.sellingPrice || ''
  });

  const [errors, setErrors] = useState({});

  const nationalities = [
    'Saudi Arabia', 'Egypt', 'Jordan', 'Lebanon', 'Syria', 'Iraq', 
    'Palestine', 'Morocco', 'Tunisia', 'Algeria', 'Libya', 'Sudan',
    'Yemen', 'Bahrain', 'Kuwait', 'Oman', 'Qatar', 'UAE',
    'Pakistan', 'India', 'Bangladesh', 'Indonesia', 'Malaysia',
    'Turkey', 'Other'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.groupName.trim()) newErrors.groupName = 'Group name is required';
    if (!formData.nationality) newErrors.nationality = 'Nationality is required';
    if (!formData.costPerPerson) newErrors.costPerPerson = 'Cost per person is required';
    if (!formData.sellingPrice) newErrors.sellingPrice = 'Selling price is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      // Create group data with unified property names
      const groupData = {
        id: Date.now(),
        name: formData.groupName, // Use 'name' for consistency
        groupName: formData.groupName, // Keep for backward compatibility
        nationality: formData.nationality,
        visaType: formData.visaType,
        status: formData.statusLabel, // Use 'status' for consistency
        statusLabel: formData.statusLabel, // Keep for backward compatibility
        cost: parseFloat(formData.costPerPerson) || 0,
        costPerPerson: parseFloat(formData.costPerPerson) || 0,
        sellingPrice: parseFloat(formData.sellingPrice) || 0,
        profit: profit,
        createdAt: new Date().toISOString()
      };
      
      // Pass data to next step (don't save to localStorage yet)
      onNext({ group: groupData });
    }
  };

  const calculateProfit = () => {
    const cost = parseFloat(formData.costPerPerson) || 0;
    const selling = parseFloat(formData.sellingPrice) || 0;
    const profit = selling - cost;
    const margin = cost > 0 ? ((profit / cost) * 100).toFixed(2) : 0;
    return { profit, margin };
  };

  const { profit, margin } = calculateProfit();

  return (
    <div className="step-container">
      <div className="step-header">
        <h2>Group Details</h2>
        <p>Enter basic group information and financial details</p>
      </div>

      <form onSubmit={handleSubmit} className="step-form">
        <div className="form-section">
          <div className="form-group">
            <label>Group Name <span className="required">*</span></label>
            <input
              type="text"
              name="groupName"
              value={formData.groupName}
              onChange={handleChange}
              placeholder="e.g., Al-Falah Umrah Group 2024"
              className={errors.groupName ? 'error' : ''}
            />
            {errors.groupName && <span className="error-message">{errors.groupName}</span>}
          </div>

          <div className="form-group">
            <label>Country <span className="required">*</span></label>
            <select
              name="nationality"
              value={formData.nationality}
              onChange={handleChange}
              className={errors.nationality ? 'error' : ''}
            >
              <option value="">Select Nationality</option>
              {nationalities.map((country) => (
                <option key={country} value={country}>{country}</option>
              ))}
            </select>
            {errors.nationality && <span className="error-message">{errors.nationality}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Visa Type</label>
              <select name="visaType" value={formData.visaType} onChange={handleChange}>
                <option value="Umrah">Umrah Visa</option>
                <option value="Tourist">Tourist Visa</option>
                <option value="No Visa">No Visa</option>
              </select>
            </div>

            <div className="form-group">
              <label>Status Label</label>
              <select name="statusLabel" value={formData.statusLabel} onChange={handleChange}>
                <option value="Normal">Normal</option>
                <option value="VIP">VIP</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-section financial-section">
          <h3>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23"></line>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
            </svg>
            Financial Details
          </h3>

          <div className="form-row">
            <div className="form-group">
              <label>Cost Per Person (Buy) <span className="required">*</span></label>
              <div className="currency-input">
                <span className="currency-symbol">SAR</span>
                <input
                  type="number"
                  name="costPerPerson"
                  value={formData.costPerPerson}
                  onChange={handleChange}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  className={errors.costPerPerson ? 'error' : ''}
                />
              </div>
              {errors.costPerPerson && <span className="error-message">{errors.costPerPerson}</span>}
            </div>

            <div className="form-group">
              <label>Selling Price Per Person <span className="required">*</span></label>
              <div className="currency-input">
                <span className="currency-symbol">SAR</span>
                <input
                  type="number"
                  name="sellingPrice"
                  value={formData.sellingPrice}
                  onChange={handleChange}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  className={errors.sellingPrice ? 'error' : ''}
                />
              </div>
              {errors.sellingPrice && <span className="error-message">{errors.sellingPrice}</span>}
            </div>
          </div>

          {formData.costPerPerson && formData.sellingPrice && (
            <div className="profit-display">
              <div className="profit-card">
                <div className="profit-label">Profit Per Person</div>
                <div className="profit-value" style={{ color: profit >= 0 ? '#10B981' : '#DC2626' }}>
                  {profit >= 0 ? '+' : ''}{profit.toFixed(2)} SAR
                </div>
              </div>
              <div className="profit-card">
                <div className="profit-label">Profit Margin</div>
                <div className="profit-value" style={{ color: margin >= 0 ? '#AD8C52' : '#DC2626' }}>
                  {margin}%
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="step-actions">
          <button type="button" onClick={onBack} className="btn-secondary">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
            Cancel
          </button>
          <button type="submit" className="btn-primary">
            Continue
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
};

export default GroupDetailsStep;
