import React from 'react';
import '@/app/(auth)/auth.css';

const AuthLeftPanel = () => {
    return (
        <div className="auth-left-panel">
            {/* Background Bubbles */}
            <ul className="circles">
                <li></li>
                <li></li>
                <li></li>
                <li></li>
                <li></li>
                <li></li>
                <li></li>
                <li></li>
                <li></li>
                <li></li>
            </ul>

            <div className="auth-left-inner">
                <h2 className="auth-left-heading">
                    Empowering People to<br />Succeed through Learning
                </h2>
            </div>
        </div>
    );
};

export default AuthLeftPanel;
