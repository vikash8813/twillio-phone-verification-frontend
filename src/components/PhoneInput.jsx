import React, { useState } from 'react';
import './PhoneInput.css';

const PhoneInput = ({ onSubmit, isLoading, error }) => {
  const [phone, setPhone] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Basic phone validation
    const cleanedPhone = phone.replace(/\D/g, '');
    if (cleanedPhone.length < 10) {
      alert('Please enter a valid phone number');
      return;
    }

    onSubmit(cleanedPhone);
  };

  const formatPhoneNumber = (value) => {
    // Remove all non-digit characters
    const cleaned = value.replace(/\D/g, '');
    
    // Format as (XXX) XXX-XXXX
    const match = cleaned.match(/^(\d{0,3})(\d{0,3})(\d{0,4})$/);
    if (match) {
      return !match[2] ? match[1] : `(${match[1]}) ${match[2]}${match[3] ? `-${match[3]}` : ''}`;
    }
    return value;
  };

  const handleChange = (e) => {
    const formatted = formatPhoneNumber(e.target.value);
    setPhone(formatted);
  };

  return (
    <div className="phone-input-container">
      <div className="card">
        <h2>Enter Your Phone Number</h2>
        <p>We'll send you a verification code via SMS</p>
        
        <form onSubmit={handleSubmit} className="phone-form">
          <div className="input-group">
            <label htmlFor="phone">Phone Number</label>
            <input
              type="tel"
              id="phone"
              value={phone}
              onChange={handleChange}
              placeholder="(555) 123-4567"
              required
              disabled={isLoading}
            />
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <button 
            type="submit" 
            className="submit-button"
            disabled={isLoading || phone.replace(/\D/g, '').length < 10}
          >
            {isLoading ? 'Sending Code...' : 'Send Verification Code'}
          </button>
        </form>

        <div className="info-note">
          <p>✓ Your number will only be used for verification</p>
          <p>✓ Verification code expires in 2 minutes</p>
        </div>
      </div>
    </div>
  );
};

export default PhoneInput;