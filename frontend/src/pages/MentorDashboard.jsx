import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaSearch, FaUserGraduate, FaUserCircle, FaStar, FaChartLine, FaComments, FaFilter } from 'react-icons/fa';
import { studentAPI } from '../services/api';
import useAuthStore from '../store/authStore';
import useMentorStore from '../store/mentorStore';
import './MentorDashboard.css';

const MentorDashboard = () => {
  const { user } = useAuthStore();
  const mentorStore = useMentorStore();
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [showMatched, setShowMatched] = useState(true);
  const [mentorProfile, setMentorProfile] = useState(null);

  useEffect(() => {
    fetchMentorProfile();
  }, []);

  useEffect(() => {
    if (mentorProfile) {
      if (showMatched && mentorProfile.skills && mentorProfile.skills.length > 0) {
        fetchMatchingStudents();
      } else {
        fetchAllStudents();
      }
    }
  }, [mentorProfile, showMatched]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      if (showMatched && mentorProfile?.skills && mentorProfile.skills.length > 0) {
        fetchMatchingStudents();
      } else {
        setFilteredStudents(students);
      }
    } else {
      searchStudents();
    }
  }, [searchQuery]);

  const fetchMentorProfile = async () => {
    try {
      const response = await mentorStore.getProfile();
      if (response.success) {
        setMentorProfile(response.data);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const fetchMatchingStudents = async () => {
    try {
      setLoading(true);
      const response = await studentAPI.getMatchingStudents(mentorProfile.skills);
      setStudents(response.data.data);
      setFilteredStudents(response.data.data);
    } catch (error) {
      console.error('Error fetching matching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllStudents = async () => {
    try {
      setLoading(true);
      const response = await studentAPI.searchStudents('');
      setStudents(response.data.data);
      setFilteredStudents(response.data.data);
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  };

  const searchStudents = async () => {
    try {
      const response = await studentAPI.searchStudents(searchQuery);
      setFilteredStudents(response.data.data);
    } catch (error) {
      console.error('Error searching students:', error);
    }
  };

  const handleChat = (studentId) => {
    navigate(`/chat/${studentId}`);
  };

  const toggleFilter = () => {
    setShowMatched(!showMatched);
    setSearchQuery('');
  };

  return (
    <div className="dashboard-page">
      <div className="dashboard-container">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <h1>Welcome, {user?.name}! 👨‍🏫</h1>
            <p>Connect with students and share your expertise</p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              className={`btn ${showMatched ? 'btn-primary' : 'btn-outline'}`}
              onClick={toggleFilter}
            >
              <FaFilter /> {showMatched ? 'Matched for You' : 'Show All'}
            </button>
            <Link to="/mentor/profile" className="btn btn-outline">
              <FaUserCircle /> My Profile
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon-wrapper purple">
              <FaUserGraduate />
            </div>
            <div className="stat-content">
              <h3>{students.length}</h3>
              <p>Total Students</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon-wrapper orange">
              <FaStar />
            </div>
            <div className="stat-content">
              <h3>0</h3>
              <p>Rating</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon-wrapper blue">
              <FaChartLine />
            </div>
            <div className="stat-content">
              <h3>0</h3>
              <p>Total Sessions</p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="search-section">
          <div className="search-bar-large">
            <FaSearch className="search-icon-large" />
            <input
              type="text"
              placeholder="Search students by name or interests..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input-large"
            />
          </div>
        </div>

        {/* Students Grid */}
        <div className="content-section">
          <h2 className="section-title">
            <FaUserGraduate /> {showMatched && mentorProfile?.skills?.length > 0 ? 'Students Matched to Your Skills' : 'Students Looking for Guidance'}
          </h2>

          {showMatched && mentorProfile?.skills?.length === 0 && (
            <div className="info-message">
              <p>💡 Add skills to your profile to see personalized student recommendations!</p>
              <Link to="/mentor/profile" className="btn btn-primary">
                Update Profile
              </Link>
            </div>
          )}

          {loading ? (
            <div className="loading">Loading students...</div>
          ) : filteredStudents.length === 0 ? (
            <div className="no-results">
              <p>No students found. Try adjusting your search or filter.</p>
            </div>
          ) : (
            <div className="students-grid">
              {filteredStudents.map((student) => (
                <div key={student._id} className="student-card">
                  <div className="student-avatar">
                    <FaUserCircle />
                  </div>
                  <div className="student-info">
                    <h3>{student.name}</h3>
                    <p className="student-email">{student.email}</p>
                    
                    {student.bio && (
                      <p className="student-bio">{student.bio.slice(0, 100)}{student.bio.length > 100 ? '...' : ''}</p>
                    )}

                    {student.interests && student.interests.length > 0 && (
                      <div className="student-interests">
                        <strong>Interests:</strong>
                        <div className="interests-tags">
                          {student.interests.slice(0, 3).map((interest, index) => (
                            <span key={index} className="interest-tag">{interest}</span>
                          ))}
                          {student.interests.length > 3 && (
                            <span className="interest-tag">+{student.interests.length - 3} more</span>
                          )}
                        </div>
                      </div>
                    )}

                    <button className="btn btn-primary btn-full" onClick={() => handleChat(student._id)}>
                      <FaComments /> Start Chat
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MentorDashboard;
