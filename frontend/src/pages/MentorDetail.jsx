import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaUser, FaStar, FaArrowLeft, FaEnvelope, FaComments } from 'react-icons/fa';
import { mentorAPI } from '../services/api';
import './MentorDetail.css';

const MentorDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [mentor, setMentor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMentor();
  }, [id]);

  const fetchMentor = async () => {
    try {
      const response = await mentorAPI.getMentor(id);
      setMentor(response.data.data);
    } catch (error) {
      console.error('Error fetching mentor:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChat = () => {
    navigate(`/chat/${id}`);
  };

  if (loading) {
    return (
      <div className="mentor-detail-page">
        <div className="loading">Loading mentor profile...</div>
      </div>
    );
  }

  if (!mentor) {
    return (
      <div className="mentor-detail-page">
        <div className="error">Mentor not found</div>
      </div>
    );
  }

  return (
    <div className="mentor-detail-page">
      <div className="mentor-detail-container">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <FaArrowLeft /> Back
        </button>

        <div className="mentor-detail-header">
          <div className="mentor-detail-avatar">
            <FaUser />
          </div>
          <div className="mentor-detail-info">
            <h1>{mentor.name}</h1>
            <p className="mentor-detail-experience">{mentor.experience || 'Experienced Professional'}</p>
            <div className="mentor-detail-stats">
              <div className="stat-item">
                <FaStar className="star-icon" />
                <span>{mentor.rating || 0} Rating</span>
              </div>
              <div className="stat-item">
                <span>{mentor.totalSessions || 0} Sessions Completed</span>
              </div>
            </div>
          </div>
          <button className="btn btn-primary btn-large" onClick={handleChat}>
            <FaComments /> Start Chat
          </button>
        </div>

        <div className="mentor-detail-content">
          <div className="detail-section">
            <h2>About</h2>
            <p>{mentor.bio || 'No bio available.'}</p>
          </div>

          {mentor.skills && mentor.skills.length > 0 && (
            <div className="detail-section">
              <h2>Skills & Expertise</h2>
              <div className="skills-grid">
                {mentor.skills.map((skill, index) => (
                  <div key={index} className="skill-badge">
                    {skill}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="detail-section">
            <h2>Contact</h2>
            <p className="contact-info">
              <FaEnvelope /> {mentor.email}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MentorDetail;
