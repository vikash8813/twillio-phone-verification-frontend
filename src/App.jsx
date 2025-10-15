import React, { useState, useEffect } from 'react';
import './App.css';
import PhoneInput from './components/PhoneInput';
import VerificationCode from './components/VerificationCode';
import Dashboard from './components/Dashboard';
import { verificationAPI } from './services/api';

function App() {
  const [currentStep, setCurrentStep] = useState('phoneInput');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is already logged in
    const token = localStorage.getItem('authToken');
    if (token) {
      checkVerificationStatus();
    }
  }, []);

  const checkVerificationStatus = async () => {
    try {
      const response = await verificationAPI.getStatus();
      if (response.data.success) {
        setUser(response.data.user);
        setCurrentStep('dashboard');
      }
    } catch (error) {
      // If token is invalid, clear it
      localStorage.removeItem('authToken');
    }
  };

  const handlePhoneSubmit = async (phone) => {
    setIsLoading(true);
    setError('');
    
    try {
      const response = await verificationAPI.sendCode(phone);
      if (response.data.success) {
        setPhoneNumber(phone);
        setCurrentStep('verification');
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to send verification code');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerificationSuccess = (userData, token) => {
    localStorage.setItem('authToken', token);
    setUser(userData);
    setCurrentStep('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    setUser(null);
    setPhoneNumber('');
    setCurrentStep('phoneInput');
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 'phoneInput':
        return (
          <PhoneInput 
            onSubmit={handlePhoneSubmit}
            isLoading={isLoading}
            error={error}
          />
        );
      case 'verification':
        return (
          <VerificationCode
            phoneNumber={phoneNumber}
            onSuccess={handleVerificationSuccess}
            onBack={() => setCurrentStep('phoneInput')}
          />
        );
      case 'dashboard':
        return (
          <Dashboard 
            user={user}
            onLogout={handleLogout}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="App">
      <div className="container">
        <header className="app-header">
          <h1>Phone Verification</h1>
          <p>Secure your account with phone verification</p>
        </header>
        
        <main className="main-content">
          {renderCurrentStep()}
        </main>
      </div>
    </div>
  );
}

export default App;