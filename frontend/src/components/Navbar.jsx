import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaUserCircle, FaSignOutAlt } from 'react-icons/fa';
import useAuthStore from '../store/authStore';
import './Navbar.css';

const Navbar = () => {
  const { isAuthenticated, user, role, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          MentorMap
        </Link>

        <div className="navbar-menu">
          {isAuthenticated ? (
            <>
              <Link to={`/${role}/dashboard`} className="nav-link">
                Dashboard
              </Link>
              <Link to={`/${role}/profile`} className="nav-link">
                <FaUserCircle /> {user?.name}
              </Link>
              <button className="btn btn-outline" onClick={handleLogout}>
                <FaSignOutAlt /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">
                Login
              </Link>
              <Link to="/register">
                <button className="btn btn-primary">Get Started</button>
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
