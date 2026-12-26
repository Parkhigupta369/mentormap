import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FaUser, FaEnvelope, FaLock, FaPlus, FaTimes } from 'react-icons/fa';
import { FcGoogle } from 'react-icons/fc';
import useStudentStore from '../store/studentStore';
import useMentorStore from '../store/mentorStore';
import useAuthStore from '../store/authStore';
import './Auth.css';

const Register = () => {
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role');
  const authParam = searchParams.get('auth');
  
  const [role, setRole] = useState(roleParam || 'student');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');
  const [interests, setInterests] = useState([]);
  const [interestInput, setInterestInput] = useState('');
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [experience, setExperience] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const studentStore = useStudentStore();
  const mentorStore = useMentorStore();
  const { checkAuth } = useAuthStore();
  const navigate = useNavigate();

  // Handle Google OAuth redirect
  useEffect(() => {
    if (authParam === 'success') {
      // Check auth to update store with user data
      checkAuth().then(() => {
        navigate(`/${role}/dashboard`, { replace: true });
      });
    }
  }, [authParam, role, checkAuth, navigate]);

  const handleGoogleLogin = () => {
    const raw = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const endpoint = role === 'student' ? 'students' : 'mentors';
    // Normalize backend URL: remove trailing slashes
    const backend = String(raw).replace(/\/+$/, '');
    // Ensure single /api segment: if backend already ends with /api, don't add it
    const apiBase = backend.endsWith('/api') ? backend : `${backend}/api`;
    window.location.href = `${apiBase}/${endpoint}/auth/google`;
  };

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = role === 'student'
        ? await studentStore.register({ name, email, password, bio, interests })
        : await mentorStore.register({ name, email, password, bio, skills, experience });

      if (result.success) {
        // Navigate to success page with message
        navigate('/registration-success', { 
          state: { 
            message: result.message,
            email: email 
          } 
        });
      } else {
        setError(result.message || 'Registration failed');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-box register-box">
          <h1 className="auth-title">Join MentorMap</h1>
          <p className="auth-subtitle">Create your account and start your journey</p>

          <div className="role-selector">
            <button
              className={`role-btn ${role === 'student' ? 'active' : ''}`}
              onClick={() => setRole('student')}
            >
              Student
            </button>
            <button
              className={`role-btn ${role === 'mentor' ? 'active' : ''}`}
              onClick={() => setRole('mentor')}
            >
              Mentor
            </button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {error && <div className="error-message">{error}</div>}

            <div className="input-group">
              <label>Full Name *</label>
              <div className="input-wrapper">
                <FaUser className="input-icon" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label>Email *</label>
              <div className="input-wrapper">
                <FaEnvelope className="input-icon" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div className="input-group">
              <label>Password *</label>
              <div className="input-wrapper">
                <FaLock className="input-icon" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a password (min 6 characters)"
                  required
                  minLength={6}
                />
              </div>
            </div>

            <div className="input-group">
              <label>Bio</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={`Tell us about yourself...`}
                rows={3}
              />
            </div>

            {role === 'student' ? (
              <div className="input-group">
                <label>Interests</label>
                <div className="tag-input">
                  <input
                    type="text"
                    value={interestInput}
                    onChange={(e) => setInterestInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddInterest())}
                    placeholder="Add your interests (e.g., Web Development)"
                  />
                  <button
                    type="button"
                    onClick={handleAddInterest}
                    className="add-tag-btn"
                  >
                    <FaPlus />
                  </button>
                </div>
                <div className="tags-container">
                  {interests.map((interest, index) => (
                    <span key={index} className="tag">
                      {interest}
                      <FaTimes
                        className="remove-tag"
                        onClick={() => handleRemoveInterest(interest)}
                      />
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="input-group">
                  <label>Skills</label>
                  <div className="tag-input">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                      placeholder="Add your skills (e.g., React, Node.js)"
                    />
                    <button
                      type="button"
                      onClick={handleAddSkill}
                      className="add-tag-btn"
                    >
                      <FaPlus />
                    </button>
                  </div>
                  <div className="tags-container">
                    {skills.map((skill, index) => (
                      <span key={index} className="tag">
                        {skill}
                        <FaTimes
                          className="remove-tag"
                          onClick={() => handleRemoveSkill(skill)}
                        />
                      </span>
                    ))}
                  </div>
                </div>

                <div className="input-group">
                  <label>Experience</label>
                  <input
                    type="text"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="e.g., 5 years in Software Development"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <button
            type="button"
            className="btn btn-google"
            onClick={handleGoogleLogin}
            disabled={loading}
          >
            <FcGoogle className="google-icon" />
            Continue with Google
          </button>

          <p className="auth-footer">
            Already have an account?{' '}
            <Link to={`/login?role=${role}`} className="auth-link">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
