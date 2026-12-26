import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import { FcGoogle } from 'react-icons/fc';
import useStudentStore from '../store/studentStore';
import useMentorStore from '../store/mentorStore';
import useAdminStore from '../store/adminStore';
import useAuthStore from '../store/authStore';
import './Auth.css';

const Login = () => {
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get('role');
  const authParam = searchParams.get('auth');
  const errorParam = searchParams.get('error');
  
  const [role, setRole] = useState(roleParam || 'student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const studentStore = useStudentStore();
  const mentorStore = useMentorStore();
  const adminStore = useAdminStore();
  const { checkAuth } = useAuthStore();
  const navigate = useNavigate();

  // Handle Google OAuth redirect
  useEffect(() => {
    if (authParam === 'success') {
      // Google OAuth callback - need to detect role and redirect appropriately
      const detectAndRedirect = async () => {
        await checkAuth();
        const state = useAuthStore.getState();
        
        if (state.isAuthenticated && state.role) {
          navigate(`/${state.role}/dashboard`, { replace: true });
        } else {
          setError('Failed to establish session. Please try again.');
        }
      };

      detectAndRedirect();
    } else if (errorParam) {
      if (errorParam === 'google_auth_failed') {
        setError('Google authentication failed. Please try again.');
      } else if (errorParam === 'auth_failed') {
        setError('Authentication failed. Please try again.');
      }
    }
  }, [authParam, errorParam, checkAuth, navigate]);

  const handleGoogleLogin = () => {
    const raw = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const endpoint = role === 'student' ? 'students' : 'mentors';
    // Normalize backend URL: remove trailing slashes
    const backend = String(raw).replace(/\/+$/, '');
    // Ensure single /api segment: if backend already ends with /api, don't add it
    const apiBase = backend.endsWith('/api') ? backend : `${backend}/api`;
    window.location.href = `${apiBase}/${endpoint}/auth/google`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const loginData = { email, password };

    try {
      let result;
      if (role === 'student') {
        result = await studentStore.login(loginData);
      } else if (role === 'mentor') {
        result = await mentorStore.login(loginData);
      } else {
        result = await adminStore.login(loginData);
      }

      if (result.success) {
        navigate(`/${role}/dashboard`);
      } else {
        setError(result.message || 'Login failed');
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
        <div className="auth-box">
          <h1 className="auth-title">Welcome Back!</h1>
          <p className="auth-subtitle">Sign in to continue your journey</p>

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
            <button
              className={`role-btn ${role === 'admin' ? 'active' : ''}`}
              onClick={() => setRole('admin')}
            >
              Admin
            </button>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {error && <div className="error-message">{error}</div>}

            <div className="input-group">
              <label>Email</label>
              <div className="input-wrapper">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  className="input-with-icon"
                />
                <span className="input-icon">
                  <FaEnvelope />
                </span>
              </div>
            </div>

            <div className="input-group">
              <label>Password</label>
              <div className="input-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="input-with-icon"
                />
                <span className="input-icon">
                  <FaLock />
                </span>
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary btn-full"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {role !== 'admin' && (
            <>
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
            </>
          )}

          {role !== 'admin' && (
            <p className="auth-footer">
              Don't have an account?{' '}
              <Link to={`/register?role=${role}`} className="auth-link">
                Sign up here
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
