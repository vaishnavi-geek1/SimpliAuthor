import React from 'react';
import './VerificationStatus.css';

// Component that renders either success or failure state
const VerificationStatus = ({ 
  status, // 'success' or 'fail'
  companyLogo, 
  privacyLink,
  onContinue 
}) => {
  
  // --- Common Elements ---
  const logoComponent = companyLogo ? (
    <div className="logo-container">
      <img src={companyLogo} alt="Company Logo" className="company-logo" />
    </div>
  ) : null;

  const privacyFooter = privacyLink ? (
    <div className="privacy-footer">
      <a href={privacyLink} target="_blank" rel="noopener noreferrer">Privacy</a>
    </div>
  ) : null;

  // --- Success View ---
  const SuccessView = (
    <>
      <div className="icon-container success-icon-container">
        <div className="check-icon-wrapper">
          <span className="check-icon">✓</span> 
        </div>
      </div>
      <h2 className="status-title success-title">Success! Your account has been verified.</h2>
      <p className="status-message">
        You have successfully verified your email address. You can now log in and start using our services.
      </p>
      <button 
        className="continue-button"
        onClick={onContinue}
      >
        Continue to My Account
      </button>
    </>
  );

  // --- Failure View (Invalid/Expired Link) ---
  const FailureView = (
    <>
      <div className="icon-container fail-icon-container">
        <div className="warning-icon-wrapper">
          <span className="warning-icon">!</span>
        </div>
      </div>
      <h2 className="status-title fail-title">This verification link is invalid or expired.</h2>
      <p className="status-message">
        You can close this window.
      </p>
      {/* Privacy footer is often outside the main content for this style */}
    </>
  );

  return (
    <div className="verification-status-container">
      <div className={`status-card ${status}-card`}>
        {logoComponent}
        
        <div className="status-content">
          {status === 'success' ? SuccessView : FailureView}
        </div>
        
        {/* Only show the privacy footer for the failure view to match the HP style */}
        {status === 'fail' && privacyFooter}
      </div>
    </div>
  );
};

export default VerificationStatus;