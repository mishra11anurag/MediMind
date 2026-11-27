import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { BrainIcon } from './Illustrations';
import { BrandBackgroundIllustration } from './Illustrations';

const Sidebar = ({ onClose }) => {
  const { user, logout, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { path: '/dashboard', label: 'New Chat', icon: NewChatIcon },
    { path: '/analyze', label: 'Symptom Analyzer', icon: AnalyzeIcon },
    { path: '/knowledge', label: 'Knowledge Hub', icon: KnowledgeIcon },
    { path: '/medicines', label: 'Medicine Library', icon: MedicineIcon },
    { path: '/history', label: 'Chat History', icon: HistoryIcon },
    { path: '/settings', label: 'Settings', icon: SettingsIcon },
  ];

  const handleLogout = async () => {
    await logout();
  };

  return (
    <aside className="dashboard-sidebar" aria-label="Main navigation">
      {/* Background illustration */}
      <div className="sidebar-bg" aria-hidden="true">
        <BrandBackgroundIllustration />
      </div>

      {/* Gradient overlay */}
      <div className="sidebar-overlay" aria-hidden="true" />

      <header className="sidebar-header">
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <div className="sidebar-logo__icon">
              <BrainIcon size={26} strokeWidth={2} />
            </div>
            <span className="sidebar-logo__text">MediMind</span>
          </div>
          <p className="sidebar-tagline">AI-Powered Healthcare Knowledge & Decision Support</p>
        </div>
      </header>

      <nav className="sidebar-nav" role="navigation" aria-label="Main navigation">
        <div className="nav-section-title">Main</div>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            aria-current={({ isActive }) => isActive ? 'page' : undefined}
          >
            <item.icon />
            <span>{item.label}</span>
          </NavLink>
        ))}

        <div className="nav-divider" />

        <div className="nav-section-title">Account</div>
        <button
          className="nav-item"
          onClick={handleLogout}
          type="button"
        >
          <LogoutIcon />
          <span>Logout</span>
        </button>
      </nav>

      <footer className="sidebar-footer">
        <div className="sidebar-motivation">
          <div className="sidebar-motivation__icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.14-1.14a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06" />
              <path d="M12 19.5l1.5 1.5" />
            </svg>
          </div>
          <p className="sidebar-motivation__text">Your Health.<br />Our Priority.</p>
        </div>
      </footer>

      {/* Mobile overlay */}
      <div className={`sidebar-overlay ${isOpen ? 'open' : ''}`} onClick={() => { setIsOpen(false); onClose?.(); }} aria-hidden="true" />
    </aside>
  );
};

const NewChatIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    <line x1="12" y1="18" x2="12" y2="12" />
    <line x1="9" y1="15" x2="15" y2="15" />
  </svg>
);

const AnalyzeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="11" y1="8" x2="11" y2="14" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </svg>
);

const KnowledgeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </svg>
);

const MedicineIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M10.5 20.5H3a6 6 0 0 1 0-12v-2.5" />
    <path d="M16 11h6a2 2 0 0 0 0-4H9.83" />
    <path d="m2 2 20 20" />
    <path d="M21 15v2.5a2 2 0 0 1-2 2h-6" />
    <circle cx="15.5" cy="5.5" r="2.5" />
  </svg>
);

const HistoryIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const SettingsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 1 4.6 9a1.65 1.65 0 0 0 .33-1.82l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-1.82 1.51V5a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0-1.51-1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1 1.51" />
  </svg>
);

const LogoutIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

export default Sidebar;