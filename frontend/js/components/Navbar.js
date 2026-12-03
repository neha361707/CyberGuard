/**
 * CyberGuard Header & Navigation Component
 */
function Navbar({ activeTab, setActiveTab, user, onLogout, currentScore = null }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const navItems = [
    { key: 'dashboard', label: 'Dashboard', icon: 'layout-dashboard' },
    { key: 'assessment', label: 'Assessment', icon: 'clipboard-check' },
    { key: 'password', label: 'Password Checker', icon: 'shield-alert' },
    { key: 'quiz', label: 'Phishing Quiz', icon: 'target' },
    { key: 'checklist', label: 'Checklist', icon: 'check-square' },
    { key: 'recommendations', label: 'Recommendations', icon: 'lightbulb' },
    { key: 'history', label: 'History', icon: 'history' },
    { key: 'profile', label: 'Profile', icon: 'user' }
  ];

  const handleNav = (tabKey) => {
    setActiveTab(tabKey);
    setMobileOpen(false);
  };

  const getUserInitials = () => {
    if (!user || !user.name) return 'CG';
    return user.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="navbar">
      <div className="container navbar-container">
        {/* Brand */}
        <a href="#dashboard" className="brand-logo" onClick={(e) => { e.preventDefault(); handleNav('dashboard'); }}>
          <div className="brand-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <path d="m9 12 2 2 4-4"/>
            </svg>
          </div>
          <div>
            Cyber<span className="brand-text-accent">Guard</span>
          </div>
        </a>

        {/* Desktop Nav Links */}
        <nav>
          <ul className="nav-links">
            {navItems.map((item) => (
              <li key={item.key} className="nav-item">
                <button
                  type="button"
                  className={`nav-link ${activeTab === item.key ? 'active' : ''}`}
                  onClick={() => handleNav(item.key)}
                  style={{ background: 'none', border: 'none', font: 'inherit' }}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* User Badge & Logout */}
        <div className="nav-user-section">
          {currentScore !== null && currentScore !== undefined && (
            <div className="user-score-badge font-mono" title="Your Latest Cyber Hygiene Score">
              <span style={{ color: '#94a3b8', fontSize: '0.75rem' }}>SCORE:</span>
              <span style={{ color: currentScore >= 75 ? '#10b981' : (currentScore >= 50 ? '#f59e0b' : '#f43f5e') }}>
                {Math.round(currentScore)}
              </span>
            </div>
          )}

          <div
            className="user-badge-avatar"
            title={`${user?.name || 'User'} (${user?.email || ''})`}
            onClick={() => handleNav('profile')}
            style={{ cursor: 'pointer' }}
          >
            {getUserInitials()}
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onLogout}
            title="Log Out"
            style={{ padding: '0.4rem 0.65rem' }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            <span style={{ display: 'none' }} className="btn-text-desktop">Logout</span>
          </button>

          {/* Mobile hamburger */}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{ display: 'none' }}
            id="mobileNavToggle"
          >
            ☰
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mobile-nav-drawer open">
          {navItems.map((item) => (
            <a
              key={item.key}
              href={`#${item.key}`}
              className={`mobile-nav-link ${activeTab === item.key ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); handleNav(item.key); }}
            >
              {item.label}
            </a>
          ))}
          <div style={{ marginTop: '0.75rem', padding: '0 0.5rem' }}>
            <button className="btn btn-danger btn-sm" style={{ width: '100%' }} onClick={onLogout}>
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

window.Navbar = Navbar;
