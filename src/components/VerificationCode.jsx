import React, { useState, useEffect, useRef } from 'react';
import { verificationAPI } from '../services/api';
import './VerificationCode.css';

const VerificationCode = ({ phoneNumber, onSuccess, onBack }) => {
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes in seconds
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleCodeChange = (index, value) => {
    // Allow only digits
    if (!/^\d?$/.test(value)) return;

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }

    // Auto-submit when all digits are entered
    if (newCode.every(digit => digit !== '') && index === 5) {
      handleSubmit(newCode.join(''));
    }
  };

  const handleKeyDown = (index, e) => {
    // Handle backspace
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text');
    const digits = pastedData.replace(/\D/g, '').split('').slice(0, 6);
    
    if (digits.length === 6) {
      const newCode = [...code];
      digits.forEach((digit, index) => {
        newCode[index] = digit;
      });
      setCode(newCode);
      inputRefs.current[5].focus();
      handleSubmit(digits.join(''));
    }
  };

  const handleSubmit = async (verificationCode = code.join('')) => {
    if (verificationCode.length !== 6) {
      setError('Please enter the 6-digit verification code');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await verificationAPI.verifyCode(phoneNumber, verificationCode);
      if (response.data.success) {
        onSuccess(response.data.user, response.data.token);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Verification failed');
      // Clear code on error
      setCode(['', '', '', '', '', '']);
      inputRefs.current[0].focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    setIsLoading(true);
    setError('');
    setCanResend(false);
    setTimeLeft(120);

    try {
      await verificationAPI.sendCode(phoneNumber);
      setCode(['', '', '', '', '', '']);
      inputRefs.current[0].focus();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to resend code');
      setCanResend(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="verification-container">
      <div className="card">
        <button className="back-button" onClick={onBack} disabled={isLoading}>
          ← Back
        </button>

        <h2>Enter Verification Code</h2>
        <p>We sent a 6-digit code to <strong>{phoneNumber}</strong></p>

        <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }} className="verification-form">
          <div className="code-inputs">
            {code.map((digit, index) => (
              <input
                key={index}
                ref={el => inputRefs.current[index] = el}
                type="text"
                inputMode="numeric"
                maxLength="1"
                value={digit}
                onChange={(e) => handleCodeChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={index === 0 ? handlePaste : undefined}
                disabled={isLoading}
                className="code-input"
                autoFocus={index === 0}
              />
            ))}
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <button 
            type="submit" 
            className="submit-button"
            disabled={isLoading || code.some(digit => digit === '')}
          >
            {isLoading ? 'Verifying...' : 'Verify Code'}
          </button>
        </form>

        <div className="timer-section">
          {!canResend ? (
            <p>Code expires in: <span className="timer">{formatTime(timeLeft)}</span></p>
          ) : (
            <button 
              onClick={handleResendCode}
              disabled={isLoading}
              className="resend-button"
            >
              Resend Code
            </button>
          )}
        </div>

        <div className="info-note">
          <p>✓ Enter the 6-digit code sent to your phone</p>
          <p>✓ Code will expire in 2 minutes</p>
        </div>
      </div>
    </div>
  );
};

export default VerificationCode;