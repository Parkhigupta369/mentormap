import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FaUser, FaPlus, FaTimes } from 'react-icons/fa';
import useStudentStore from '../store/studentStore';
import useMentorStore from '../store/mentorStore';
import useAuthStore from '../store/authStore';
import './Auth.css';

const CompleteProfile = () => {
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role');
  const authParam = searchParams.get('auth');

  const [role, setRole] = useState(roleParam || 'student');
  const [bio, setBio] = useState('');
  const [interests, setInterests] = useState([]);
  const [interestInput, setInterestInput] = useState('');
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [experience, setExperience] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);

  const studentStore = useStudentStore();
  const mentorStore = useMentorStore();
  const { checkAuth, user: authUser } = useAuthStore();
  const navigate = useNavigate();

  // Load user data on mount
  useEffect(() => {
    if (authParam === 'success') {
      checkAuth().then(() => {
        // Get current user data
        setUser(authUser);
      });
    } else {
      // Not from OAuth redirect
      navigate('/login', { replace: true });
    }
  }, [authParam, authUser, checkAuth, navigate]);

  const handleAddInterest = () => {
    if (interestInput.trim() && !interests.includes(interestInput.trim())) {
      setInterests([...interests, interestInput.trim()]);
      setInterestInput('');
    }
  };

  const handleRemoveInterest = (interest) => {
    setInterests(interests.filter((i) => i !== interest));
  };

  const handleAddSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const handleKeyPressInterest = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddInterest();
    }
  };

  const handleKeyPressSkill = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSkill();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate required fields
      if (!bio.trim()) {
        setError('Bio is required');
        setLoading(false);
        return;
      }

      if (role === 'student') {
        if (interests.length === 0) {
          setError('Please add at least one interest');
          setLoading(false);
          return;
        }

        const result = await studentStore.updateProfile({
          bio: bio.trim(),
          interests,
        });

        if (result.success) {
          navigate('/student/dashboard', { replace: true });
        } else {
          setError(result.message || 'Failed to update profile');
        }
      } else if (role === 'mentor') {
        if (skills.length === 0) {
          setError('Please add at least one skill');
          setLoading(false);
          return;
        }

        if (!experience.trim()) {
          setError('Experience is required');
          setLoading(false);
          return;
        }

        const result = await mentorStore.updateProfile({
          bio: bio.trim(),
          skills,
          experience: experience.trim(),
        });

        if (result.success) {
          navigate('/mentor/dashboard', { replace: true });
        } else {
          setError(result.message || 'Failed to update profile');
        }
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="auth-page">
        <div className="auth-container">
          <div className="auth-box">
            <p>Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-box">
          <h1 className="auth-title">Complete Your Profile</h1>
          <p className="auth-subtitle">
            Just a few more details to get you started!
          </p>

          <form onSubmit={handleSubmit} className="auth-form">
            {error && <div className="error-message">{error}</div>}

            {/* Bio */}
            <div className="input-group">
              <label>Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={
                  role === 'student'
                    ? 'Tell us about yourself...'
                    : 'Tell us about your expertise...'
                }
                className="bio-textarea"
                rows="4"
              />
            </div>

            {/* Interests for Students */}
            {role === 'student' && (
              <div className="input-group">
                <label>Interests</label>
                <div className="input-wrapper">
                  <input
                    type="text"
                    value={interestInput}
                    onChange={(e) => setInterestInput(e.target.value)}
                    onKeyPress={handleKeyPressInterest}
                    placeholder="Add an interest and press Enter"
                  />
                  <button
                    type="button"
                    className="btn-add"
                    onClick={handleAddInterest}
                  >
                    <FaPlus />
                  </button>
                </div>
                <div className="tags">
                  {interests.map((interest) => (
                    <span key={interest} className="tag">
                      {interest}
                      <button
                        type="button"
                        className="tag-close"
                        onClick={() => handleRemoveInterest(interest)}
                      >
                        <FaTimes />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Skills for Mentors */}
            {role === 'mentor' && (
              <>
                <div className="input-group">
                  <label>Skills</label>
                  <div className="input-wrapper">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyPress={handleKeyPressSkill}
                      placeholder="Add a skill and press Enter"
                    />
                    <button
                      type="button"
                      className="btn-add"
                      onClick={handleAddSkill}
                    >
                      <FaPlus />
                    </button>
                  </div>
                  <div className="tags">
                    {skills.map((skill) => (
                      <span key={skill} className="tag">
                        {skill}
                        <button
                          type="button"
                          className="tag-close"
                          onClick={() => handleRemoveSkill(skill)}
                        >
                          <FaTimes />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="input-group">
                  <label>Experience</label>
                  <textarea
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="Describe your professional experience..."
                    className="bio-textarea"
                    rows="4"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
            >
              {loading ? 'Updating...' : 'Complete Profile'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CompleteProfile;
