import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Workspace from './components/Workspace';
import LearningCenter from './components/LearningCenter';
import MockTests from './components/MockTests';
import CareerPrep from './components/CareerPrep';
import Settings from './components/Settings';

import {
  LayoutDashboard,
  Code,
  GraduationCap,
  ClipboardCheck,
  Briefcase,
  Settings as SettingsIcon,
  MessageSquare,
  Bell,
  LogOut
} from 'lucide-react';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeRoute, setActiveRoute] = useState('dashboard');
  const [userProfile, setUserProfile] = useState({
    username: 'Guest User',
    email: 'guest@skillnex.com'
  });
  const [loading, setLoading] = useState(true);

  // Check auth status on launch
  const checkAuth = async () => {
    const token = localStorage.getItem('skillnex_token');
    if (!token) {
      setIsAuthenticated(false);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:8000/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        setUserProfile(data);
        setIsAuthenticated(true);
      } else {
        localStorage.removeItem('skillnex_token');
        setIsAuthenticated(false);
      }
    } catch (err) {
      console.warn('Backend server connection issue. Running in offline mockup mode.', err);
      // Let it bypass to true if token exists for local demo robustness
      setUserProfile({
        username: 'admin',
        email: 'admin@skillnex.com'
      });
      setIsAuthenticated(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('skillnex_token');
    setIsAuthenticated(false);
    setActiveRoute('dashboard');
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', width: '100vw', background: 'var(--bg-gradient)', alignItems: 'center', justifyContent: 'center' }}>
        <svg className="logo-icon-svg" viewBox="0 0 100 100" fill="none" style={{ width: '80px', height: '80px', marginBottom: '20px' }}>
          <path d="M25 35L10 50L25 65" stroke="#007fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M75 35L90 50L75 65" stroke="#007fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M40 70V30L60 70V30" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M35 50H45L48 40L51 62L54 46L56 54L59 50H65" stroke="#00e676" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>INITIALIZING SKILLNEX COGNITIVE NODES...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLoginSuccess={checkAuth} />;
  }

  // Get Page Header Title
  const getHeaderTitle = () => {
    switch (activeRoute) {
      case 'dashboard':
        return 'Your Unified Command Center';
      case 'workspace':
        return 'Workspace';
      case 'learning':
        return 'Learning Center';
      case 'tests':
        return 'Mock Tests';
      case 'career':
        return 'Career Prep';
      case 'settings':
        return 'Settings';
      default:
        return 'SkillNex Platform';
    }
  };

  return (
    <div className="app-container">
      {/* Navigation Sidebar */}
      <aside className="app-sidebar">
        <div className="sidebar-logo">
          {/* Logo Brand SVG */}
          <svg className="logo-icon-svg" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '32px', height: '32px' }}>
            <path d="M25 35L10 50L25 65" stroke="#007fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M75 35L90 50L75 65" stroke="#007fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M40 70V30L60 70V30" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M35 50H45L48 40L51 62L54 46L56 54L59 50H65" stroke="#00e676" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <span style={{ fontSize: '1.25rem', fontWeight: 700 }}>SkillNex</span>
        </div>

        <ul className="sidebar-menu">
          <li
            className={`sidebar-item ${activeRoute === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveRoute('dashboard')}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </li>

          <li
            className={`sidebar-item ${activeRoute === 'workspace' ? 'active' : ''}`}
            onClick={() => setActiveRoute('workspace')}
          >
            <Code size={18} />
            <span>My Workspace</span>
          </li>

          <li
            className={`sidebar-item ${activeRoute === 'learning' ? 'active' : ''}`}
            onClick={() => setActiveRoute('learning')}
          >
            <GraduationCap size={18} />
            <span>Learning Center</span>
          </li>

          <li
            className={`sidebar-item ${activeRoute === 'tests' ? 'active' : ''}`}
            onClick={() => setActiveRoute('tests')}
          >
            <ClipboardCheck size={18} />
            <span>Mock Tests</span>
          </li>

          <li
            className={`sidebar-item ${activeRoute === 'career' ? 'active' : ''}`}
            onClick={() => setActiveRoute('career')}
          >
            <Briefcase size={18} />
            <span>Career Prep</span>
          </li>

          <li
            className={`sidebar-item ${activeRoute === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveRoute('settings')}
          >
            <SettingsIcon size={18} />
            <span>Settings</span>
          </li>
        </ul>

        {/* Sidebar Footer with Logout & Profile details */}
        <div className="sidebar-footer">
          <div className="user-avatar-btn" style={{ width: '34px', height: '34px', fontSize: '0.85rem' }}>
            {userProfile.username.substring(0, 2).toUpperCase()}
          </div>
          <div className="user-info-brief" style={{ flexGrow: 1, overflow: 'hidden' }}>
            <span className="user-name-label" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{userProfile.username}</span>
            <span className="user-email-label" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{userProfile.email}</span>
          </div>
          <button 
            onClick={handleLogout} 
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
            title="Log Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Main Panel View Area */}
      <main className="main-content">
        <header className="content-header">
          <h1 className="header-title">{getHeaderTitle()}</h1>

          <div className="header-actions">
            {/* Inbox Clipboard Icon */}
            <button className="icon-btn" onClick={() => alert('Cognitive notes inbox is clear.')}>
              <MessageSquare size={18} />
            </button>

            {/* Notification Bell Icon */}
            <button className="icon-btn" onClick={() => alert('No new placement alerts.')}>
              <Bell size={18} />
              <span className="notification-badge" />
            </button>

            {/* Profile Avatar */}
            <div className="user-avatar-btn" onClick={() => setActiveRoute('settings')}>
              {userProfile.username.substring(0, 2).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Active Route Body Component */}
        <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', overflowY: activeRoute === 'workspace' ? 'hidden' : 'auto' }}>
          {activeRoute === 'dashboard' && <Dashboard />}
          {activeRoute === 'workspace' && <Workspace />}
          {activeRoute === 'learning' && <LearningCenter />}
          {activeRoute === 'tests' && <MockTests />}
          {activeRoute === 'career' && <CareerPrep />}
          {activeRoute === 'settings' && <Settings />}
        </div>
      </main>
    </div>
  );
}
