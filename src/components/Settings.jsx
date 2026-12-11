import React, { useState, useEffect } from 'react';
import { User, Settings as SettingsIcon, Shield, Sliders, Cpu, Save } from 'lucide-react';

export default function Settings() {
  const [username, setUsername] = useState('admin');
  const [email, setEmail] = useState('admin@skillnex.com');
  const [editorFontSize, setEditorFontSize] = useState('14px');
  const [tabSize, setTabSize] = useState('4 Spaces');
  const [geminiKey, setGeminiKey] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchUserProfile = async () => {
    const token = localStorage.getItem('skillnex_token');
    if (!token) return;

    try {
      const res = await fetch('http://localhost:8000/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUsername(data.username);
        setEmail(data.email);
      }
    } catch (e) {
      console.warn('Backend offline, loaded local settings profile.', e);
    }
  };

  useEffect(() => {
    fetchUserProfile();
    // Retrieve custom local Gemini Key if saved
    const savedKey = localStorage.getItem('skillnex_gemini_key');
    if (savedKey) setGeminiKey(savedKey);
  }, []);

  const saveSettings = (e) => {
    e.preventDefault();
    setSuccessMsg('');

    // Save custom key locally
    if (geminiKey) {
      localStorage.setItem('skillnex_gemini_key', geminiKey);
    } else {
      localStorage.removeItem('skillnex_gemini_key');
    }

    setSuccessMsg('Settings saved successfully!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div className="page-container">
      <h2 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '6px' }}>Settings & Configurations</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '25px' }}>
        Adjust account profiles, edit compiler variables, and activate cognitive mentoring nodes.
      </p>

      {successMsg && (
        <div style={{ padding: '12px', background: 'rgba(0, 230, 118, 0.1)', border: '1px solid var(--accent-green)', color: 'var(--accent-green)', borderRadius: '8px', fontSize: '0.9rem', width: '100%', marginBottom: '10px' }}>
          {successMsg}
        </div>
      )}

      <div className="dashboard-grid">
        {/* Left: Preferences */}
        <div className="dashboard-left-col">
          <div className="panel">
            <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <User size={20} style={{ color: 'var(--accent-blue)' }} /> Account Profile Settings
            </h3>

            <form onSubmit={saveSettings} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '12px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Username</label>
                  <input
                    type="text"
                    style={{ background: 'rgba(1, 6, 18, 0.45)', border: '1px solid rgba(0, 127, 255, 0.15)', padding: '12px', borderRadius: '8px', fontSize: '0.9rem', outline: 'none' }}
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    disabled
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Email Address</label>
                  <input
                    type="email"
                    style={{ background: 'rgba(1, 6, 18, 0.45)', border: '1px solid rgba(0, 127, 255, 0.15)', padding: '12px', borderRadius: '8px', fontSize: '0.9rem', outline: 'none' }}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled
                  />
                </div>
              </div>

              <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '20px', marginTop: '10px' }}>
                <h3 className="panel-title" style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                  <Sliders size={18} style={{ color: 'var(--accent-blue)' }} /> Code Editor Preferences
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Editor Font Size</label>
                    <select
                      style={{ background: 'rgba(1, 6, 18, 0.5)', border: '1px solid rgba(0, 127, 255, 0.15)', padding: '10px', borderRadius: '6px', fontSize: '0.9rem', outline: 'none' }}
                      value={editorFontSize}
                      onChange={(e) => setEditorFontSize(e.target.value)}
                    >
                      <option value="12px">12px (Small)</option>
                      <option value="14px">14px (Medium)</option>
                      <option value="16px">16px (Large)</option>
                    </select>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Tab Sizing</label>
                    <select
                      style={{ background: 'rgba(1, 6, 18, 0.5)', border: '1px solid rgba(0, 127, 255, 0.15)', padding: '10px', borderRadius: '6px', fontSize: '0.9rem', outline: 'none' }}
                      value={tabSize}
                      onChange={(e) => setTabSize(e.target.value)}
                    >
                      <option value="2 Spaces">2 Spaces</option>
                      <option value="4 Spaces">4 Spaces</option>
                      <option value="Tab (1 Indent)">Tab (1 Indent)</option>
                    </select>
                  </div>
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '10px' }}>
                <Save size={16} /> Save Configurations
              </button>
            </form>
          </div>
        </div>

        {/* Right: API Keys Integration */}
        <div className="dashboard-right-col">
          <div className="panel" style={{ border: '1px solid rgba(0, 127, 255, 0.2)' }}>
            <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Cpu size={20} style={{ color: 'var(--accent-blue)' }} /> Cognitive Integrations
            </h3>

            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '14px', lineHeight: '1.45' }}>
              The platform contains a built-in Offline Code Analyst and Career Coach. To connect to Google's dynamic LLMs, paste your Gemini API Key here.
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Google Gemini API Key</label>
              <input
                type="password"
                className="login-input"
                style={{ padding: '10px 14px' }}
                placeholder="AI_API_KEY_SECRET..."
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
              />
            </div>
            
            <div style={{ display: 'flex', gap: '8px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              <Shield size={14} style={{ color: 'var(--accent-green)', flexShrink: 0 }} />
              <span>Keys are saved strictly inside your local browser storage memory and are never shared publicly.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
