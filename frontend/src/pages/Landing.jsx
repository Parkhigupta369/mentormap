import React from 'react';
import { Link } from 'react-router-dom';
import { FaUserGraduate, FaChalkboardTeacher, FaRocket, FaUsers, FaSearch } from 'react-icons/fa';
import './Landing.css';

const Landing = () => {
  return (
    <div className="landing-page">
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">
            Connect with <span className="gradient-text">Mentors</span> Who Inspire Your Future
          </h1>
          <p className="hero-subtitle">
            MentorMap bridges the gap between students and experienced mentors, 
            creating meaningful connections for personalized guidance and growth.
          </p>
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-primary btn-large">
              Get Started <FaRocket />
            </Link>
            <Link to="/login" className="btn btn-outline btn-large">
              Sign In
            </Link>
          </div>
        </div>
        <div className="hero-image">
          <div className="floating-card">
            <FaUsers className="card-icon" />
            <h3>1000+ Mentors</h3>
            <p>Expert professionals ready to guide</p>
          </div>
        </div>
      </section>

      <section className="features-section">
        <h2 className="section-title">Why Choose MentorMap?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon student-icon">
              <FaUserGraduate />
            </div>
            <h3>For Students</h3>
            <p>Find mentors based on your interests and career goals. Get personalized guidance to accelerate your learning journey.</p>
            <Link to="/register?role=student" className="feature-link">Join as Student →</Link>
          </div>

          <div className="feature-card">
            <div className="feature-icon mentor-icon">
              <FaChalkboardTeacher />
            </div>
            <h3>For Mentors</h3>
            <p>Share your expertise and make a difference. Connect with eager students and help shape the next generation.</p>
            <Link to="/register?role=mentor" className="feature-link">Join as Mentor →</Link>
          </div>

          <div className="feature-card">
            <div className="feature-icon search-icon">
              <FaSearch />
            </div>
            <h3>Smart Matching</h3>
            <p>Our intelligent search helps you find the perfect mentor-student match based on skills, interests, and goals.</p>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Start Your Journey?</h2>
          <p>Join thousands of students and mentors already connected on MentorMap</p>
          <Link to="/register" className="btn btn-primary btn-large">
            Get Started Now
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Landing;
