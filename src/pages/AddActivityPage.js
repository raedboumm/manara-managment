import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './AddActivityPage.css';

function AddActivityPage() {
  const navigate = useNavigate();
  const { groupName } = useParams();
  const [groups, setGroups] = useState([]);
  const [formData, setFormData] = useState({
    groupName: '',
    from: '',
    to: '',
    date: '',
    time: '',
    remark: '',
    madinahAirport: '',
    makkahAirport: '',
    madinahRepresentative: '',
    makkahRepresentative: '',
    operationHead: ''
  });

  useEffect(() => {
    loadGroups();
    // Pre-select group from URL parameter
    if (groupName) {
      setFormData(prev => ({
        ...prev,
        groupName: decodeURIComponent(groupName)
      }));
    }
  }, [groupName]);

  const loadGroups = () => {
    const loadedGroups = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('group_')) {
        try {
          const group = JSON.parse(localStorage.getItem(key));
          loadedGroups.push(group);
        } catch (e) {
          console.error('Error loading group:', e);
        }
      }
    }
    setGroups(loadedGroups);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.groupName || !formData.from || !formData.to || !formData.date || !formData.time) {
      alert('Please fill in all required fields');
      return;
    }

    // Get existing activities
    const existing = JSON.parse(localStorage.getItem('activities') || '[]');

    // Create new activity
    const newActivity = {
      id: Date.now().toString(),
      ...formData,
      createdAt: new Date().toISOString()
    };

    // Add to array
    existing.push(newActivity);

    // Save
    localStorage.setItem('activities', JSON.stringify(existing));

    // Navigate back to activities with group
    navigate(`/activities/${encodeURIComponent(formData.groupName)}`);
  };

  return (
    <div className="add-activity-page">
      <div className="page-header">
        <div className="header-content">
          <div className="breadcrumb">
            <a onClick={() => navigate('/')}>Home</a>
            <span className="separator">›</span>
            <a onClick={() => navigate('/activities')}>Activities</a>
            {formData.groupName && (
              <>
                <span className="separator">›</span>
                <a onClick={() => navigate(`/activities/${encodeURIComponent(formData.groupName)}`)}>{formData.groupName}</a>
              </>
            )}
            <span className="separator">›</span>
            <span className="current">Add Activity</span>
          </div>
          <h1>Create New Activity</h1>
          <p className="page-description">Add a new activity to the umrah schedule</p>
        </div>
      </div>

      <div className="form-container">
        <form onSubmit={handleSubmit} className="activity-form">
          {/* Group Selection */}
          <div className="form-section">
            <h3>Group Information</h3>
            <div className="form-group">
              <label>
                Group <span className="required">*</span>
              </label>
              <select
                name="groupName"
                value={formData.groupName}
                onChange={handleChange}
                required
              >
                <option value="">Select a group</option>
                {groups.map(group => (
                  <option key={group.id} value={group.groupName}>
                    {group.groupName}
                  </option>
                ))}
              </select>
              {groups.length === 0 && (
                <p className="form-hint info">
                  <i className="bi bi-info-circle"></i>
                  No groups available. Please create a group first.
                </p>
              )}
            </div>
          </div>

          {/* Route Information */}
          <div className="form-section">
            <h3>Route Details</h3>
            <div className="form-row">
              <div className="form-group">
                <label>
                  <i className="bi bi-circle-fill from-icon"></i>
                  From <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="from"
                  value={formData.from}
                  onChange={handleChange}
                  placeholder="Starting location"
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  <i className="bi bi-geo-alt-fill to-icon"></i>
                  To <span className="required">*</span>
                </label>
                <input
                  type="text"
                  name="to"
                  value={formData.to}
                  onChange={handleChange}
                  placeholder="Destination location"
                  required
                />
              </div>
            </div>
          </div>

          {/* Schedule Information */}
          <div className="form-section">
            <h3>Schedule</h3>
            <div className="form-row">
              <div className="form-group">
                <label>
                  <i className="bi bi-calendar3"></i>
                  Date <span className="required">*</span>
                </label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  <i className="bi bi-clock"></i>
                  Time <span className="required">*</span>
                </label>
                <input
                  type="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          {/* Remarks */}
          <div className="form-section">
            <h3>Additional Information</h3>
            <div className="form-group">
              <label>
                <i className="bi bi-chat-left-text"></i>
                Remarks
              </label>
              <textarea
                name="remark"
                value={formData.remark}
                onChange={handleChange}
                placeholder="Add any special notes or instructions..."
                rows="4"
              />
              <p className="form-hint">Optional notes about this activity</p>
            </div>
          </div>

          {/* Actions */}
          <div className="form-actions">
            <button 
              type="button" 
              className="btn-secondary"
              onClick={() => navigate(formData.groupName ? `/activities/${encodeURIComponent(formData.groupName)}` : '/activities')}
            >
              <i className="bi bi-x-lg"></i>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              <i className="bi bi-check-lg"></i>
              Create Activity
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddActivityPage;
