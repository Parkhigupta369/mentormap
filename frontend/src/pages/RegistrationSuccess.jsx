import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import './Auth.css';

const RegistrationSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const message = location.state?.message || 'Registration successful! Please check your email to verify your account.';
  const email = location.state?.email;

  useEffect(() => {
    // If no message in state, redirect to home
    if (!location.state?.message) {
      navigate('/');
    }
  }, [location, navigate]);

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-box" style={{ maxWidth: '500px', textAlign: 'center' }}>
          <div style={{
            width: '80px',
            height: '80px',
            margin: '0 auto 30px',
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '40px',
            color: 'white'
          }}>
            📧
          </div>

          <h1 className="auth-title" style={{ marginBottom: '15px' }}>
            Check Your Email!
          </h1>
          
          <p style={{ 
            fontSize: '16px', 
            color: '#718096', 
            marginBottom: '20px',
            lineHeight: '1.6'
          }}>
            {message}
          </p>

          {email && (
            <p style={{ 
              fontSize: '14px', 
              color: '#a0aec0', 
              marginBottom: '30px'
            }}>
              We sent a verification link to <strong>{email}</strong>
            </p>
          )}

          <div style={{
            background: '#f7fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '20px',
            marginBottom: '30px',
            textAlign: 'left'
          }}>
            <h3 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '10px', color: '#2d3748' }}>
              What's next?
            </h3>
            <ol style={{ 
              fontSize: '14px', 
              color: '#718096', 
              paddingLeft: '20px',
              margin: 0,
              lineHeight: '1.8'
            }}>
              <li>Check your email inbox (and spam folder)</li>
              <li>Click the verification link in the email</li>
              <li>Your account will be created automatically</li>
              <li>Return here and log in to start using MentorMap</li>
            </ol>
          </div>

          <button
            onClick={() => navigate('/login')}
            style={{
              width: '100%',
              padding: '15px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '16px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'transform 0.2s',
            }}
            onMouseOver={(e) => e.target.style.transform = 'translateY(-2px)'}
            onMouseOut={(e) => e.target.style.transform = 'translateY(0)'}
          >
            Go to Login
          </button>

          <p style={{ 
            fontSize: '14px', 
            color: '#a0aec0', 
            marginTop: '20px'
          }}>
            Didn't receive the email? Check your spam folder or{' '}
            <span 
              style={{ color: '#667eea', cursor: 'pointer', textDecoration: 'underline' }}
              onClick={() => navigate('/register')}
            >
              try registering again
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegistrationSuccess;
