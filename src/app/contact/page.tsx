import React from 'react';
import './ContactUsPage.css'; 
import { AppFooter } from '@/components/course-forge/footer';
import { AppHeader } from '@/components/course-forge/header';

const ContactUsPage: React.FC = () => {
  return (
    <>
    <AppHeader/>
     <div className="contact-info-page-container">
      <div className="contact-info-wrapper">
        <h1 className="contact-info-main-title">Contact Information</h1>
        <div className="contact-details-grid">
          <div className="detail-item">
            <p className="detail-value">888 763 7730</p>
            <p className="detail-label">Phone (toll-free)</p>
          </div>
          <div className="detail-item">
            <p className="detail-value">
              <a href="mailto:customerservice@mundrisoft.com">customerservice@mundrisoft.com</a>
            </p>
            <p className="detail-label">E-mail</p>
          </div>
          <div className="detail-item">
            <p className="detail-value">400 N Ashley Dr #1800, Tampa, FL 33602, USA</p>
            <p className="detail-label">Address</p>
          </div>
        </div>
      </div>
    </div>
      <AppFooter/>
</>
    
  );
};

export default ContactUsPage;