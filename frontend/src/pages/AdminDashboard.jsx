import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  FaUserGraduate, 
  FaChalkboardTeacher, 
  FaUsers, 
  FaTrash,
  FaEdit,
  FaSearch,
  FaChevronLeft,
  FaChevronRight
} from 'react-icons/fa';
import useAuthStore from '../store/authStore';
import useAdminStore from '../store/adminStore';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const { user } = useAuthStore();
  const adminStore = useAdminStore();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  useEffect(() => {
    if (activeTab === 'students') {
      fetchStudents();
    } else if (activeTab === 'mentors') {
      fetchMentors();
    }
  }, [activeTab, currentPage, searchQuery]);

  const fetchDashboardStats = async () => {
    try {
      const response = await adminStore.getDashboardStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await adminStore.getAllStudents(currentPage, 10, searchQuery);
      if (response.success) {
        setStudents(response.data.students);
        setTotalPages(response.data.totalPages);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMentors = async () => {
    try {
      setLoading(true);
      const response = await adminStore.getAllMentors(currentPage, 10, searchQuery);
      if (response.success) {
        setMentors(response.data.mentors);
        setTotalPages(response.data.totalPages);
      }
    } catch (error) {
      console.error('Error fetching mentors:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectItem = (id) => {
    setSelectedItems(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (activeTab === 'students') {
      if (selectedItems.length === students.length) {
        setSelectedItems([]);
      } else {
        setSelectedItems(students.map(s => s._id));
      }
    } else {
      if (selectedItems.length === mentors.length) {
        setSelectedItems([]);
      } else {
        setSelectedItems(mentors.map(m => m._id));
      }
    }
  };

  const handleDelete = async (id, type) => {
    setDeleteTarget({ id, type, bulk: false });
    setShowDeleteConfirm(true);
  };

  const handleBulkDelete = () => {
    if (selectedItems.length === 0) return;
    setDeleteTarget({ ids: selectedItems, type: activeTab, bulk: true });
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      if (deleteTarget.bulk) {
        if (deleteTarget.type === 'students') {
          await adminStore.bulkDeleteStudents(deleteTarget.ids);
          fetchStudents();
        } else {
          await adminStore.bulkDeleteMentors(deleteTarget.ids);
          fetchMentors();
        }
        setSelectedItems([]);
      } else {
        if (deleteTarget.type === 'student') {
          await adminStore.deleteStudent(deleteTarget.id);
          fetchStudents();
        } else {
          await adminStore.deleteMentor(deleteTarget.id);
          fetchMentors();
        }
      }
      fetchDashboardStats();
      setShowDeleteConfirm(false);
      setDeleteTarget(null);
    } catch (error) {
      console.error('Error deleting:', error);
      alert('Failed to delete. Please try again.');
    }
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-container">
        {/* Header */}
        <div className="admin-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Welcome back, {user?.name}!</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="admin-tabs">
          <button 
            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <FaUsers /> Overview
          </button>
          <button 
            className={`tab-btn ${activeTab === 'students' ? 'active' : ''}`}
            onClick={() => { setActiveTab('students'); setCurrentPage(1); setSelectedItems([]); }}
          >
            <FaUserGraduate /> Students
          </button>
          <button 
            className={`tab-btn ${activeTab === 'mentors' ? 'active' : ''}`}
            onClick={() => { setActiveTab('mentors'); setCurrentPage(1); setSelectedItems([]); }}
          >
            <FaChalkboardTeacher /> Mentors
          </button>
        </div>

        {/* Content */}
        <div className="admin-content">
          {activeTab === 'overview' && stats && (
            <div className="overview-section">
              <div className="stats-grid">
                <div className="stat-card purple">
                  <FaUsers className="stat-icon" />
                  <div className="stat-info">
                    <h3>{stats.totalUsers}</h3>
                    <p>Total Users</p>
                  </div>
                </div>
                <div className="stat-card blue">
                  <FaUserGraduate className="stat-icon" />
                  <div className="stat-info">
                    <h3>{stats.totalStudents}</h3>
                    <p>Students</p>
                  </div>
                </div>
                <div className="stat-card orange">
                  <FaChalkboardTeacher className="stat-icon" />
                  <div className="stat-info">
                    <h3>{stats.totalMentors}</h3>
                    <p>Mentors</p>
                  </div>
                </div>
              </div>

              <div className="recent-users">
                <div className="recent-section">
                  <h2>Recent Students</h2>
                  <div className="user-list">
                    {stats.recentStudents.map(student => (
                      <div key={student._id} className="user-item">
                        <div>
                          <p className="user-name">{student.name}</p>
                          <p className="user-email">{student.email}</p>
                        </div>
                        <span className="user-date">
                          {new Date(student.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="recent-section">
                  <h2>Recent Mentors</h2>
                  <div className="user-list">
                    {stats.recentMentors.map(mentor => (
                      <div key={mentor._id} className="user-item">
                        <div>
                          <p className="user-name">{mentor.name}</p>
                          <p className="user-email">{mentor.email}</p>
                        </div>
                        <span className="user-date">
                          {new Date(mentor.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {(activeTab === 'students' || activeTab === 'mentors') && (
            <div className="management-section">
              {/* Search and Bulk Actions */}
              <div className="management-header">
                <div className="search-bar">
                  <FaSearch className="search-icon" />
                  <input
                    type="text"
                    placeholder={`Search ${activeTab}...`}
                    value={searchQuery}
                    onChange={handleSearch}
                  />
                </div>
                {selectedItems.length > 0 && (
                  <button className="btn btn-danger" onClick={handleBulkDelete}>
                    <FaTrash /> Delete Selected ({selectedItems.length})
                  </button>
                )}
              </div>

              {/* Table */}
              {loading ? (
                <div className="loading">Loading...</div>
              ) : (
                <>
                  <div className="table-container">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>
                            <input
                              type="checkbox"
                              checked={
                                activeTab === 'students' 
                                  ? selectedItems.length === students.length && students.length > 0
                                  : selectedItems.length === mentors.length && mentors.length > 0
                              }
                              onChange={handleSelectAll}
                            />
                          </th>
                          <th>Name</th>
                          <th>Email</th>
                          <th>{activeTab === 'students' ? 'Interests' : 'Skills'}</th>
                          <th>Joined</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {(activeTab === 'students' ? students : mentors).map(item => (
                          <tr key={item._id}>
                            <td>
                              <input
                                type="checkbox"
                                checked={selectedItems.includes(item._id)}
                                onChange={() => handleSelectItem(item._id)}
                              />
                            </td>
                            <td>{item.name}</td>
                            <td>{item.email}</td>
                            <td>
                              <div className="tags-cell">
                                {(activeTab === 'students' ? item.interests : item.skills)?.slice(0, 3).map((tag, idx) => (
                                  <span key={idx} className="tag">{tag}</span>
                                ))}
                                {(activeTab === 'students' ? item.interests?.length : item.skills?.length) > 3 && (
                                  <span className="tag">+{(activeTab === 'students' ? item.interests.length : item.skills.length) - 3}</span>
                                )}
                              </div>
                            </td>
                            <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                            <td>
                              <div className="action-buttons">
                                <button 
                                  className="btn-icon btn-danger"
                                  onClick={() => handleDelete(item._id, activeTab === 'students' ? 'student' : 'mentor')}
                                  title="Delete"
                                >
                                  <FaTrash />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="pagination">
                      <button
                        className="btn btn-outline"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(prev => prev - 1)}
                      >
                        <FaChevronLeft /> Previous
                      </button>
                      <span className="page-info">
                        Page {currentPage} of {totalPages}
                      </span>
                      <button
                        className="btn btn-outline"
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(prev => prev + 1)}
                      >
                        Next <FaChevronRight />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Confirm Delete</h3>
            <p>
              {deleteTarget?.bulk 
                ? `Are you sure you want to delete ${deleteTarget.ids.length} ${deleteTarget.type}?`
                : `Are you sure you want to delete this ${deleteTarget?.type}?`
              }
            </p>
            <p className="warning-text">This action cannot be undone.</p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowDeleteConfirm(false)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={confirmDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
