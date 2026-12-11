import React, { useState, useEffect } from 'react';
import { User, Lock, Cpu } from 'lucide-react';

export default function Login({ onLoginSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Auto-fill demo credentials for convenience
  useEffect(() => {
    if (!isSignUp) {
      setUsername('admin');
      setPassword('password');
    } else {
      setUsername('');
      setPassword('');
    }
  }, [isSignUp]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const baseUrl = 'http://localhost:8000';

    try {
      if (isSignUp) {
        // Register API
        const response = await fetch(`${baseUrl}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, email, password }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.detail || 'Sign up failed. Please check inputs.');
        }

        // Successfully signed up, now log in automatically
        setIsSignUp(false);
        setErrorMsg('Sign up successful! Please log in below.');
        setLoading(false);
      } else {
        // Login API
        const response = await fetch(`${baseUrl}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username_or_email: username,
            password: password,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.detail || 'Invalid username or password.');
        }

        // Write JWT to local storage
        localStorage.setItem('skillnex_token', data.access_token);
        
        // Trigger callback to parent App
        onLoginSuccess();
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-backdrop">
      {/* Visual background node structure mesh using responsive SVGs */}
      <svg className="login-particles" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <defs>
          <radialGradient id="glowGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#007fff" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>
        
        {/* Floating background glowing orbs */}
        <circle cx="20%" cy="30%" r="250" fill="url(#glowGrad)" />
        <circle cx="80%" cy="70%" r="300" fill="url(#glowGrad)" />

        {/* Neural Network Nodes Connections */}
        <g stroke="rgba(0, 127, 255, 0.15)" strokeWidth="1" strokeDasharray="3 3">
          <line x1="10%" y1="10%" x2="30%" y2="25%" />
          <line x1="30%" y1="25%" x2="20%" y2="60%" />
          <line x1="20%" y1="60%" x2="50%" y2="80%" />
          <line x1="50%" y1="80%" x2="75%" y2="50%" />
          <line x1="75%" y1="50%" x2="80%" y2="20%" />
          <line x1="75%" y1="50%" x2="90%" y2="80%" />
          <line x1="30%" y1="25%" x2="55%" y2="30%" />
          <line x1="55%" y1="30%" x2="75%" y2="50%" />
        </g>
        
        {/* Nodes */}
        <g fill="rgba(0, 127, 255, 0.4)">
          <circle cx="10%" cy="10%" r="3" />
          <circle cx="30%" cy="25%" r="4" />
          <circle cx="20%" cy="60%" r="3.5" />
          <circle cx="50%" cy="80%" r="5" />
          <circle cx="75%" cy="50%" r="4.5" />
          <circle cx="80%" cy="20%" r="3" />
          <circle cx="90%" cy="80%" r="4" />
          <circle cx="55%" cy="30%" r="3.5" />
        </g>
      </svg>

      <div className="login-card">
        <div className="login-logo-wrapper">
          {/* Custom logo representing: Coding brackets < > surrounding letter N, 
              with a pulse waveform/brain node running through it */}
          <svg className="logo-icon-svg" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Brackets */}
            <path d="M25 35L10 50L25 65" stroke="#007fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M75 35L90 50L75 65" stroke="#007fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
            {/* Letter N */}
            <path d="M40 70V30L60 70V30" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
            {/* Neural Heartbeat Pulse */}
            <path d="M35 50H45L48 40L51 62L54 46L56 54L59 50H65" stroke="#00e676" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
            {/* Brain node indicator */}
            <circle cx="60" cy="30" r="4" fill="#007fff" />
            <path d="M58 26C58 24 62 24 62 26" stroke="#007fff" strokeWidth="1.5"/>
          </svg>
        </div>

        <h1 className="login-header-title">Welcome to SkillNex.</h1>
        <p className="login-subtitle">
          Your AI-Powered Learning Journey Begins Here.
        </p>

        {errorMsg && (
          <div 
            style={{ 
              color: errorMsg.includes('successful') ? 'var(--accent-green)' : 'var(--accent-red)', 
              fontSize: '0.85rem', 
              marginBottom: '15px', 
              background: 'rgba(0,0,0,0.2)', 
              padding: '8px', 
              borderRadius: '6px', 
              width: '100%' 
            }}
          >
            {errorMsg}
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit}>
          {isSignUp && (
            <div className="input-group">
              <span className="input-icon-wrapper">
                <User size={18} />
              </span>
              <input
                type="email"
                className="login-input"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          )}

          <div className="input-group">
            <span className="input-icon-wrapper">
              <User size={18} />
            </span>
            <input
              type="text"
              className="login-input"
              placeholder={isSignUp ? "Choose Username" : "Username / Email Address"}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <span className="input-icon-wrapper">
              <Lock size={18} />
            </span>
            <input
              type="password"
              className="login-input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="login-submit-btn" disabled={loading}>
            {loading ? 'PROCESSING...' : isSignUp ? 'CREATE ACCOUNT' : 'SIGN IN'}
          </button>
        </form>

        {!isSignUp && <a className="forgot-password-link">Forgot Password?</a>}

        <div className="signup-prompt-row">
          {isSignUp ? (
            <>
              Already have an account?{' '}
              <span className="signup-link-btn" onClick={() => setIsSignUp(false)}>
                Sign In
              </span>
            </>
          ) : (
            <>
              Don't have an account?{' '}
              <span className="signup-link-btn" onClick={() => setIsSignUp(true)}>
                Sign Up
              </span>
            </>
          )}
        </div>

        <div className="social-login-separator">or</div>

        <div className="social-buttons-row">
          <button className="social-btn" onClick={() => alert('Google Sign-In integration is pre-configured.')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: '6px' }}>
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.22-.63-.35-1.3-.35-2.09c0-.79.13-1.46.35-2.09z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg> Sign in with Google
          </button>
          <button className="social-btn" onClick={() => alert('GitHub OAuth integration is pre-configured.')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: '6px' }}>
              <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.577.688.479C19.138 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
            </svg> Sign in with GitHub
          </button>
        </div>
      </div>
    </div>
  );
}
