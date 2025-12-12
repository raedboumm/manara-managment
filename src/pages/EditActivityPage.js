import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './AddActivityPage.css';

function EditActivityPage() {
  const navigate = useNavigate();
  const { id } = useParams();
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadGroups();
    loadActivity();
  }, [id]);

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

  const loadActivity = () => {
    try {
      const activities = JSON.parse(localStorage.getItem('activities') || '[]');
      const activity = activities.find(a => a.id === id);
      
      if (activity) {
        setFormData({
          groupName: activity.groupName || '',
          from: activity.from || '',
          to: activity.to || '',
          date: activity.date || '',
          time: activity.time || '',
          remark: activity.remark || '',
          madinahAirport: activity.madinahAirport || '',
          makkahAirport: activity.makkahAirport || '',
          madinahRepresentative: activity.madinahRepresentative || '',
          makkahRepresentative: activity.makkahRepresentative || '',
          operationHead: activity.operationHead || ''
        });
      } else {
        alert('Activity not found');
        navigate('/activities');
      }
    } catch (e) {
      console.error('Error loading activity:', e);
      alert('Error loading activity');
      navigate('/activities');
    } finally {
      setLoading(false);
    }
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

    try {
      // Get existing activities
      const activities = JSON.parse(localStorage.getItem('activities') || '[]');
      
      // Find and update the activity
      const index = activities.findIndex(a => a.id === id);
      if (index !== -1) {
        activities[index] = {
          ...activities[index],
          ...formData,
          updatedAt: new Date().toISOString()
        };
        
        // Save
        localStorage.setItem('activities', JSON.stringify(activities));
        
        // Navigate back to activities with group
        navigate(`/activities/${encodeURIComponent(formData.groupName)}`);
      } else {
        alert('Activity not found');
      }
    } catch (e) {
      console.error('Error updating activity:', e);
      alert('Error updating activity');
    }
  };

  if (loading) {
    return (
      <div className="add-activity-page">
        <div className="loading-state">
          <i className="bi bi-hourglass-split"></i>
          <p>Loading activity...</p>
        </div>
      </div>
    );
  }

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
              <span className="current">Edit Activity</span>
            </div>
          <h1>Edit Activity</h1>
          <p className="page-description">Update the activity details</p>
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

          {/* Contact Information */}
          <div className="form-section">
            <h3>Contact Information</h3>
            <div className="form-row">
              <div className="form-group">
                <label>
                  <span className="contact-number">1</span>
                  <i className="bi bi-airplane"></i>
                  Madinah Airport
                </label>
                <input
                  type="text"
                  name="madinahAirport"
                  value={formData.madinahAirport}
                  onChange={handleChange}
                  placeholder="Madinah airport contact"
                />
              </div>

              <div className="form-group">
                <label>
                  <span className="contact-number">2</span>
                  <i className="bi bi-airplane"></i>
                  Makkah Airport
                </label>
                <input
                  type="text"
                  name="makkahAirport"
                  value={formData.makkahAirport}
                  onChange={handleChange}
                  placeholder="Makkah airport contact"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>
                  <span className="contact-number">3</span>
                  <i className="bi bi-person-badge"></i>
                  Madinah Representative
                </label>
                <input
                  type="text"
                  name="madinahRepresentative"
                  value={formData.madinahRepresentative}
                  onChange={handleChange}
                  placeholder="Madinah representative"
                />
              </div>

              <div className="form-group">
                <label>
                  <span className="contact-number">4</span>
                  <i className="bi bi-person-badge"></i>
                  Makkah Representative
                </label>
                <input
                  type="text"
                  name="makkahRepresentative"
                  value={formData.makkahRepresentative}
                  onChange={handleChange}
                  placeholder="Makkah representative"
                />
              </div>
            </div>

            <div className="form-group">
              <label>
                <span className="contact-number">5</span>
                <i className="bi bi-person-gear"></i>
                Operation Head
              </label>
              <input
                type="text"
                name="operationHead"
                value={formData.operationHead}
                onChange={handleChange}
                placeholder="Operation head contact"
              />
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
              Update Activity
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditActivityPage;
