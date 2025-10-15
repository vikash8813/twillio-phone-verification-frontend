import React from 'react';
import './Dashboard.css';

const Dashboard = ({ user, onLogout }) => {
  return (
    <div className="dashboard-container">
      <div className="card">
        <div className="dashboard-header">
          <h2>Verification Successful! 🎉</h2>
          <button onClick={onLogout} className="logout-button">
            Logout
          </button>
        </div>

        <div className="user-info">
          <div className="info-item">
            <label>Phone Number:</label>
            <span>{user.phoneNumber}</span>
          </div>
          <div className="info-item">
            <label>Verification Status:</label>
            <span className={`status ${user.isVerified ? 'verified' : 'not-verified'}`}>
              {user.isVerified ? 'Verified ✓' : 'Not Verified'}
            </span>
          </div>
          <div className="info-item">
            <label>Verified Since:</label>
            <span>{new Date().toLocaleDateString()}</span>
          </div>
        </div>

        <div className="success-message">
          <h3>Welcome to Your Account!</h3>
          <p>Your phone number has been successfully verified. You now have access to all features.</p>
        </div>

        <div className="features">
          <h4>Available Features:</h4>
          <ul>
            <li>Secure account access</li>
            <li>Two-factor authentication</li>
            <li>Account recovery</li>
            <li>Personalized settings</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;