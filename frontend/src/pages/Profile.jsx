import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaEdit, FaPlus, FaTimes, FaSave } from 'react-icons/fa';
import useAuthStore from '../store/authStore';
import useStudentStore from '../store/studentStore';
import useMentorStore from '../store/mentorStore';
import './Profile.css';

const Profile = () => {
  const { user, role, updateUser } = useAuthStore();
  const studentStore = useStudentStore();
  const mentorStore = useMentorStore();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [profileData, setProfileData] = useState(null);

  // Form state
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [interests, setInterests] = useState([]);
  const [interestInput, setInterestInput] = useState('');
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [experience, setExperience] = useState('');

  useEffect(() => {
    fetchProfile();
  }, [role]);

  const fetchProfile = async () => {
    try {
      const response = role === 'student'
        ? await studentStore.getProfile()
        : await mentorStore.getProfile();
      
      if (response.success) {
        const data = response.data;
        setProfileData(data);
        setName(data.name || '');
        setBio(data.bio || '');
        setInterests(data.interests || []);
        setSkills(data.skills || []);
        setExperience(data.experience || '');
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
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

  const handleSave = async () => {
    setError('');
    setSuccess('');
    setSaving(true);

    try {
      const updateData = role === 'student'
        ? { name, bio, interests }
        : { name, bio, skills, experience };

      const response = role === 'student'
        ? await studentStore.updateProfile(updateData)
        : await mentorStore.updateProfile(updateData);

      if (response.success) {
        // Update user in authStore
        updateUser({ name });
        
        // Update local profileData with the response data
        const updatedData = response.data;
        setProfileData(updatedData);
        
        // Update all form state with the new data to ensure consistency
        setName(updatedData.name || '');
        setBio(updatedData.bio || '');
        setInterests(updatedData.interests || []);
        setSkills(updatedData.skills || []);
        setExperience(updatedData.experience || '');
        
        setSuccess('Profile updated successfully!');
        setIsEditing(false);
        
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    // Reset to original data
    setName(profileData?.name || '');
    setBio(profileData?.bio || '');
    setInterests(profileData?.interests || []);
    setSkills(profileData?.skills || []);
    setExperience(profileData?.experience || '');
    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="loading">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-header">
          <div className="profile-avatar-large">
            <FaUser />
          </div>
          <div className="profile-header-info">
            <h1>{profileData?.name}</h1>
            <p className="profile-role">{role === 'student' ? 'Student' : 'Mentor'}</p>
            <p className="profile-email">{profileData?.email}</p>
          </div>
          {!isEditing && (
            <button className="btn btn-primary" onClick={handleEdit}>
              <FaEdit /> Edit Profile
            </button>
          )}
        </div>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <div className="profile-content">
          {!isEditing ? (
            // View Mode
            <div className="profile-view">
              <div className="profile-section">
                <h2>About</h2>
                <p>{profileData?.bio || 'No bio added yet.'}</p>
              </div>

              {role === 'student' ? (
                <div className="profile-section">
                  <h2>Interests</h2>
                  {profileData?.interests && profileData.interests.length > 0 ? (
                    <div className="tags-display">
                      {profileData.interests.map((interest, index) => (
                        <span key={index} className="tag">{interest}</span>
                      ))}
                    </div>
                  ) : (
                    <p>No interests added yet.</p>
                  )}
                </div>
              ) : (
                <>
                  <div className="profile-section">
                    <h2>Skills</h2>
                    {profileData?.skills && profileData.skills.length > 0 ? (
                      <div className="tags-display">
                        {profileData.skills.map((skill, index) => (
                          <span key={index} className="tag">{skill}</span>
                        ))}
                      </div>
                    ) : (
                      <p>No skills added yet.</p>
                    )}
                  </div>
                  <div className="profile-section">
                    <h2>Experience</h2>
                    <p>{profileData?.experience || 'No experience information added yet.'}</p>
                  </div>
                </>
              )}
            </div>
          ) : (
            // Edit Mode
            <div className="profile-edit">
              <div className="input-group">
                <label>Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                />
              </div>

              <div className="input-group">
                <label>Bio</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell others about yourself..."
                  rows={4}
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
                      placeholder="Add an interest"
                    />
                    <button type="button" onClick={handleAddInterest} className="add-tag-btn">
                      <FaPlus />
                    </button>
                  </div>
                  <div className="tags-container">
                    {interests.map((interest, index) => (
                      <span key={index} className="tag-editable">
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
                        placeholder="Add a skill"
                      />
                      <button type="button" onClick={handleAddSkill} className="add-tag-btn">
                        <FaPlus />
                      </button>
                    </div>
                    <div className="tags-container">
                      {skills.map((skill, index) => (
                        <span key={index} className="tag-editable">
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

              <div className="profile-actions">
                <button
                  className="btn btn-primary"
                  onClick={handleSave}
                  disabled={saving}
                >
                  <FaSave /> {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
