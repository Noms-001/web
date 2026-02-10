import React, { useState } from 'react';
import { authAPI } from '../apis/auth';

const RegisterForm = ({ onSuccess, onSwitchToLogin }) => {
    const [email, setEmail] = useState('');
    const [nom, setNom] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Validation
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters long');
            return;
        }

        setLoading(true);

        try {
            await authAPI.register(email, nom, password);
            
            setSuccess('Registration successful! Please login with your new account.');
            
            // Rediriger vers le login après 2 secondes
            setTimeout(() => {
                onSwitchToLogin();
            }, 2000);
            
        } catch (err) {
            setError(err.message || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="form-content">
            <div className="form-header">
                <h1 className="form-title">Sign Up</h1>
                <p className="form-subtitle">
                    Already have an account?{' '}
                    <span className="signup-link" onClick={onSwitchToLogin}>
                        Sign in
                    </span>
                </p>
            </div>

            {error && (
                <div className="alert alert-error">
                    {error}
                </div>
            )}

            {success && (
                <div className="alert alert-success">
                    {success}
                </div>
            )}

            <form className="login-form" onSubmit={handleSubmit}>
                <div className="name-group">
                    <label htmlFor="nom" className="input-label">Full Name</label>
                    <input
                        type="text"
                        id="nom"
                        placeholder="Enter your full name"
                        className="form-input"
                        value={nom}
                        onChange={(e) => setNom(e.target.value)}
                        required
                        disabled={loading}
                    />
                </div>

                <div className="input-group">
                    <label htmlFor="email" className="input-label">Email</label>
                    <input
                        type="email"
                        id="email"
                        placeholder="Enter your email"
                        className="form-input"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        disabled={loading}
                    />
                </div>

                <div className="input-group">
                    <label htmlFor="password" className="input-label">Password</label>
                    <div className="password-container">
                        <input
                            type={showPassword ? "text" : "password"}
                            id="password"
                            placeholder="Enter your password (min. 6 characters)"
                            className="form-input"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            disabled={loading}
                            minLength={6}
                        />
                        <button
                            type="button"
                            className="toggle-password"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            <i className={`bi bi-eye${showPassword ? '-slash' : ''}`}></i>
                        </button>
                    </div>
                </div>

                <div className="input-group">
                    <label htmlFor="confirmPassword" className="input-label">Confirm Password</label>
                    <div className="password-container">
                        <input
                            type={showConfirmPassword ? "text" : "password"}
                            id="confirmPassword"
                            placeholder="Confirm your password"
                            className="form-input"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            disabled={loading}
                            minLength={6}
                        />
                        <button
                            type="button"
                            className="toggle-password"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                            <i className={`bi bi-eye${showConfirmPassword ? '-slash' : ''}`}></i>
                        </button>
                    </div>
                </div>

                <button
                    type="submit"
                    className="submit-btn"
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <span className="loading-spinner"></span>
                            {' '}Creating account...
                        </>
                    ) : (
                        'Sign Up'
                    )}
                </button>

                <div className="divider">
                    <div className="divider-line"></div>
                    <span className="divider-text">Registration info</span>
                    <div className="divider-line"></div>
                </div>

                <div className="form-subtitle" style={{ textAlign: 'center', marginTop: '1rem' }}>
                    All new accounts are created with role level 20 (full access)
                </div>
            </form>
        </div>
    );
};

export default RegisterForm;