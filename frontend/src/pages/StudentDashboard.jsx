import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaSearch, FaStar, FaUserCircle, FaBook, FaFilter } from 'react-icons/fa';
import { mentorAPI } from '../services/api';
import useAuthStore from '../store/authStore';
import useStudentStore from '../store/studentStore';
import useMentorStore from '../store/mentorStore';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const { user } = useAuthStore();
  const studentStore = useStudentStore();
  const mentorStore = useMentorStore();
  const [mentors, setMentors] = useState([]);
  const [filteredMentors, setFilteredMentors] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [showMatched, setShowMatched] = useState(true);
  const [studentProfile, setStudentProfile] = useState(null);

  useEffect(() => {
    fetchStudentProfile();
  }, []);

  useEffect(() => {
    if (studentProfile) {
      if (showMatched && studentProfile.interests && studentProfile.interests.length > 0) {
        fetchMatchingMentors();
      } else {
        fetchAllMentors();
      }
    }
  }, [studentProfile, showMatched]);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      if (showMatched && studentProfile?.interests && studentProfile.interests.length > 0) {
        fetchMatchingMentors();
      } else {
        setFilteredMentors(mentors);
      }
    } else {
      searchMentors();
    }
  }, [searchQuery]);

  const fetchStudentProfile = async () => {
    try {
      const response = await studentStore.getProfile();
      if (response.success) {
        setStudentProfile(response.data);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const fetchMatchingMentors = async () => {
    try {
      setLoading(true);
      const response = await mentorAPI.getMatchingMentors(studentProfile.interests);
      setMentors(response.data.data);
      setFilteredMentors(response.data.data);
    } catch (error) {
      console.error('Error fetching matching mentors:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllMentors = async () => {
    try {
      setLoading(true);
      const response = await mentorStore.getAllMentors();
      if (response.success) {
        setMentors(response.data);
        setFilteredMentors(response.data);
      }
    } catch (error) {
      console.error('Error fetching mentors:', error);
    } finally {
      setLoading(false);
    }
  };

  const searchMentors = async () => {
    try {
      const response = await mentorStore.searchMentors(searchQuery);
      if (response.success) {
        setFilteredMentors(response.data);
      }
    } catch (error) {
      console.error('Error searching mentors:', error);
    }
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
            <h1>Welcome back, {user?.name}! 👋</h1>
            <p>Discover mentors who can guide you on your learning journey</p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              className={`btn ${showMatched ? 'btn-primary' : 'btn-outline'}`}
              onClick={toggleFilter}
            >
              <FaFilter /> {showMatched ? 'Matched for You' : 'Show All'}
            </button>
            <Link to="/student/profile" className="btn btn-outline">
              <FaUserCircle /> My Profile
            </Link>
          </div>
        </div>

        {/* Search Bar */}
        <div className="search-section">
          <div className="search-bar-large">
            <FaSearch className="search-icon-large" />
            <input
              type="text"
              placeholder="Search mentors by name, skills, or experience..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input-large"
            />
          </div>
        </div>

        {/* Mentors Grid */}
        <div className="content-section">
          <h2 className="section-title">
            <FaBook /> {showMatched && studentProfile?.interests?.length > 0 ? 'Mentors Matched to Your Interests' : 'Available Mentors'}
          </h2>
          
          {showMatched && studentProfile?.interests?.length === 0 && (
            <div className="info-message">
              <p>💡 Add interests to your profile to see personalized mentor recommendations!</p>
              <Link to="/student/profile" className="btn btn-primary">
                Update Profile
              </Link>
            </div>
          )}

          {loading ? (
            <div className="loading">Loading mentors...</div>
          ) : filteredMentors.length === 0 ? (
            <div className="no-results">
              <p>No mentors found. Try adjusting your search or filter.</p>
            </div>
          ) : (
            <div className="mentors-grid">
              {filteredMentors.map((mentor) => (
                <div key={mentor._id} className="mentor-card">
                  <div className="mentor-avatar">
                    <FaUserCircle />
                  </div>
                  <div className="mentor-info">
                    <h3>{mentor.name}</h3>
                    <p className="mentor-experience">{mentor.experience || 'Experienced Professional'}</p>
                    
                    {mentor.bio && (
                      <p className="mentor-bio">{mentor.bio.slice(0, 100)}{mentor.bio.length > 100 ? '...' : ''}</p>
                    )}

                    <div className="mentor-skills">
                      {mentor.skills && mentor.skills.slice(0, 3).map((skill, index) => (
                        <span key={index} className="skill-tag">{skill}</span>
                      ))}
                      {mentor.skills && mentor.skills.length > 3 && (
                        <span className="skill-tag">+{mentor.skills.length - 3} more</span>
                      )}
                    </div>

                    <div className="mentor-stats">
                      <div className="stat">
                        <FaStar className="stat-icon" />
                        <span>{mentor.rating || 0} Rating</span>
                      </div>
                      <div className="stat">
                        <span>{mentor.totalSessions || 0} Sessions</span>
                      </div>
                    </div>

                    <Link to={`/mentor/${mentor._id}`} className="btn btn-primary btn-full">
                      View Profile
                    </Link>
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

export default StudentDashboard;
