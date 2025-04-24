// ForgotPasswordPage.jsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './auth.css';

function ForgotPasswordPage() {
   const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle password reset logic here
    console.log('Password reset requested for:', email);
    setSubmitted(true);
  };

  return (
    <div className="auth-container">
      <div className="auth-left-section">
        <div className="auth-card">
          <h1 className="auth-title">Reset Password</h1>
          {!submitted ? (
            <>
              <p className="auth-description">
                Enter your email address and we'll send you instructions to reset your password.
              </p>
              <form className="auth-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="auth-button">
                  Send Reset Link
                </button>
              </form>
            </>
          ) : (
            <div className="success-message">
              <p>
                If an account exists with the email <strong>{email}</strong>, you will receive
                password reset instructions.
              </p>
            </div>
          )}
          <div className="auth-redirect">
            <Link to="/login" className="auth-link">
              Back to Login
            </Link>
          </div>
        </div>
      </div>
      <div className="auth-right-section">
        {/* This section is hidden by default but can be used for illustrations */}
      </div>
    </div>
  );
}

export default ForgotPasswordPage;