// Groups Page - Main groups listing and management
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './GroupsPage.css';

const GroupsPage = () => {
  const [groups, setGroups] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = () => {
    // Load groups from localStorage - check both formats with deduplication
    const loadedGroups = [];
    const groupIds = new Set();
    
    // Load old format (group_* keys)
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
    
    // Load new format (groups array)
    const groupsArray = JSON.parse(localStorage.getItem('groups') || '[]');
    groupsArray.forEach(group => {
      if (!groupIds.has(group.id)) {
        loadedGroups.push(group);
        groupIds.add(group.id);
      }
    });
    
    setGroups(loadedGroups);
  };

  const handleEditGroup = (groupId) => {
    navigate(`/groups/edit/${groupId}`);
  };

  const handleDeleteGroup = (groupId, groupName) => {
    // Check if group has linked passengers
    const allPassengers = JSON.parse(localStorage.getItem('passengers') || '[]');
    const linkedPassengers = allPassengers.filter(p => String(p.groupId) === String(groupId));
    
    if (linkedPassengers.length > 0) {
      setDeleteError(`Cannot delete this group. There are ${linkedPassengers.length} passenger(s) linked to this group. Please reassign or remove these passengers first.`);
      setGroupToDelete({ id: groupId, name: groupName });
      setShowDeleteModal(true);
    } else {
      setDeleteError('');
      setGroupToDelete({ id: groupId, name: groupName });
      setShowDeleteModal(true);
    }
  };

  const confirmDelete = () => {
    if (groupToDelete && !deleteError) {
      // Remove group from localStorage
      localStorage.removeItem(`group_${groupToDelete.id}`);
      
      // Reload groups
      loadGroups();
      
      // Close modal
      setShowDeleteModal(false);
      setGroupToDelete(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setGroupToDelete(null);
    setDeleteError('');
  };

  const filteredGroups = groups.filter(group =>
    group.groupName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    group.nationality?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <div className="page-content">
        <div className="page-container">
          {/* Page Header */}
          <div className="page-header">
            <div className="header-text">
              <h1 className="page-title">Groups</h1>
              <p className="page-description">Manage your Umrah groups and their details</p>
            </div>
            <button className="btn-create" onClick={() => navigate('/groups/create')}>
              <span>+</span>
              <span>Create New Group</span>
            </button>
          </div>

          {/* Search and Filter Bar */}
          <div className="search-bar">
            <div className="search-input-wrapper">
              <span className="search-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"></circle>
                  <path d="m21 21-4.35-4.35"></path>
                </svg>
              </span>
              <input
                type="text"
                className="search-input"
                placeholder="Search groups by name, nationality..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
         
          </div>

          {/* Groups Grid */}
          {filteredGroups.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                  <polyline points="14 2 14 8 20 8"></polyline>
                  <line x1="12" y1="18" x2="12" y2="12"></line>
                  <line x1="9" y1="15" x2="15" y2="15"></line>
                </svg>
              </div>
              <h3>No groups found</h3>
              <p>Create your first group to get started</p>
              <button className="btn-create" onClick={() => navigate('/groups/create')}>
                Create New Group
              </button>
            </div>
          ) : (
            <div className="groups-grid">
              {filteredGroups.map((group) => {
                // Get passengers from main passengers array filtered by groupId
                const allPassengers = JSON.parse(localStorage.getItem('passengers') || '[]');
                const groupPassengers = allPassengers.filter(p => String(p.groupId) === String(group.id));
                const passengerCount = groupPassengers.length;
                
                // Support both old (costPerPerson) and new (cost) property names
                const costPer = parseFloat(group.costPerPerson || group.cost || 0);
                const sellingPer = parseFloat(group.sellingPrice || 0);
                const totalProfit = (sellingPer - costPer) * passengerCount;
                const profitMargin = costPer > 0 
                  ? (((sellingPer - costPer) / costPer) * 100).toFixed(1)
                  : 0;

                // Format creation date
                const createdDate = group.createdAt ? new Date(group.createdAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                }) : 'N/A';

                return (
                  <div key={group.id} className="group-card">
                    {/* Card Header */}
                    <div className="group-card-header">
                      <h3 className="group-title">{group.groupName || group.name}</h3>
                      <div className="group-badges">
                        <span className={`badge badge-${(group.statusLabel || group.status)?.toLowerCase()}`}>
                          {group.statusLabel || group.status}
                        </span>
                        <span className="badge badge-visa">
                          {group.visaType}
                        </span>
                      </div>
                    </div>

                    {/* Passengers Info */}
                    <div className="info-row">
                      <span className="info-icon">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                          <circle cx="9" cy="7" r="4"></circle>
                          <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                        </svg>
                      </span>
                      <span className="info-text">
                        <strong>{passengerCount} Passengers</strong>
                        <span className="info-detail">• {group.nationality}</span>
                      </span>
                    </div>

                    {/* Creation Date */}
                    <div className="info-row">
                      <span className="info-icon">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                          <line x1="16" y1="2" x2="16" y2="6"></line>
                          <line x1="8" y1="2" x2="8" y2="6"></line>
                          <line x1="3" y1="10" x2="21" y2="10"></line>
                        </svg>
                      </span>
                      <span className="info-text">
                        Created: {createdDate}
                      </span>
                    </div>

                    {/* Financial Details */}
                    <div className="financial-section">
                      <div className="financial-row">
                        <span className="financial-label">Cost per person:</span>
                        <span className="financial-value">${costPer.toFixed(2)}</span>
                      </div>
                      <div className="financial-row">
                        <span className="financial-label">Selling price:</span>
                        <span className="financial-value">${sellingPer.toFixed(2)}</span>
                      </div>
                      <div className="financial-row total-profit">
                        <span className="financial-label">Total Profit:</span>
                        <div className="profit-info">
                          <span className="financial-value profit">${totalProfit.toFixed(0)}</span>
                          <span className="profit-margin">+{profitMargin}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="group-actions">
                      <button 
                        className="btn-edit-group" 
                        onClick={() => handleEditGroup(group.id)}
                        title="Edit Group"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                        Edit
                      </button>
                      <button 
                        className="btn-delete-group" 
                        onClick={() => handleDeleteGroup(group.id, group.groupName)}
                        title="Delete Group"
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          <line x1="10" y1="11" x2="10" y2="17"></line>
                          <line x1="14" y1="11" x2="14" y2="17"></line>
                        </svg>
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={cancelDelete}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                {deleteError ? (
                  <span className="error-icon">⚠️</span>
                ) : (
                  <span className="warning-icon">🗑️</span>
                )}
                {deleteError ? 'Cannot Delete Group' : 'Delete Group'}
              </h3>
            </div>
            <div className="modal-body">
              {deleteError ? (
                <p className="error-message">{deleteError}</p>
              ) : (
                <p className="confirmation-message">
                  Are you sure you want to delete the group <strong>"{groupToDelete?.name}"</strong>? This action cannot be undone.
                </p>
              )}
            </div>
            <div className="modal-footer">
              {deleteError ? (
                <button className="btn-modal-ok" onClick={cancelDelete}>
                  OK
                </button>
              ) : (
                <>
                  <button className="btn-modal-cancel" onClick={cancelDelete}>
                    Cancel
                  </button>
                  <button className="btn-modal-delete" onClick={confirmDelete}>
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default GroupsPage;
