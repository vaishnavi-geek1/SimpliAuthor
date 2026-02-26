// app/privacy-policy/page.tsx

import React from 'react';
import './privacy-policy.css'; // Import your custom CSS file
import { AppFooter } from '@/components/course-forge/footer';
import { AppHeader } from '@/components/course-forge/header';

export default function PrivacyPolicyPage() {
  return (
    <>
      <AppHeader />
      <div id="main-content" className="privacy-policy-container">
        <div className="privacy-policy-content">
          <div className="header-section">
            <h1>SimpliAuthor Privacy Policy</h1> {/* Changed back to SimpliAuthor */}
            <p className="updated-date">Updated on: 12 October 2025</p> {/* Updated date as provided */}
          </div>

          <p className="intro-paragraph">
            At SimpliAuthor, safeguarding your privacy is our top priority. This Privacy Statement elucidates our procedures, detailing the types of data we gather from or about you when you engage with our sites, applications, and services (collectively referred to as “Services”). Furthermore, it delineates how we utilize and share this information. By utilizing any of our Services, you consent to the terms and conditions outlined in this Privacy Statement.
          </p>
          <p className="intro-paragraph">
            We reserve the right to amend this Privacy Statement at any time by posting an updated version on our website. In the event of significant alterations, we will notify you via email or other methods such as a prominent announcement on our website before these changes take effect. We advise you to regularly revisit this Privacy Statement to stay updated on how we gather, utilize, and distribute your information. Your continued use of the Services signifies your acceptance of this Privacy Statement and any subsequent updates.
          </p>

          <h2>Information We Collect </h2>

          <h3 className="section-subtitle">1. Personal Information:</h3>
          <p className="section-paragraph">
            We collect personal data from you when you voluntarily provide it to us during your interaction with the Service. This may include information such as your name, email address, phone number, and any other data you choose to disclose.
          </p>
          <h3 className="section-subtitle">2. Non-Personal Information:</h3>
          <p className="section-paragraph">
            Additionally, we may automatically gather non-personal information about you as you navigate through the Service. This can encompass your IP address, browser type, device information, operating system, and other technical details related to your use of the Service.
          </p>

          <h2>How We Use Collected Information</h2>

          <h3 className="section-subtitle">1. Personal Information:</h3>

          <ul className="policy-list">
            <li> We utilize your data for various purposes:</li>
            <li>To deliver and enhance our Service: We use the information you provide to operate, maintain, and improve the features and functionality of the Service.</li>
            <li>To personalize user experience: Your information may be used to tailor your experience and provide you with customized content and offerings.</li>
            <li>To communicate with you: We may use your email address or other contact details to send you updates, notifications, and important information about the Service.</li>
          </ul>

          <h3 className="section-subtitle">2. Non-Personal Information:</h3>
          <ul className="policy-list">
            <li>
              Non-personal information may be used for purposes such as analyzing trends, managing the Service, tracking user movements, and collecting demographic information for aggregate use.
            </li>
          </ul>
          <h2 className='font-bold'>How We Protect Your Information</h2>
          <p className="section-paragraph">
            We employ appropriate safeguards to ensure the security of your personal information from unauthorized access, modification, disclosure, or destruction. However, despite our best efforts, data transmissions and electronic storage over the internet may still be susceptible to unauthorized third-party access, and we cannot guarantee complete protection.
          </p>

          <h2 className='font-bold'>Sharing Your Personal Information</h2>
          <p className="section-paragraph">
            In certain situations, we may need to disclose your personal information to other parties, including:
          </p>
          <ul className="policy-list-personal">
            <li>With your consent: Your data may be shared with third parties when you explicitly consent to such sharing.</li>
            <li>Service providers: We may engage third-party service providers to perform specific functions on our behalf, such as hosting, data analysis, and customer support. These service providers will have access to your personal information as necessary to provide the requested services.</li>
            <li>Legal requirements: We may disclose your data if required by law, judicial mandate, or government regulation, or if we determine it is necessary to defend our rights, assets, safety, or the rights of others.</li>
          </ul>

          <h2 className='font-bold'>Third-Party Websites</h2>
          <p className="section-paragraph">
            The Service might include links to websites or services provided by third parties. We do not take responsibility for the privacy policies or content of any third-party websites. We recommend reviewing the privacy policies of those third-party websites before supplying any personal information.
          </p>

          <h2 className='font-bold'>Changes to This Privacy Policy</h2>
          <p className="section-paragraph">
            We retain the authority to modify or update this Privacy Policy at any given time. If significant alterations occur, we will make sure to inform you via the Service or alternative channels. Your use of the Service following the implementation of the updated Privacy Policy constitutes acceptance of such revised terms.
          </p>
          <h2 className='font-bold'>Contact Us</h2>
          <p className="section-paragraph">
            If you have any inquiries or concerns about this Privacy Policy or our privacy practices, please contact us at <a href="mailto:support@simpliauthor.com">support@simpliauthor.com</a> We will strive to address your questions as promptly as possible.
            By using the SimpliAuthor Service, you acknowledge that you have read, accepted, and agreed to be bound by this Privacy Policy.
          </p>
        </div>
      </div>
      <AppFooter />
    </>
  );
}