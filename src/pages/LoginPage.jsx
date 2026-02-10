import React, { useState, useEffect } from 'react';
import LoginForm from '../components/LoginForm';
import RegisterForm from '../components/RegisterForm';
import { authAPI } from '../apis/auth';
import './LoginPage.css';

const LoginPage = () => {
    const [isRegisterMode, setIsRegisterMode] = useState(false);
    const [user, setUser] = useState(null);

    // Vérifier si l'utilisateur est déjà connecté
    useEffect(() => {
        const checkAuth = async () => {
            if (authAPI.isAuthenticated()) {
                try {
                    const currentUser = await authAPI.checkAuth();
                    setUser(currentUser);
                } catch (error) {
                    // Si l'authentification échoue, déconnecter l'utilisateur
                    authAPI.logout();
                }
            }
        };

        checkAuth();
    }, []);

    const handleLoginSuccess = (userData) => {
        navigate('/dashboard'); 
    };

    const handleLogout = () => {
        authAPI.logout();
        setUser(null);
    };

    const handleContinueAsVisitor = () => {
        navigate('/dashboard');
    };

    return (
        <div className="login-container">
            {/* Left Side */}
            <div className="left-side">
                <div className="background-overlay">
                    <img src="https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/88/ad/b1/88adb15d-64ab-f1a5-843d-5e8cb952f8d7/AppIcon-0-0-1x_U007ephone-0-0-85-220.png/512x512bb.jpg"
                        alt="Landscape" className="background-image" />
                    <div className="gradient-overlay"></div>
                </div>

                <div className="header">
                    <div className="logo">AMU</div>
                    <button className="back-btn" onClick={handleContinueAsVisitor}>
                        Continue as a visitor<i className="bi bi-arrow-right"></i>
                    </button>
                </div>

                <div className="left-content">
                    <h2 className="left-title">
                        {isRegisterMode ? 'Create Account' : 'Welcome'}
                    </h2>
                    <p className="left-text">
                        {isRegisterMode 
                            ? 'Create your fleet management account to access real-time tracking, maintenance alerts, and driver analytics.'
                            : 'Log in to your fleet management dashboard to access real-time tracking, maintenance alerts, and driver analytics for your vehicle operations.'}
                    </p>
                </div>
            </div>

            {/* Right Side */}
            <div className="right-side">
                {isRegisterMode ? (
                    <RegisterForm 
                        onSuccess={handleLoginSuccess}
                        onSwitchToLogin={() => setIsRegisterMode(false)}
                    />
                ) : (
                    <LoginForm 
                        onSuccess={handleLoginSuccess}
                        onSwitchToRegister={() => setIsRegisterMode(true)}
                    />
                )}
            </div>
        </div>
    );
};

export default LoginPage;