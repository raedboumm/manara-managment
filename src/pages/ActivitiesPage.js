import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import './ActivitiesPage.css';

function ActivitiesPage() {
  const navigate = useNavigate();
  const { groupName } = useParams();
  const [groups, setGroups] = useState([]);
  const [activities, setActivities] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadGroups();
    loadActivities();
  }, []);

  useEffect(() => {
    if (groupName && groups.length > 0) {
      const group = groups.find(g => g.groupName === decodeURIComponent(groupName));
      if (group) {
        setSelectedGroup(group);
      }
    } else {
      setSelectedGroup(null);
    }
  }, [groupName, groups]);



  const loadGroups = () => {
    const loadedGroups = [];
    const groupIds = new Set();
    
    // Load from old format (group_* keys)
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('group_')) {
        try {
          const group = JSON.parse(localStorage.getItem(key));
          if (!groupIds.has(group.id)) {
            loadedGroups.push(group);
            groupIds.add(group.id);
          }
        } catch (e) {
          console.error('Error loading group:', e);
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
  };

  const loadActivities = () => {
    const stored = localStorage.getItem('activities');
    if (stored) {
      setActivities(JSON.parse(stored));
    }
  };

  const getGroupActivities = (groupName) => {
    return activities.filter(a => a.groupName === groupName).sort((a, b) => {
      const dateA = new Date(`${a.date} ${a.time}`);
      const dateB = new Date(`${b.date} ${b.time}`);
      return dateA - dateB;
    });
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this activity?')) {
      const updated = activities.filter(a => a.id !== id);
      setActivities(updated);
      localStorage.setItem('activities', JSON.stringify(updated));
      loadActivities();
    }
  };

  const handleDragStart = (e, activity) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.currentTarget);
    e.currentTarget.style.opacity = '0.4';
    // Store the dragged activity
    e.dataTransfer.setData('activityId', activity.id);
  };

  const handleDragEnd = (e) => {
    e.currentTarget.style.opacity = '1';
    // Remove all drop indicators
    document.querySelectorAll('.drop-indicator').forEach(el => el.remove());
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    const midpoint = rect.top + rect.height / 2;
    const showAbove = e.clientY < midpoint;
    
    // Check if indicator already exists in the correct position
    const existingIndicator = document.querySelector('.drop-indicator');
    const targetSibling = showAbove ? card : card.nextSibling;
    
    if (existingIndicator) {
      // Only move if it's not already in the correct position
      if (existingIndicator.nextSibling !== targetSibling && existingIndicator !== targetSibling) {
        if (showAbove) {
          card.parentNode.insertBefore(existingIndicator, card);
        } else {
          if (card.nextSibling) {
            card.parentNode.insertBefore(existingIndicator, card.nextSibling);
          } else {
            card.parentNode.appendChild(existingIndicator);
          }
        }
      }
    } else {
      // Create new indicator
      const indicator = document.createElement('div');
      indicator.className = 'drop-indicator';
      
      if (showAbove) {
        card.parentNode.insertBefore(indicator, card);
      } else {
        if (card.nextSibling) {
          card.parentNode.insertBefore(indicator, card.nextSibling);
        } else {
          card.parentNode.appendChild(indicator);
        }
      }
    }
    
    return false;
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
  };



  const showNotification = (message) => {
    // Remove any existing notification
    const existing = document.querySelector('.swap-notification');
    if (existing) {
      existing.remove();
    }

    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'swap-notification';
    notification.innerHTML = `
      <i class="bi bi-check-circle-fill"></i>
      <span>${message}</span>
    `;
    
    document.body.appendChild(notification);
    
    // Trigger animation
    setTimeout(() => notification.classList.add('show'), 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
      notification.classList.remove('show');
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  };

  const handleDrop = (e, targetActivity) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Remove all drop indicators
    document.querySelectorAll('.drop-indicator').forEach(el => el.remove());

    const draggedActivityId = e.dataTransfer.getData('activityId');
    
    if (draggedActivityId === targetActivity.id) {
      return;
    }

    // Get all activities
    const allActivities = JSON.parse(localStorage.getItem('activities') || '[]');
    
    // Find both activities
    const draggedActivity = allActivities.find(a => a.id === draggedActivityId);
    const targetActivityData = allActivities.find(a => a.id === targetActivity.id);

    if (!draggedActivity || !targetActivityData) {
      return;
    }

    // Check if they're in the same group
    if (draggedActivity.groupName !== targetActivityData.groupName) {
      alert('Cannot swap activities from different groups');
      return;
    }

    // Store original times for notification
    const draggedOriginalTime = formatTime(draggedActivity.time);
    const targetOriginalTime = formatTime(targetActivityData.time);

    // Swap times and dates
    const tempTime = draggedActivity.time;
    const tempDate = draggedActivity.date;
    
    draggedActivity.time = targetActivityData.time;
    draggedActivity.date = targetActivityData.date;
    
    targetActivityData.time = tempTime;
    targetActivityData.date = tempDate;

    // Save updated activities
    localStorage.setItem('activities', JSON.stringify(allActivities));
    
    // Show notification
    showNotification(`Times swapped! ${draggedActivity.from} (${draggedOriginalTime} → ${formatTime(draggedActivity.time)}) ↔ ${targetActivityData.from} (${targetOriginalTime} → ${formatTime(targetActivityData.time)})`);
    
    // Reload activities to refresh the view
    loadActivities();
  };

  const formatTime = (time) => {
    if (!time) return '';
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getFilteredGroups = () => {
    if (!searchTerm) return groups;
    return groups.filter(g =>
      g.groupName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const filteredGroups = getFilteredGroups();

  // If a group is selected, show its activities
  if (selectedGroup) {
    const groupActivities = getGroupActivities(selectedGroup.groupName);

    return (
      <div className="activities-page">
        {/* Header */}
        <div className="page-header">
          <div className="header-content">
            <div className="breadcrumb">
              <a onClick={() => navigate('/')}>Home</a>
              <span className="separator">›</span>
              <a onClick={() => navigate('/activities')}>Activities</a>
              <span className="separator">›</span>
              <span className="current">{selectedGroup.groupName}</span>
            </div>
            <h1>{selectedGroup.groupName} - Activities</h1>
            <p className="page-description">Manage activities for this group</p>
          </div>
          <button className="btn-primary" onClick={() => navigate(`/activities/${encodeURIComponent(selectedGroup.groupName)}/add`)}>
            <i className="bi bi-plus-lg"></i>
            Add Activity
          </button>
        </div>

        {/* Activities Timeline */}
        <div className="activities-container">
          {groupActivities.length === 0 ? (
            <div className="empty-state">
              <i className="bi bi-calendar-event"></i>
              <h3>No Activities Yet</h3>
              <p>Create the first activity for {selectedGroup.groupName}</p>
            </div>
          ) : (
            <div className="activities-timeline">
              {groupActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="activity-card"
                  draggable="true"
                  onDragStart={(e) => handleDragStart(e, activity)}
                  onDragEnd={handleDragEnd}
                  onDragOver={handleDragOver}
                  onDragEnter={handleDragEnter}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, activity)}
                >
                  <div className="drag-handle">
                    <i className="bi bi-grip-vertical"></i>
                  </div>
                  
                  <div className="activity-time">
                    <div className="time-badge">
                      <i className="bi bi-clock"></i>
                      {formatTime(activity.time)}
                    </div>
                    <div className="date-badge">
                      {new Date(activity.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </div>
                  </div>

                  <div className="activity-content">
                    <div className="activity-route">
                      <div className="route-point from">
                        <i className="bi bi-circle-fill"></i>
                        <span>{activity.from}</span>
                      </div>
                      <div className="route-arrow">
                        <i className="bi bi-arrow-right"></i>
                      </div>
                      <div className="route-point to">
                        <i className="bi bi-geo-alt-fill"></i>
                        <span>{activity.to}</span>
                      </div>
                    </div>

                    {activity.remark && (
                      <div className="activity-remark">
                        <i className="bi bi-chat-left-text"></i>
                        {activity.remark}
                      </div>
                    )}
                  </div>

                  <div className="activity-actions">
                    <button
                      className="btn-edit"
                      onClick={() => navigate(`/activities/${encodeURIComponent(selectedGroup.groupName)}/edit/${activity.id}`)}
                    >
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button
                      className="btn-delete"
                      onClick={() => handleDelete(activity.id)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}


        </div>
      </div>
    );
  }

  // Show groups list
  return (
    <div className="activities-page">
      {/* Header */}
      <div className="page-header">
        <div className="header-content">
          <div className="breadcrumb">
            <a onClick={() => navigate('/')}>Home</a>
            <span className="separator">›</span>
            <span className="current">Umrah Activities</span>
          </div>
          <h1>Umrah Activities</h1>
          <p className="page-description">Select a group to manage activities</p>
        </div>
      </div>

      {/* Search */}
      <div className="filters-section">
        <div className="filter-group">
          <label>Search Groups</label>
          <div className="search-input-wrapper">
            <i className="bi bi-search"></i>
            <input
              type="text"
              placeholder="Search groups..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
        <div className="activities-count">
          {filteredGroups.length} {filteredGroups.length === 1 ? 'Group' : 'Groups'}
        </div>
      </div>

      {/* Groups Grid */}
      <div className="groups-grid">
        {filteredGroups.length === 0 ? (
          <div className="empty-state">
            <i className="bi bi-people"></i>
            <h3>No Groups Found</h3>
            <p>Please create a group first to start adding activities</p>
            <button className="btn-primary" onClick={() => navigate('/groups')}>
              <i className="bi bi-plus-lg"></i>
              Go to Groups
            </button>
          </div>
        ) : (
          filteredGroups.map((group) => {
            const groupActivitiesCount = getGroupActivities(group.groupName).length;
            return (
              <div
                key={group.id}
                className="group-card"
                onClick={() => navigate(`/activities/${encodeURIComponent(group.groupName)}`)}
              >
                <div className="group-card-header">
                  <div className="group-icon">
                    <i className="bi bi-people-fill"></i>
                  </div>
                  <h3>{group.groupName}</h3>
                </div>

                <div className="group-card-stats">
                  <div className="stat">
                    <i className="bi bi-calendar-event"></i>
                    <span>{groupActivitiesCount} Activities</span>
                  </div>
                  {group.numberOfPersons && (
                    <div className="stat">
                      <i className="bi bi-person"></i>
                      <span>{group.numberOfPersons} Persons</span>
                    </div>
                  )}
                </div>

                {groupActivitiesCount > 0 && (
                  <div className="group-card-preview">
                    <div className="preview-label">Latest Activity:</div>
                    {(() => {
                      const latest = getGroupActivities(group.groupName)[0];
                      return (
                        <div className="preview-activity">
                          <i className="bi bi-arrow-right-circle"></i>
                          <span>{latest.from} → {latest.to}</span>
                        </div>
                      );
                    })()}
                  </div>
                )}

                <div className="group-card-footer">
                  <button className="btn-view">
                    View Activities
                    <i className="bi bi-arrow-right"></i>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default ActivitiesPage;
