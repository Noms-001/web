import React, { useState } from 'react';
import { authAPI } from '../apis/auth';
import { useNavigate } from 'react-router-dom';

const LoginForm = ({ onSuccess, onSwitchToRegister }) => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('admin@gmail.com');
    const [password, setPassword] = useState('admin123');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const token = await authAPI.loginWithPostgres(email, password);
            
            // Vérifier l'utilisateur connecté et son rôle
            const user = await authAPI.checkAuth();
            
            if (rememberMe) {
                // Optionnel: stocker des informations supplémentaires pour "remember me"
                localStorage.setItem('rememberedEmail', email);
            }
            
            setSuccess('Login successful! Redirecting...');
            navigate('/dashboard'); // Rediriger vers le dashboard après le succès du login
            setTimeout(() => {
                onSuccess(user);
            }, 1000);
            
        } catch (err) {
            setError(err.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPassword = () => {
        // Implémenter la logique de réinitialisation de mot de passe si nécessaire
        alert('Please contact administrator to reset your password.');
    };

    return (
        <div className="form-content">
            <div className="form-header">
                <h1 className="form-title">Sign In</h1>
                <p className="form-subtitle">
                    Don't have an account?{' '}
                    <span className="signup-link" onClick={onSwitchToRegister}>
                        Sign up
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
                            placeholder="Enter your password"
                            className="form-input"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            disabled={loading}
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

                <div className="form-options">
                    <div className="checkbox-group">
                        <div className="checkbox-container">
                            <input
                                type="checkbox"
                                id="remember"
                                className="checkbox-input"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                disabled={loading}
                            />
                            <i className="bi bi-check check-icon"></i>
                        </div>
                        <label htmlFor="remember" className="checkbox-label">
                            Remember me
                        </label>
                    </div>
                    <span className="forgot-link" onClick={handleForgotPassword}>
                        Forgot password?
                    </span>
                </div>

                <button
                    type="submit"
                    className="submit-btn"
                    disabled={loading}
                >
                    {loading ? (
                        <>
                            <span className="loading-spinner"></span>
                            {' '}Logging in...
                        </>
                    ) : (
                        'Log in'
                    )}
                </button>

                <div className="divider">
                    <div className="divider-line"></div>
                    <span className="divider-text">Or continue with</span>
                    <div className="divider-line"></div>
                </div>

                <div className="social-buttons">
                    <button type="button" className="social-btn" disabled>
                        <svg className="google-icon" viewBox="0 0 24 24">
                            <path fill="#EA4335"
                                d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582L19.91 3C17.782 1.145 15.065 0 12 0 7.27 0 3.198 2.698 1.24 6.65l4.026 3.115Z">
                            </path>
                            <path fill="#34A853"
                                d="M16.04 18.013c-1.09.703-2.474 1.078-4.04 1.078a7.077 7.077 0 0 1-6.723-4.823l-4.04 3.067A11.965 11.965 0 0 0 12 24c2.933 0 5.735-1.043 7.834-3l-3.793-2.987Z">
                            </path>
                            <path fill="#4A90E2"
                                d="M19.834 21c2.195-2.048 3.62-5.096 3.62-9 0-.71-.109-1.473-.272-2.182H12v4.637h6.436c-.317 1.559-1.17 2.766-2.395 3.558L19.834 21Z">
                            </path>
                            <path fill="#FBBC05"
                                d="M5.277 14.268A7.12 7.12 0 0 1 4.909 12c0-.782.125-1.533.357-2.235L1.24 6.65A11.934 11.934 0 0 0 0 12c0 1.92.445 3.73 1.237 5.335l4.04-3.067Z">
                            </path>
                        </svg>
                        Google
                    </button>

                    <button type="button" className="social-btn" disabled>
                        <i className="bi bi-apple"></i>
                        Apple
                    </button>
                </div>
            </form>
        </div>
    );
};

export default LoginForm;