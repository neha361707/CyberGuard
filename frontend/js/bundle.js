// --- frontend/js/services/api.js ---
/**
 * CyberGuard REST API Client
 */
const API_BASE = '/api';

class ApiService {
  constructor() {
    this.token = localStorage.getItem('cyberguard_token') || null;
  }

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('cyberguard_token', token);
    } else {
      localStorage.removeItem('cyberguard_token');
    }
  }

  getToken() {
    return this.token;
  }

  logout() {
    this.setToken(null);
    localStorage.removeItem('cyberguard_user');
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const config = {
      ...options,
      headers
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 401 && !endpoint.includes('/auth/login')) {
          this.logout();
          window.dispatchEvent(new CustomEvent('auth:expired'));
        }
        const errorMsg = data.error || data.message || `Request failed with status ${response.status}`;
        throw new Error(errorMsg);
      }

      return data;
    } catch (err) {
      console.error(`API Error on ${endpoint}:`, err);
      throw err;
    }
  }

  // Auth
  async login(email, password) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (data.token) this.setToken(data.token);
    return data;
  }

  async register(name, email, password, confirm_password) {
    const data = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, confirm_password })
    });
    if (data.token) this.setToken(data.token);
    return data;
  }

  async getMe() {
    return this.request('/auth/me');
  }

  async updatePassword(current_password, new_password, confirm_new_password) {
    return this.request('/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ current_password, new_password, confirm_new_password })
    });
  }

  // Dashboard
  async getDashboard() {
    return this.request('/dashboard');
  }

  // Assessment
  async getAssessmentQuestions() {
    return this.request('/assessment/questions');
  }

  async submitAssessment(answers) {
    return this.request('/assessment/submit', {
      method: 'POST',
      body: JSON.stringify({ answers })
    });
  }

  async getAssessmentHistory() {
    return this.request('/assessment/history');
  }

  async getAssessmentDetail(id) {
    return this.request(`/assessment/${id}`);
  }

  // Checklist
  async getChecklist() {
    return this.request('/checklist');
  }

  async toggleChecklistItem(id, completed = undefined) {
    return this.request(`/checklist/${id}`, {
      method: 'PUT',
      body: JSON.stringify(completed !== undefined ? { completed } : {})
    });
  }

  async resetChecklist() {
    return this.request('/checklist/reset', {
      method: 'POST'
    });
  }

  // Quiz
  async getQuizQuestions() {
    return this.request('/quiz/questions');
  }

  async submitQuiz(answers) {
    return this.request('/quiz/submit', {
      method: 'POST',
      body: JSON.stringify({ answers })
    });
  }

  async getQuizHistory() {
    return this.request('/quiz/history');
  }

  // Recommendations
  async getRecommendations() {
    return this.request('/recommendations');
  }

  // Profile
  async getProfile() {
    return this.request('/profile');
  }

  async updateProfile(name) {
    return this.request('/profile', {
      method: 'PUT',
      body: JSON.stringify({ name })
    });
  }
}

window.apiClient = new ApiService();


// --- frontend/js/services/passwordChecker.js ---
/**
 * CyberGuard Local Password Strength & Entropy Evaluator
 * 100% Client-Side Engine - Zero Network Activity Guaranteed
 */
class PasswordChecker {
  static COMMON_WEAK_PATTERNS = [
    'password', '123456', '12345678', '123456789', 'admin', 'qwerty', 'welcome',
    'letmein', 'monkey', 'football', 'master', 'dragon', 'iloveyou', 'starwars',
    'shadow', 'sunshine', 'princess', 'solo', 'access', 'computer', 'trustno1',
    'cyberguard', 'secret', 'hunter2', 'pass123', 'admin123', 'root'
  ];

  static evaluate(password) {
    if (!password || typeof password !== 'string') {
      return {
        score: 0,
        level: 'EMPTY',
        tier: 0, // 0 to 4
        color: '#64748b',
        entropy: 0,
        crackTime: 'Instant',
        checks: {
          length: false,
          lengthGood: false,
          hasLower: false,
          hasUpper: false,
          hasNumber: false,
          hasSpecial: false,
          noCommonWord: true,
          noSequential: true,
          noRepeated: true
        },
        warnings: [],
        suggestions: ['Enter a password to inspect its security posture.']
      };
    }

    const length = password.length;
    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    // Calculate Character Pool Size (N)
    let poolSize = 0;
    if (hasLower) poolSize += 26;
    if (hasUpper) poolSize += 26;
    if (hasNumber) poolSize += 10;
    if (hasSpecial) poolSize += 33;

    // Calculate Shannon Entropy: E = L * log2(N)
    const entropy = poolSize > 0 ? Math.round(length * (Math.log(poolSize) / Math.log(2))) : 0;

    // Pattern Checks
    const lowerPwd = password.toLowerCase();
    const hasCommonWord = this.COMMON_WEAK_PATTERNS.some(pat => lowerPwd.includes(pat));
    const hasSequential = /1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|defg|qwer|asdf|zxcv/i.test(password);
    const hasRepeated = /(.)\1{2,}/.test(password); // 3+ identical consecutive chars

    // Base scoring criteria
    let points = 0;
    const warnings = [];
    const suggestions = [];

    // Length evaluation
    if (length < 8) {
      points += 10;
      warnings.push('Password is critically short (under 8 characters).');
      suggestions.push('Increase length to at least 12–16 characters.');
    } else if (length < 12) {
      points += 25;
      suggestions.push('Extending beyond 14 characters exponentially increases resistance to brute-forcing.');
    } else if (length < 16) {
      points += 40;
    } else {
      points += 50;
    }

    // Character diversity
    let charTypes = 0;
    if (hasLower) { points += 10; charTypes++; }
    if (hasUpper) { points += 10; charTypes++; }
    if (hasNumber) { points += 10; charTypes++; }
    if (hasSpecial) { points += 15; charTypes++; }

    // Deductions for dangerous patterns
    if (hasCommonWord) {
      points -= 35;
      warnings.push('Contains predictable dictionary words or popular patterns.');
      suggestions.push('Avoid using common words or names found in dictionaries.');
    }

    if (hasSequential) {
      points -= 20;
      warnings.push('Contains consecutive keyboard or numerical sequences (e.g. "1234", "qwerty").');
      suggestions.push('Replace sequential keys with random words or characters.');
    }

    if (hasRepeated) {
      points -= 15;
      warnings.push('Contains 3 or more repeated identical characters.');
      suggestions.push('Avoid repetitive character runs (e.g. "aaa", "999").');
    }

    if (charTypes < 3 && length < 14) {
      suggestions.push('Combine uppercase, lowercase, numbers, and symbols.');
    }

    // Clamp score
    points = Math.max(5, Math.min(100, points));

    // Determine Tier & Crack Time
    let level = 'WEAK';
    let tier = 1;
    let color = '#f43f5e'; // Rose
    let crackTime = '< 1 second';

    if (entropy < 35 || points < 40 || hasCommonWord) {
      level = 'WEAK';
      tier = 1;
      color = '#f43f5e';
      crackTime = 'Instant (under 1 second)';
    } else if (entropy < 55 || points < 65) {
      level = 'MODERATE';
      tier = 2;
      color = '#f59e0b'; // Amber
      crackTime = 'A few hours to days';
    } else if (entropy < 75 || points < 85) {
      level = 'STRONG';
      tier = 3;
      color = '#06b6d4'; // Cyan
      crackTime = 'Several months to years';
    } else {
      level = 'VERY STRONG';
      tier = 4;
      color = '#10b981'; // Emerald
      crackTime = 'Centuries (Mathematically Infeasible)';
    }

    if (suggestions.length === 0) {
      suggestions.push('Excellent password structure! Consider using a password manager for safe storage.');
    }

    return {
      score: points,
      level,
      tier,
      color,
      entropy,
      crackTime,
      checks: {
        length: length >= 8,
        lengthGood: length >= 12,
        hasLower,
        hasUpper,
        hasNumber,
        hasSpecial,
        noCommonWord: !hasCommonWord,
        noSequential: !hasSequential,
        noRepeated: !hasRepeated
      },
      warnings,
      suggestions
    };
  }

  /**
   * Generates a cryptographically strong random password or multi-word passphrase
   */
  static generateRandomPassword(length = 16, includeSpecial = true) {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789' + (includeSpecial ? '!@#$%^&*()_+-=[]{}|;:,.<>?' : '');
    const array = new Uint32Array(length);
    window.crypto.getRandomValues(array);
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars[array[i] % chars.length];
    }
    return result;
  }
}

window.PasswordChecker = PasswordChecker;


// --- frontend/js/components/ScoreGauge.js ---
/**
 * CyberGuard Circular Score Gauge Component
 */
function ScoreGauge({ score = 0, size = 190, strokeWidth = 14, showStatus = true, statusLevel = 'Moderate' }) {
  const normalizedScore = Math.max(0, Math.min(100, score || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (normalizedScore / 100) * circumference;

  let strokeColor = '#f43f5e'; // Needs Improvement (Rose)
  let statusBadgeClass = 'badge-needs-improvement';

  if (normalizedScore >= 90) {
    strokeColor = '#10b981'; // Excellent (Emerald)
    statusBadgeClass = 'badge-excellent';
  } else if (normalizedScore >= 75) {
    strokeColor = '#06b6d4'; // Good (Cyan)
    statusBadgeClass = 'badge-good';
  } else if (normalizedScore >= 50) {
    strokeColor = '#f59e0b'; // Moderate (Amber)
    statusBadgeClass = 'badge-moderate';
  }

  return (
    <div className="gauge-container" style={{ width: size, height: size }}>
      <svg className="gauge-svg" width={size} height={size}>
        <circle
          className="gauge-bg"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
        />
        <circle
          className="gauge-progress"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          stroke={strokeColor}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
        />
      </svg>
      <div className="gauge-center-text">
        <div className="gauge-score" style={{ color: strokeColor }}>
          {Math.round(normalizedScore)}
        </div>
        <div className="gauge-sub font-mono">/ 100</div>
        {showStatus && (
          <div style={{ marginTop: '0.4rem' }}>
            <span className={`badge ${statusBadgeClass}`}>
              {statusLevel || 'Calculated'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

window.ScoreGauge = ScoreGauge;


// --- frontend/js/components/CategoryBreakdown.js ---
/**
 * CyberGuard Category Scores Breakdown Component
 */
function CategoryBreakdown({ categoryScores = {}, compact = false }) {
  const categories = [
    {
      key: 'password_score',
      name: 'Password Security',
      weight: '25%',
      icon: 'key',
      color: '#06b6d4',
      score: categoryScores.password_score || 0
    },
    {
      key: 'account_score',
      name: 'Account Security',
      weight: '25%',
      icon: 'shield-check',
      color: '#3b82f6',
      score: categoryScores.account_score || 0
    },
    {
      key: 'device_score',
      name: 'Device Security',
      weight: '20%',
      icon: 'laptop',
      color: '#10b981',
      score: categoryScores.device_score || 0
    },
    {
      key: 'phishing_score',
      name: 'Phishing Awareness',
      weight: '20%',
      icon: 'mail-warning',
      color: '#f59e0b',
      score: categoryScores.phishing_score || 0
    },
    {
      key: 'browsing_score',
      name: 'Safe Browsing',
      weight: '10%',
      icon: 'globe',
      color: '#8b5cf6',
      score: categoryScores.browsing_score || 0
    }
  ];

  const getScoreColor = (val) => {
    if (val >= 85) return '#10b981';
    if (val >= 70) return '#06b6d4';
    if (val >= 50) return '#f59e0b';
    return '#f43f5e';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? '0.85rem' : '1.25rem' }}>
      {categories.map((cat) => {
        const scoreVal = Math.round(cat.score);
        const barColor = getScoreColor(scoreVal);

        return (
          <div key={cat.key} style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#f8fafc' }}>
                  {cat.name}
                </span>
                <span style={{ fontSize: '0.75rem', color: '#64748b', background: 'rgba(255,255,255,0.05)', padding: '0.15rem 0.45rem', borderRadius: '4px' }}>
                  Weight: {cat.weight}
                </span>
              </div>
              <span className="font-mono" style={{ fontWeight: 700, fontSize: '0.95rem', color: barColor }}>
                {scoreVal}%
              </span>
            </div>
            
            <div className="progress-bar-bg" style={{ height: '7px' }}>
              <div
                className="progress-bar-fill"
                style={{
                  width: `${scoreVal}%`,
                  background: barColor,
                  boxShadow: `0 0 10px ${barColor}40`
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

window.CategoryBreakdown = CategoryBreakdown;


// --- frontend/js/components/RecommendationsList.js ---
/**
 * CyberGuard Recommendations List Component
 */
function RecommendationsList({ recommendations = [], limit = null, showAction = true, onNavigateChecklist = null }) {
  const displayRecs = limit ? recommendations.slice(0, limit) : recommendations;

  if (!displayRecs || displayRecs.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem 1rem', color: '#94a3b8' }}>
        <p style={{ marginBottom: '0.5rem' }}>No active recommendations available.</p>
        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Complete your Cyber Hygiene Assessment to unlock personalized advice.</span>
      </div>
    );
  }

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'HIGH':
        return <span className="badge badge-high">High Priority</span>;
      case 'MEDIUM':
        return <span className="badge badge-medium">Medium Priority</span>;
      case 'LOW':
        return <span className="badge badge-low">Best Practice</span>;
      default:
        return <span className="badge badge-low">{priority}</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {displayRecs.map((rec, index) => (
        <div
          key={rec.id || index}
          style={{
            background: 'rgba(15, 23, 42, 0.65)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderLeft: rec.priority === 'HIGH' ? '4px solid #f43f5e' : (rec.priority === 'MEDIUM' ? '4px solid #f59e0b' : '4px solid #3b82f6'),
            borderRadius: '10px',
            padding: '1.1rem 1.25rem',
            transition: 'var(--transition)'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <h4 style={{ fontSize: '0.98rem', fontWeight: 600, color: '#f8fafc' }}>
              {rec.title}
            </h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8', background: 'rgba(255,255,255,0.06)', padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                {rec.category}
              </span>
              {getPriorityBadge(rec.priority)}
            </div>
          </div>

          <p style={{ fontSize: '0.875rem', color: '#94a3b8', marginBottom: '0.75rem', lineHeight: '1.45' }}>
            {rec.description}
          </p>

          {rec.action && (
            <div style={{ background: 'rgba(6, 182, 212, 0.06)', border: '1px solid rgba(6, 182, 212, 0.15)', borderRadius: '8px', padding: '0.65rem 0.85rem' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <span style={{ color: 'var(--cyber-cyan)', fontWeight: 700, fontSize: '0.8rem', textTransform: 'uppercase', flexShrink: 0 }}>Action:</span>
                <span style={{ fontSize: '0.85rem', color: '#e2e8f0' }}>{rec.action}</span>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

window.RecommendationsList = RecommendationsList;


// --- frontend/js/components/Navbar.js ---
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


// --- frontend/js/pages/LoginPage.js ---
/**
 * CyberGuard Login Page Component
 */
function LoginPage({ onLoginSuccess, onNavigateRegister, addToast }) {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      addToast('Please enter both email and password.', 'error');
      return;
    }

    setLoading(true);
    try {
      const data = await window.apiClient.login(email, password);
      addToast(`Welcome back, ${data.user.name}!`, 'success');
      onLoginSuccess(data.user, data.token);
    } catch (err) {
      addToast(err.message || 'Login failed. Please check your credentials.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = () => {
    setEmail('demo@cyberguard.local');
    setPassword('CyberGuard2026!');
  };

  return (
    <div style={{ minHeight: '85vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>
      <div className="card" style={{ width: '100%', maxWidth: '440px', padding: '2.5rem 2rem' }}>
        {/* Brand header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: '54px',
            height: '54px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem',
            boxShadow: '0 0 20px rgba(6, 182, 212, 0.4)'
          }}>
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              <path d="m9 12 2 2 4-4"/>
            </svg>
          </div>
          <h2 style={{ fontSize: '1.6rem', marginBottom: '0.4rem' }}>CyberGuard</h2>
          <p style={{ fontSize: '0.875rem' }}>Personal Cyber Hygiene Assessment Platform</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="loginEmail">Email Address</label>
            <input
              id="loginEmail"
              type="email"
              className="form-input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <label className="form-label" htmlFor="loginPassword" style={{ margin: 0 }}>Password</label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ background: 'none', border: 'none', color: 'var(--cyber-cyan)', fontSize: '0.8rem', cursor: 'pointer' }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input
              id="loginPassword"
              type={showPassword ? 'text' : 'password'}
              className="form-input"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
          <p style={{ fontSize: '0.875rem' }}>
            Don't have an account?{' '}
            <button
              type="button"
              onClick={onNavigateRegister}
              style={{ background: 'none', border: 'none', color: 'var(--cyber-cyan)', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
            >
              Create Account
            </button>
          </p>
        </div>

        {/* Demo Helper */}
        <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', marginBottom: '0.5rem' }}>
            First time exploring? Register above or create a local account.
          </span>
        </div>
      </div>
    </div>
  );
}

window.LoginPage = LoginPage;


// --- frontend/js/pages/RegisterPage.js ---
/**
 * CyberGuard Register Page Component
 */
function RegisterPage({ onRegisterSuccess, onNavigateLogin, addToast }) {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);

  // Live password assessment
  const pwdAnalysis = React.useMemo(() => {
    return window.PasswordChecker ? window.PasswordChecker.evaluate(password) : { score: 0, level: 'EMPTY', color: '#64748b' };
  }, [password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password || !confirmPassword) {
      addToast('Please fill in all fields.', 'error');
      return;
    }

    if (password.length < 8) {
      addToast('Password must be at least 8 characters long.', 'error');
      return;
    }

    if (password !== confirmPassword) {
      addToast('Passwords do not match.', 'error');
      return;
    }

    setLoading(true);
    try {
      const data = await window.apiClient.register(name, email, password, confirmPassword);
      addToast(`Account created! Welcome to CyberGuard, ${data.user.name}.`, 'success');
      onRegisterSuccess(data.user, data.token);
    } catch (err) {
      addToast(err.message || 'Registration failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '85vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>
      <div className="card" style={{ width: '100%', maxWidth: '480px', padding: '2.5rem 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <h2 style={{ fontSize: '1.6rem', marginBottom: '0.4rem' }}>Create Account</h2>
          <p style={{ fontSize: '0.875rem' }}>Join CyberGuard and take control of your cyber hygiene</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="regName">Full Name</label>
            <input
              id="regName"
              type="text"
              className="form-input"
              placeholder="Alex Smith"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="regEmail">Email Address</label>
            <input
              id="regEmail"
              type="email"
              className="form-input"
              placeholder="alex@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <label className="form-label" htmlFor="regPassword" style={{ margin: 0 }}>Password</label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ background: 'none', border: 'none', color: 'var(--cyber-cyan)', fontSize: '0.8rem', cursor: 'pointer' }}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <input
              id="regPassword"
              type={showPassword ? 'text' : 'password'}
              className="form-input"
              placeholder="Min. 8 characters with numbers & symbols"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {/* Live Strength Meter */}
            {password.length > 0 && (
              <div style={{ marginTop: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                  <span style={{ color: '#94a3b8' }}>Strength:</span>
                  <span className="font-mono" style={{ color: pwdAnalysis.color, fontWeight: 700 }}>
                    {pwdAnalysis.level}
                  </span>
                </div>
                <div className="progress-bar-bg" style={{ height: '5px' }}>
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${pwdAnalysis.score}%`,
                      background: pwdAnalysis.color
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="regConfirmPassword">Confirm Password</label>
            <input
              id="regConfirmPassword"
              type={showPassword ? 'text' : 'password'}
              className="form-input"
              placeholder="Re-type your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            {confirmPassword && password !== confirmPassword && (
              <span style={{ fontSize: '0.75rem', color: 'var(--cyber-rose)', marginTop: '0.25rem', display: 'block' }}>
                Passwords do not match
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Register & Start Assessment'}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
          <p style={{ fontSize: '0.875rem' }}>
            Already have an account?{' '}
            <button
              type="button"
              onClick={onNavigateLogin}
              style={{ background: 'none', border: 'none', color: 'var(--cyber-cyan)', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

window.RegisterPage = RegisterPage;


// --- frontend/js/pages/DashboardPage.js ---
/**
 * CyberGuard Main Dashboard Page Component
 */
function DashboardPage({ user, onNavigateTab, addToast }) {
  const [loading, setLoading] = React.useState(true);
  const [data, setData] = React.useState(null);

  const fetchDashboardData = React.useCallback(async () => {
    try {
      const summary = await window.apiClient.getDashboard();
      setData(summary);
    } catch (err) {
      addToast(err.message || 'Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  React.useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const handleToggleChecklist = async (itemId) => {
    try {
      await window.apiClient.toggleChecklistItem(itemId);
      fetchDashboardData();
      addToast('Checklist updated', 'info');
    } catch (err) {
      addToast(err.message || 'Failed to update checklist item', 'error');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '3rem 0', textAlign: 'center' }}>
        <p style={{ color: 'var(--cyber-cyan)', fontSize: '1.1rem' }}>Loading CyberGuard Security Hub...</p>
      </div>
    );
  }

  const hasAssessment = data?.has_completed_assessment;

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      {/* Top Welcome Banner */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '2rem',
        paddingBottom: '1.5rem',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>
            Welcome, <span style={{ color: 'var(--cyber-cyan)' }}>{user?.name || 'Guardian'}</span>
          </h1>
          <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
            {hasAssessment
              ? `Last evaluated: ${new Date(data.assessed_at).toLocaleDateString()} — Your cyber hygiene profile is active.`
              : 'Welcome to CyberGuard! Complete your first assessment to calculate your score.'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            className="btn btn-primary"
            onClick={() => onNavigateTab('assessment')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
              <path d="m9 14 2 2 4-4"/>
            </svg>
            {hasAssessment ? 'Retake Assessment' : 'Start Assessment'}
          </button>
          
          <button
            className="btn btn-secondary"
            onClick={() => onNavigateTab('password')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLineround="round">
              <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            Password Checker
          </button>
          
          <button
            className="btn btn-secondary"
            onClick={() => onNavigateTab('quiz')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <circle cx="12" cy="12" r="6"/>
              <circle cx="12" cy="12" r="2"/>
            </svg>
            Phishing Quiz
          </button>
        </div>
      </div>

      {/* First time prompt banner if no assessment */}
      {!hasAssessment && (
        <div className="card card-highlight-cyan" style={{ marginBottom: '2rem', background: 'rgba(6, 182, 212, 0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: '12px',
                background: 'rgba(6, 182, 212, 0.2)',
                color: 'var(--cyber-cyan)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/>
                  <line x1="12" y1="8" x2="12" y2="12"/>
                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
              </div>
              <div>
                <h3 style={{ fontSize: '1.15rem', color: '#f8fafc', marginBottom: '0.2rem' }}>
                  No Cyber Hygiene Assessment on Record
                </h3>
                <p style={{ fontSize: '0.875rem' }}>
                  Answer a few quick questions about your password, device, and browsing habits to discover your score and risk level.
                </p>
              </div>
            </div>
            <button className="btn btn-primary" onClick={() => onNavigateTab('assessment')}>
              Take 2-Minute Assessment
            </button>
          </div>
        </div>
      )}

      {/* Top 4 Metric Cards */}
      <div className="grid-4" style={{ marginBottom: '2rem' }}>
        {/* Score Card */}
        <div className="card card-highlight-cyan">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>Hygiene Score</span>
            <span className="badge badge-good font-mono">{data?.status_level || 'Pending'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span className="font-mono" style={{ fontSize: '2.25rem', fontWeight: 800, color: '#f8fafc' }}>
              {data?.current_score !== null ? Math.round(data.current_score) : '--'}
            </span>
            <span style={{ fontSize: '1rem', color: '#64748b', fontFamily: 'var(--font-mono)' }}>/ 100</span>
          </div>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
            {data?.current_score !== null ? 'Weighted 5-Category Index' : 'Pending Initial Test'}
          </span>
        </div>

        {/* Improvement Delta Card */}
        <div className="card card-highlight-emerald">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>Score Delta</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--cyber-emerald)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
              <polyline points="17 6 23 6 23 12"/>
            </svg>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span className="font-mono" style={{
              fontSize: '2.25rem',
              fontWeight: 800,
              color: (data?.improvement > 0) ? '#10b981' : ((data?.improvement < 0) ? '#f43f5e' : '#94a3b8')
            }}>
              {data?.improvement > 0 ? `+${data.improvement}` : (data?.improvement || '0')}
            </span>
            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>pts</span>
          </div>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
            {data?.previous_score !== null ? `Prev: ${Math.round(data.previous_score)}/100` : 'First assessment'}
          </span>
        </div>

        {/* Checklist Progress Card */}
        <div className="card card-highlight-amber" style={{ cursor: 'pointer' }} onClick={() => onNavigateTab('checklist')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>Security Checklist</span>
            <span className="badge badge-medium font-mono">{data?.checklist?.progress_percentage || 0}%</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span className="font-mono" style={{ fontSize: '2.25rem', fontWeight: 800, color: '#f8fafc' }}>
              {data?.checklist?.completed || 0}
            </span>
            <span style={{ fontSize: '1rem', color: '#64748b', fontFamily: 'var(--font-mono)' }}>/ {data?.checklist?.total || 12}</span>
          </div>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Habits verified</span>
        </div>

        {/* Phishing Quiz Score Card */}
        <div className="card card-highlight-rose" style={{ cursor: 'pointer' }} onClick={() => onNavigateTab('quiz')}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase' }}>Phishing Quiz</span>
            <span className="badge badge-low font-mono">{data?.quiz?.percentage || 0}%</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span className="font-mono" style={{ fontSize: '2.25rem', fontWeight: 800, color: '#f8fafc' }}>
              {data?.quiz?.taken ? `${data.quiz.latest_score}` : '--'}
            </span>
            <span style={{ fontSize: '1rem', color: '#64748b', fontFamily: 'var(--font-mono)' }}>/ 10</span>
          </div>
          <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
            {data?.quiz?.taken ? '10 Scenarios Tested' : 'Ready to test'}
          </span>
        </div>
      </div>

      {/* Main Section Grid: Gauge & Category breakdown + Recommendations */}
      <div className="grid-dashboard-main" style={{ marginBottom: '2rem' }}>
        {/* Left column: Score Gauge & Details */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', justifyContent: 'center' }}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '1.5rem', alignSelf: 'flex-start' }}>Overall Hygiene Index</h3>
          
          <ScoreGauge
            score={data?.current_score || 0}
            statusLevel={data?.status_level || 'Unassessed'}
            size={200}
          />

          <div style={{ marginTop: '1.5rem', width: '100%', borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Total Assessed</span>
                <span className="font-mono" style={{ fontWeight: 700, fontSize: '1.1rem', color: '#f8fafc' }}>
                  {data?.total_assessments || 0}
                </span>
              </div>
              <div style={{ borderLeft: '1px solid rgba(255, 255, 255, 0.08)' }}></div>
              <div>
                <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Category Avg</span>
                <span className="font-mono" style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--cyber-cyan)' }}>
                  {data?.current_score !== null ? `${Math.round(data.current_score)}%` : '--'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Category Breakdown */}
        <div className="card">
          <div className="card-header">
            <div className="card-title-group">
              <h3>Category-Wise Security Breakdown</h3>
            </div>
            <button className="btn btn-outline btn-sm" onClick={() => onNavigateTab('assessment')}>
              Update Scores
            </button>
          </div>

          <CategoryBreakdown categoryScores={data?.category_scores || {}} />
        </div>
      </div>

      {/* Bottom Grid: Priority Recommendations Preview & Quick Actions */}
      <div className="grid-2">
        {/* Recommendations Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-title-group">
              <h3>Priority Security Action Items</h3>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => onNavigateTab('recommendations')}>
              View All ({data?.recommendations_preview?.length || 0})
            </button>
          </div>

          <RecommendationsList
            recommendations={data?.recommendations_preview || []}
            limit={3}
            onNavigateChecklist={() => onNavigateTab('checklist')}
          />
        </div>

        {/* Security Quick Tools & Tips Card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="card-header">
              <div className="card-title-group">
                <h3>Cyber Hygiene Modules</h3>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {/* Module 1 */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1rem',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  cursor: 'pointer'
                }}
                onClick={() => onNavigateTab('password')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'rgba(6, 182, 212, 0.15)', color: '#06b6d4', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    🔑
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.95rem', color: '#f8fafc' }}>Zero-Knowledge Password Tester</h4>
                    <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Evaluate entropy and crack resistance locally in your browser.</p>
                  </div>
                </div>
                <span className="btn btn-secondary btn-sm">Open</span>
              </div>

              {/* Module 2 */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1rem',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  cursor: 'pointer'
                }}
                onClick={() => onNavigateTab('quiz')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'rgba(244, 63, 94, 0.15)', color: '#f43f5e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    🎯
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.95rem', color: '#f8fafc' }}>10-Scenario Phishing Simulator</h4>
                    <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Test your instinct against realistic social engineering scams.</p>
                  </div>
                </div>
                <span className="btn btn-secondary btn-sm">Take Quiz</span>
              </div>

              {/* Module 3 */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1rem',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  cursor: 'pointer'
                }}
                onClick={() => onNavigateTab('checklist')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    ✅
                  </div>
                  <div>
                    <h4 style={{ fontSize: '0.95rem', color: '#f8fafc' }}>Personal Security Checklist</h4>
                    <p style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Track completion of 12 critical cyber hygiene habits.</p>
                  </div>
                </div>
                <span className="btn btn-secondary btn-sm">Checklist</span>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '1.25rem', padding: '0.75rem 1rem', borderRadius: '8px', background: 'rgba(59, 130, 246, 0.08)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
            <span style={{ fontSize: '0.8rem', color: '#93c5fd' }}>
              💡 <strong>Cyber Tip:</strong> Always verify unexpected requests for money or credentials out-of-band via phone or in person.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

window.DashboardPage = DashboardPage;


// --- frontend/js/pages/AssessmentPage.js ---
/**
 * CyberGuard Cyber Hygiene Assessment Questionnaire Component
 */
function AssessmentPage({ onAssessmentComplete, onNavigateTab, addToast }) {
  const [loading, setLoading] = React.useState(true);
  const [questionsData, setQuestionsData] = React.useState(null);
  const [answers, setAnswers] = React.useState({});
  const [activeCategory, setActiveCategory] = React.useState('all');
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    async function loadQuestions() {
      try {
        const data = await window.apiClient.getAssessmentQuestions();
        setQuestionsData(data);

        // Pre-fill answers with 'sometimes' or default if empty
        const initial = {};
        data.questions.forEach((q) => {
          initial[q.id] = 'yes'; // Default to start
        });
        setAnswers(initial);
      } catch (err) {
        addToast(err.message || 'Failed to load assessment questions', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadQuestions();
  }, [addToast]);

  const handleSelectAnswer = (qId, choice) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: choice
    }));
  };

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = questionsData?.questions?.length || 21;
  const progressPct = Math.round((answeredCount / totalQuestions) * 100);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (answeredCount < totalQuestions) {
      addToast(`Please answer all ${totalQuestions} questions before submitting.`, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const result = await window.apiClient.submitAssessment(answers);
      addToast('Cyber Hygiene Assessment scored successfully!', 'success');
      onAssessmentComplete(result);
    } catch (err) {
      addToast(err.message || 'Failed to submit assessment', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '3rem 0', textAlign: 'center' }}>
        <p style={{ color: 'var(--cyber-cyan)' }}>Loading Assessment Questionnaire...</p>
      </div>
    );
  }

  const categories = questionsData?.categories || [];
  const allQuestions = questionsData?.questions || [];

  const filteredQuestions = activeCategory === 'all'
    ? allQuestions
    : allQuestions.filter(q => q.category === activeCategory);

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>
              Cyber Hygiene Assessment
            </h1>
            <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
              Evaluate your cybersecurity posture across 5 key dimensions: Passwords (25%), Accounts (25%), Devices (20%), Phishing (20%), and Safe Browsing (10%).
            </p>
          </div>

          <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '10px', padding: '0.75rem 1.25rem', textAlign: 'right' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', display: 'block' }}>Progress</span>
            <span className="font-mono" style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--cyber-cyan)' }}>
              {answeredCount} / {totalQuestions}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="progress-bar-bg" style={{ height: '6px', marginTop: '1.25rem' }}>
          <div
            className="progress-bar-fill"
            style={{ width: `${progressPct}%`, background: 'var(--cyber-cyan)' }}
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem', marginBottom: '1.75rem' }}>
        <button
          type="button"
          className={`btn btn-sm ${activeCategory === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveCategory('all')}
        >
          All Categories ({totalQuestions})
        </button>
        {categories.map(cat => (
          <button
            key={cat.key}
            type="button"
            className={`btn btn-sm ${activeCategory === cat.key ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveCategory(cat.key)}
          >
            {cat.name} ({cat.weight}%)
          </button>
        ))}
      </div>

      {/* Questions Form */}
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2.5rem' }}>
          {filteredQuestions.map((q, idx) => {
            const currentAnswer = answers[q.id] || '';

            return (
              <div
                key={q.id}
                className="card"
                style={{
                  borderLeft: currentAnswer === 'yes' ? '4px solid #10b981' : (currentAnswer === 'sometimes' ? '4px solid #f59e0b' : (currentAnswer === 'no' ? '4px solid #f43f5e' : '1px solid var(--border-color)'))
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '0.6rem' }}>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <span className="font-mono" style={{ color: 'var(--cyber-cyan)', fontWeight: 700, fontSize: '0.95rem' }}>
                      Q{allQuestions.findIndex(item => item.id === q.id) + 1}.
                    </span>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: '#f8fafc' }}>
                      {q.question}
                    </h3>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#64748b', background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.6rem', borderRadius: '4px', whiteSpace: 'nowrap' }}>
                    {q.category_name}
                  </span>
                </div>

                {q.description && (
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '1.1rem', marginLeft: '1.75rem' }}>
                    💡 <em>Context:</em> {q.description}
                  </p>
                )}

                {/* Options Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem', marginLeft: '1.75rem' }}>
                  {q.options.map((opt) => {
                    const isSelected = currentAnswer === opt.value;
                    let activeBg = 'rgba(255, 255, 255, 0.03)';
                    let borderColor = 'var(--border-color)';

                    if (isSelected) {
                      if (opt.value === 'yes') {
                        activeBg = 'rgba(16, 185, 129, 0.15)';
                        borderColor = '#10b981';
                      } else if (opt.value === 'sometimes') {
                        activeBg = 'rgba(245, 158, 11, 0.15)';
                        borderColor = '#f59e0b';
                      } else {
                        activeBg = 'rgba(244, 63, 94, 0.15)';
                        borderColor = '#f43f5e';
                      }
                    }

                    return (
                      <div
                        key={opt.value}
                        onClick={() => handleSelectAnswer(q.id, opt.value)}
                        style={{
                          background: activeBg,
                          border: `1px solid ${borderColor}`,
                          borderRadius: '8px',
                          padding: '0.85rem 1rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem',
                          transition: 'var(--transition)'
                        }}
                      >
                        <div style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '50%',
                          border: `2px solid ${isSelected ? borderColor : '#64748b'}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}>
                          {isSelected && (
                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: borderColor }} />
                          )}
                        </div>
                        <span style={{ fontSize: '0.875rem', color: isSelected ? '#f8fafc' : '#cbd5e1', fontWeight: isSelected ? 600 : 400 }}>
                          {opt.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Action bar */}
        <div style={{
          position: 'sticky',
          bottom: '1rem',
          background: 'rgba(9, 13, 26, 0.95)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '12px',
          padding: '1.25rem 1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <div>
            <span style={{ fontWeight: 600, color: '#f8fafc', fontSize: '0.95rem' }}>
              Completed: {answeredCount} of {totalQuestions} questions
            </span>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block' }}>
              All responses are securely analyzed by CyberGuard's scoring engine.
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigateTab('dashboard')}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={submitting || answeredCount < totalQuestions}
            >
              {submitting ? 'Calculating Scores...' : 'Calculate Cyber Hygiene Score'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

window.AssessmentPage = AssessmentPage;


// --- frontend/js/pages/AssessmentResultPage.js ---
/**
 * CyberGuard Assessment Result Page Component
 */
function AssessmentResultPage({ resultData, onNavigateTab }) {
  const chartCanvasRef = React.useRef(null);
  const chartInstanceRef = React.useRef(null);

  const assessment = resultData?.assessment || {};
  const breakdown = resultData?.category_breakdown || [];
  const strengths = resultData?.strengths || [];
  const weaknesses = resultData?.weaknesses || [];
  const recommendations = resultData?.recommendations || [];

  React.useEffect(() => {
    if (chartCanvasRef.current && window.Chart && breakdown.length > 0) {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }

      const ctx = chartCanvasRef.current.getContext('2d');
      const labels = breakdown.map(b => b.name);
      const data = breakdown.map(b => b.score);

      chartInstanceRef.current = new window.Chart(ctx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [{
            label: 'Category Score (%)',
            data: data,
            backgroundColor: [
              'rgba(6, 182, 212, 0.75)',
              'rgba(59, 130, 246, 0.75)',
              'rgba(16, 185, 129, 0.75)',
              'rgba(245, 158, 11, 0.75)',
              'rgba(139, 92, 246, 0.75)'
            ],
            borderColor: [
              '#06b6d4',
              '#3b82f6',
              '#10b981',
              '#f59e0b',
              '#8b5cf6'
            ],
            borderWidth: 1.5,
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              min: 0,
              max: 100,
              grid: { color: 'rgba(255, 255, 255, 0.06)' },
              ticks: { color: '#94a3b8', font: { family: 'JetBrains Mono' } }
            },
            x: {
              grid: { display: false },
              ticks: { color: '#cbd5e1', font: { size: 11 } }
            }
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0f172a',
              titleColor: '#f8fafc',
              bodyColor: '#cbd5e1',
              borderColor: 'rgba(255, 255, 255, 0.1)',
              borderWidth: 1
            }
          }
        }
      });
    }

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }
    };
  }, [breakdown]);

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      {/* Top Banner */}
      <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
        <span className="badge badge-good" style={{ marginBottom: '0.75rem' }}>
          Assessment Complete
        </span>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
          Your Cyber Hygiene Report
        </h1>
        <p style={{ maxWidth: '600px', margin: '0 auto', fontSize: '0.95rem' }}>
          Here is your comprehensive security posture evaluation based on CyberGuard's 5-pillar security index.
        </p>
      </div>

      {/* Main Score & Chart Row */}
      <div className="grid-2" style={{ marginBottom: '2rem' }}>
        {/* Score Card */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '2.5rem 1.5rem' }}>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', marginBottom: '1rem' }}>
            Overall Cyber Hygiene Score
          </span>

          <ScoreGauge
            score={assessment.overall_score || 0}
            statusLevel={assessment.status_level || 'Moderate'}
            size={220}
          />

          <div style={{ marginTop: '1.75rem', maxWidth: '380px' }}>
            <p style={{ fontSize: '0.875rem', color: '#cbd5e1' }}>
              {assessment.overall_score >= 85
                ? 'Outstanding cybersecurity habits! You demonstrate strong proactive defense measures.'
                : (assessment.overall_score >= 70
                  ? 'Good general posture, with specific opportunities to tighten authentication and backups.'
                  : 'Vulnerabilities detected. Review the high-priority recommendations below to protect your digital identity.')}
            </p>
          </div>
        </div>

        {/* Category Breakdown Chart */}
        <div className="card">
          <div className="card-header">
            <h3>Category Breakdown</h3>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Out of 100%</span>
          </div>
          <div style={{ height: '260px', width: '100%' }}>
            <canvas ref={chartCanvasRef} />
          </div>
        </div>
      </div>

      {/* Strengths & Weaknesses Grid */}
      <div className="grid-2" style={{ marginBottom: '2.5rem' }}>
        {/* Strengths */}
        <div className="card card-highlight-emerald">
          <div className="card-header">
            <div className="card-title-group">
              <span style={{ fontSize: '1.2rem' }}>🛡️</span>
              <h3>Identified Strengths</h3>
            </div>
            <span className="badge badge-excellent">{strengths.length} Areas</span>
          </div>

          {strengths.length === 0 ? (
            <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>No major strengths identified yet. Follow the action plan to build safe habits.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {strengths.map((s, idx) => (
                <div key={idx} style={{ background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.2)', padding: '0.75rem 1rem', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                    <span style={{ fontWeight: 600, color: '#10b981', fontSize: '0.9rem' }}>{s.name}</span>
                    <span className="font-mono" style={{ fontWeight: 700, fontSize: '0.85rem', color: '#10b981' }}>{s.score}%</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0 }}>{s.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Weak Areas */}
        <div className="card card-highlight-rose">
          <div className="card-header">
            <div className="card-title-group">
              <span style={{ fontSize: '1.2rem' }}>⚠️</span>
              <h3>Weak Areas & Vulnerabilities</h3>
            </div>
            <span className="badge badge-high">{weaknesses.length} Areas</span>
          </div>

          {weaknesses.length === 0 ? (
            <p style={{ fontSize: '0.875rem', color: '#94a3b8' }}>No critical vulnerabilities detected!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {weaknesses.map((w, idx) => (
                <div key={idx} style={{ background: 'rgba(244, 63, 94, 0.06)', border: '1px solid rgba(244, 63, 94, 0.2)', padding: '0.75rem 1rem', borderRadius: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                    <span style={{ fontWeight: 600, color: '#f43f5e', fontSize: '0.9rem' }}>{w.name}</span>
                    <span className="font-mono" style={{ fontWeight: 700, fontSize: '0.85rem', color: '#f43f5e' }}>{w.score}%</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0 }}>{w.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Personalized Recommendations Section */}
      <div className="card" style={{ marginBottom: '2.5rem' }}>
        <div className="card-header">
          <div className="card-title-group">
            <h3>Personalized Recommendations</h3>
          </div>
          <span style={{ fontSize: '0.85rem', color: 'var(--cyber-cyan)' }}>
            {recommendations.length} Action Items Generated
          </span>
        </div>

        <RecommendationsList recommendations={recommendations} />
      </div>

      {/* Bottom Navigation Buttons */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn btn-primary btn-lg"
          onClick={() => onNavigateTab('dashboard')}
        >
          Return to Dashboard
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-lg"
          onClick={() => onNavigateTab('checklist')}
        >
          Open Security Checklist
        </button>

        <button
          type="button"
          className="btn btn-outline btn-lg"
          onClick={() => onNavigateTab('assessment')}
        >
          Retake Assessment
        </button>
      </div>
    </div>
  );
}

window.AssessmentResultPage = AssessmentResultPage;


// --- frontend/js/pages/PasswordPage.js ---
/**
 * CyberGuard Local Zero-Knowledge Password Strength Checker Component
 */
function PasswordPage({ addToast }) {
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(true);
  const [genLength, setGenLength] = React.useState(16);
  const [genSpecial, setGenSpecial] = React.useState(true);

  // Pure local client-side evaluation
  const analysis = React.useMemo(() => {
    return window.PasswordChecker.evaluate(password);
  }, [password]);

  const handleGenerate = () => {
    const generated = window.PasswordChecker.generateRandomPassword(genLength, genSpecial);
    setPassword(generated);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(generated);
      addToast('Strong password generated and copied to clipboard!', 'success');
    } else {
      addToast('Strong password generated!', 'info');
    }
  };

  const handleCopy = () => {
    if (!password) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(password);
      addToast('Password copied to clipboard!', 'info');
    }
  };

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>
          Zero-Knowledge Password Strength Checker
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
          Evaluate password entropy, character diversity, and resistance against brute-force and dictionary attacks.
        </p>

        {/* Zero-knowledge guarantee banner */}
        <div style={{
          marginTop: '1rem',
          padding: '0.75rem 1rem',
          background: 'rgba(16, 185, 129, 0.08)',
          border: '1px solid rgba(16, 185, 129, 0.25)',
          borderRadius: '8px',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          <span style={{ fontSize: '1.2rem' }}>🔒</span>
          <span style={{ fontSize: '0.85rem', color: '#a7f3d0' }}>
            <strong>100% Client-Side Privacy:</strong> Passwords tested here are processed purely inside your browser memory. No network requests or backend logging are performed.
          </span>
        </div>
      </div>

      <div className="grid-2">
        {/* Left Column: Password Input & Live Analysis */}
        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <label className="form-label" style={{ margin: 0 }}>Enter Password to Test</label>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ background: 'none', border: 'none', color: 'var(--cyber-cyan)', fontSize: '0.8rem', cursor: 'pointer' }}
                  >
                    {showPassword ? 'Mask' : 'Reveal'}
                  </button>
                  {password && (
                    <button
                      type="button"
                      onClick={handleCopy}
                      style={{ background: 'none', border: 'none', color: '#cbd5e1', fontSize: '0.8rem', cursor: 'pointer' }}
                    >
                      Copy
                    </button>
                  )}
                </div>
              </div>

              <input
                type={showPassword ? 'text' : 'password'}
                className="form-input font-mono"
                style={{ fontSize: '1.1rem', letterSpacing: '0.05em' }}
                placeholder="Type or paste any password..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
            </div>

            {/* Strength Level & Progress Meter */}
            <div style={{ marginTop: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Overall Strength:</span>
                <span className="font-mono" style={{ fontWeight: 800, fontSize: '1.1rem', color: analysis.color }}>
                  {analysis.level} ({analysis.score}/100)
                </span>
              </div>

              {/* 4 Segment Meter */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', height: '8px' }}>
                {[1, 2, 3, 4].map((seg) => (
                  <div
                    key={seg}
                    style={{
                      background: seg <= analysis.tier ? analysis.color : '#1e293b',
                      borderRadius: '4px',
                      transition: 'all 0.3s ease',
                      boxShadow: seg <= analysis.tier ? `0 0 8px ${analysis.color}60` : 'none'
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Metric Badges */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem', marginTop: '1.5rem', textAlign: 'center' }}>
              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Length</span>
                <span className="font-mono" style={{ fontWeight: 700, fontSize: '1.1rem', color: '#f8fafc' }}>
                  {password.length} chars
                </span>
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Entropy</span>
                <span className="font-mono" style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--cyber-cyan)' }}>
                  {analysis.entropy} bits
                </span>
              </div>

              <div style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Crack Time</span>
                <span className="font-mono" style={{ fontWeight: 600, fontSize: '0.85rem', color: analysis.color }}>
                  {analysis.crackTime}
                </span>
              </div>
            </div>
          </div>

          {/* Generator Card */}
          <div className="card">
            <div className="card-header">
              <div className="card-title-group">
                <span style={{ fontSize: '1.1rem' }}>⚡</span>
                <h3>Secure Password Generator</h3>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', marginBottom: '0.35rem' }}>
                  Length: <span className="font-mono" style={{ color: 'var(--cyber-cyan)', fontWeight: 700 }}>{genLength}</span> chars
                </label>
                <input
                  type="range"
                  min="8"
                  max="32"
                  value={genLength}
                  onChange={(e) => setGenLength(parseInt(e.target.value))}
                  style={{ width: '100%', accentColor: 'var(--cyber-cyan)' }}
                />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#cbd5e1', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={genSpecial}
                  onChange={(e) => setGenSpecial(e.target.checked)}
                />
                Special Symbols
              </label>
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={handleGenerate}
            >
              Generate Strong Password & Copy
            </button>
          </div>
        </div>

        {/* Right Column: Requirements Checklist & Educational Advice */}
        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Security Rule Checklist</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {[
                { label: 'Minimum 8 Characters (Base requirement)', met: analysis.checks.length },
                { label: 'Recommended 12+ Characters (High entropy)', met: analysis.checks.lengthGood },
                { label: 'Contains Lowercase Letters (a-z)', met: analysis.checks.hasLower },
                { label: 'Contains Uppercase Letters (A-Z)', met: analysis.checks.hasUpper },
                { label: 'Contains Numbers (0-9)', met: analysis.checks.hasNumber },
                { label: 'Contains Special Symbols (!@#$%)', met: analysis.checks.hasSpecial },
                { label: 'No Predictable Common Words / Dictionary Patterns', met: analysis.checks.noCommonWord },
                { label: 'No Keyboard Sequences (e.g. "1234", "qwerty")', met: analysis.checks.noSequential },
                { label: 'No Repeated Consecutive Characters', met: analysis.checks.noRepeated }
              ].map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '6px',
                    background: item.met ? 'rgba(16, 185, 129, 0.06)' : 'rgba(255, 255, 255, 0.02)',
                    border: `1px solid ${item.met ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.05)'}`
                  }}
                >
                  <span style={{ color: item.met ? '#10b981' : '#64748b', fontWeight: 700 }}>
                    {item.met ? '✓' : '○'}
                  </span>
                  <span style={{ fontSize: '0.85rem', color: item.met ? '#e2e8f0' : '#94a3b8' }}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Educational Feedback */}
          <div className="card card-highlight-cyan">
            <h3 style={{ fontSize: '1.05rem', marginBottom: '0.75rem' }}>Educational Feedback & Tips</h3>

            {analysis.warnings.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--cyber-rose)', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '0.35rem' }}>
                  Identified Weaknesses:
                </span>
                <ul style={{ paddingLeft: '1.25rem', fontSize: '0.85rem', color: '#fca5a5' }}>
                  {analysis.warnings.map((w, i) => (
                    <li key={i} style={{ marginBottom: '0.25rem' }}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <span style={{ fontSize: '0.8rem', color: 'var(--cyber-cyan)', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '0.35rem' }}>
                Actionable Advice:
              </span>
              <ul style={{ paddingLeft: '1.25rem', fontSize: '0.85rem', color: '#cbd5e1' }}>
                {analysis.suggestions.map((s, i) => (
                  <li key={i} style={{ marginBottom: '0.25rem' }}>{s}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

window.PasswordPage = PasswordPage;


// --- frontend/js/pages/QuizPage.js ---
/**
 * CyberGuard Phishing Awareness Quiz Component
 */
function QuizPage({ addToast, onNavigateTab }) {
  const [loading, setLoading] = React.useState(true);
  const [questions, setQuestions] = React.useState([]);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [userAnswers, setUserAnswers] = React.useState({});
  const [selectedOption, setSelectedOption] = React.useState(null);
  const [quizFinished, setQuizFinished] = React.useState(false);
  const [submissionResult, setSubmissionResult] = React.useState(null);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    async function loadQuiz() {
      try {
        const data = await window.apiClient.getQuizQuestions();
        setQuestions(data.questions || []);
      } catch (err) {
        addToast(err.message || 'Failed to load quiz questions', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadQuiz();
  }, [addToast]);

  const currentQ = questions[currentIndex];
  const totalQ = questions.length;

  const handleSelect = (idx) => {
    setSelectedOption(idx);
    setUserAnswers(prev => ({
      ...prev,
      [currentQ.id]: idx
    }));
  };

  const handleNext = () => {
    if (currentIndex < totalQ - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(userAnswers[questions[currentIndex + 1]?.id] ?? null);
    } else {
      finishQuiz();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setSelectedOption(userAnswers[questions[currentIndex - 1]?.id] ?? null);
    }
  };

  const finishQuiz = async () => {
    setSubmitting(true);
    try {
      const res = await window.apiClient.submitQuiz(userAnswers);
      setSubmissionResult(res);
      setQuizFinished(true);
      addToast(`Quiz complete! You scored ${res.result.score}/${res.result.total_questions}`, 'success');
    } catch (err) {
      addToast(err.message || 'Failed to submit quiz', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestart = () => {
    setUserAnswers({});
    setSelectedOption(null);
    setCurrentIndex(0);
    setQuizFinished(false);
    setSubmissionResult(null);
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '3rem 0', textAlign: 'center' }}>
        <p style={{ color: 'var(--cyber-cyan)' }}>Loading Phishing Scenarios...</p>
      </div>
    );
  }

  // Finished Summary View
  if (quizFinished && submissionResult) {
    const res = submissionResult.result;
    const feedbackList = submissionResult.feedback || [];

    return (
      <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
        {/* Results Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span className="badge badge-good" style={{ marginBottom: '0.75rem' }}>
            Quiz Completed
          </span>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
            Phishing Awareness Assessment
          </h1>
          <p style={{ fontSize: '0.95rem', color: '#94a3b8' }}>
            {submissionResult.recommendation}
          </p>
        </div>

        {/* Score Card */}
        <div className="card" style={{ maxWidth: '600px', margin: '0 auto 2.5rem', textAlign: 'center', padding: '2.5rem 1.5rem' }}>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8', textTransform: 'uppercase', display: 'block', marginBottom: '0.75rem' }}>
            Total Phishing Detection Score
          </span>

          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <span className="font-mono" style={{ fontSize: '3.5rem', fontWeight: 800, color: res.percentage >= 80 ? '#10b981' : (res.percentage >= 60 ? '#f59e0b' : '#f43f5e') }}>
              {res.score}
            </span>
            <span style={{ fontSize: '1.5rem', color: '#64748b', fontFamily: 'var(--font-mono)' }}>/ {res.total_questions}</span>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <span className="badge badge-good" style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem' }}>
              {submissionResult.performance} ({res.percentage}%)
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={handleRestart}>
              Retake Phishing Quiz
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigateTab('dashboard')}>
              Back to Dashboard
            </button>
          </div>
        </div>

        {/* Detailed Scenario Breakdown */}
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem' }}>Scenario Breakdown & Explanations</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {feedbackList.map((item, idx) => (
              <div
                key={item.question_id}
                className="card"
                style={{
                  borderLeft: item.is_correct ? '4px solid #10b981' : '4px solid #f43f5e',
                  padding: '1.25rem 1.5rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 700, color: '#f8fafc', fontSize: '1rem' }}>
                    #{idx + 1}: {item.title}
                  </span>
                  <span className={`badge ${item.is_correct ? 'badge-excellent' : 'badge-needs-improvement'}`}>
                    {item.is_correct ? 'Correct Choice' : 'Vulnerable Action'}
                  </span>
                </div>

                <p style={{ fontSize: '0.875rem', color: '#cbd5e1', marginBottom: '0.75rem', fontStyle: 'italic' }}>
                  "{item.scenario}"
                </p>

                {/* Explanation */}
                <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', fontWeight: 600, marginBottom: '0.2rem' }}>
                    Technical Breakdown:
                  </span>
                  <p style={{ fontSize: '0.85rem', color: '#e2e8f0', margin: 0 }}>
                    {item.explanation}
                  </p>
                </div>

                {/* Security tip */}
                <div style={{ background: 'rgba(6, 182, 212, 0.06)', border: '1px solid rgba(6, 182, 212, 0.2)', borderRadius: '8px', padding: '0.65rem 0.85rem' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--cyber-cyan)', fontWeight: 700 }}>
                    🛡️ Security Rule: {item.security_tip}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Active Quiz View
  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem', maxWidth: '800px' }}>
      {/* Quiz Header & Stepper */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--cyber-cyan)', fontWeight: 700, textTransform: 'uppercase' }}>
              Phishing Simulation #{currentIndex + 1} of {totalQ}
            </span>
            <h2 style={{ fontSize: '1.5rem', marginTop: '0.2rem' }}>
              {currentQ.title}
            </h2>
          </div>
          <span className="font-mono badge badge-good" style={{ fontSize: '0.85rem' }}>
            {Math.round(((currentIndex + 1) / totalQ) * 100)}%
          </span>
        </div>

        <div className="progress-bar-bg" style={{ height: '6px' }}>
          <div
            className="progress-bar-fill"
            style={{ width: `${((currentIndex + 1) / totalQ) * 100}%`, background: 'var(--cyber-cyan)' }}
          />
        </div>
      </div>

      {/* Scenario Card */}
      <div className="card card-highlight-rose" style={{ marginBottom: '1.75rem', padding: '1.75rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'rgba(244, 63, 94, 0.15)', color: '#f43f5e', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            ⚠️
          </div>
          <h3 style={{ fontSize: '1.05rem', color: '#f8fafc' }}>
            Incident Scenario:
          </h3>
        </div>

        <div style={{ background: 'rgba(0, 0, 0, 0.3)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '8px', padding: '1.25rem', marginBottom: '0.5rem' }}>
          <p style={{ fontSize: '0.95rem', color: '#e2e8f0', lineHeight: '1.6', margin: 0 }}>
            {currentQ.scenario}
          </p>
        </div>
        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
          * Safe, fictional simulation for educational awareness.
        </span>
      </div>

      {/* Multiple Choice Options */}
      <div style={{ marginBottom: '2rem' }}>
        <h4 style={{ fontSize: '0.95rem', color: '#cbd5e1', marginBottom: '0.85rem' }}>
          What is the most secure response?
        </h4>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {currentQ.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;

            return (
              <div
                key={idx}
                className={`quiz-option-card ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelect(idx)}
              >
                <div style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  border: `2px solid ${isSelected ? 'var(--cyber-cyan)' : '#64748b'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: isSelected ? 'var(--cyber-cyan)' : '#94a3b8',
                  flexShrink: 0
                }}>
                  {String.fromCharCode(65 + idx)}
                </div>
                <span style={{ fontSize: '0.92rem', color: isSelected ? '#f8fafc' : '#cbd5e1' }}>
                  {opt}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Navigation Buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handlePrev}
          disabled={currentIndex === 0}
        >
          Previous
        </button>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleNext}
            disabled={selectedOption === null || submitting}
          >
            {currentIndex === totalQ - 1 ? (submitting ? 'Submitting...' : 'Submit & Review') : 'Next Scenario →'}
          </button>
        </div>
      </div>
    </div>
  );
}

window.QuizPage = QuizPage;


// --- frontend/js/pages/ChecklistPage.js ---
/**
 * CyberGuard Interactive Security Checklist Component
 */
function ChecklistPage({ addToast }) {
  const [loading, setLoading] = React.useState(true);
  const [checklistData, setChecklistData] = React.useState(null);
  const [activeCategory, setActiveCategory] = React.useState('all');

  const fetchChecklist = React.useCallback(async () => {
    try {
      const data = await window.apiClient.getChecklist();
      setChecklistData(data);
    } catch (err) {
      addToast(err.message || 'Failed to load security checklist', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  React.useEffect(() => {
    fetchChecklist();
  }, [fetchChecklist]);

  const handleToggle = async (itemId) => {
    try {
      const updated = await window.apiClient.toggleChecklistItem(itemId);
      setChecklistData(prev => ({
        ...prev,
        completed_count: updated.completed_count,
        progress_percentage: updated.progress_percentage,
        items: prev.items.map(item => item.id === itemId ? updated.item : item)
      }));
    } catch (err) {
      addToast(err.message || 'Failed to update item state', 'error');
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Are you sure you want to reset all checklist items to incomplete?')) return;
    try {
      const res = await window.apiClient.resetChecklist();
      setChecklistData(res);
      addToast('Checklist reset to defaults', 'info');
    } catch (err) {
      addToast(err.message || 'Failed to reset checklist', 'error');
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '3rem 0', textAlign: 'center' }}>
        <p style={{ color: 'var(--cyber-cyan)' }}>Loading Security Checklist...</p>
      </div>
    );
  }

  const items = checklistData?.items || [];
  const completedCount = checklistData?.completed_count || 0;
  const totalCount = checklistData?.total_items || items.length;
  const progressPct = checklistData?.progress_percentage || 0;

  // Categories extracted from items
  const categories = ['all', ...new Set(items.map(i => i.category))];

  const filteredItems = activeCategory === 'all'
    ? items
    : items.filter(i => i.category === activeCategory);

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>
              Personal Cyber Hygiene Checklist
            </h1>
            <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
              Maintain 12 foundational security habits to defend your personal devices, accounts, and communications.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '10px', padding: '0.75rem 1.25rem', textAlign: 'right' }}>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', display: 'block' }}>Completed</span>
              <span className="font-mono" style={{ fontSize: '1.25rem', fontWeight: 800, color: progressPct === 100 ? '#10b981' : 'var(--cyber-cyan)' }}>
                {completedCount} / {totalCount} ({progressPct}%)
              </span>
            </div>

            <button className="btn btn-secondary btn-sm" onClick={handleReset} title="Reset all checkboxes">
              Reset
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="progress-bar-bg" style={{ height: '8px', marginTop: '1.25rem' }}>
          <div
            className="progress-bar-fill"
            style={{
              width: `${progressPct}%`,
              background: progressPct >= 80 ? '#10b981' : (progressPct >= 50 ? 'var(--cyber-cyan)' : '#f59e0b')
            }}
          />
        </div>
      </div>

      {/* Category filter pills */}
      <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem', marginBottom: '1.5rem' }}>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            className={`btn btn-sm ${activeCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveCategory(cat)}
            style={{ textTransform: cat === 'all' ? 'capitalize' : 'none' }}
          >
            {cat === 'all' ? 'All Habits' : cat}
          </button>
        ))}
      </div>

      {/* Checklist list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className={`checklist-item ${item.completed ? 'completed' : ''}`}
            onClick={() => handleToggle(item.id)}
          >
            <div className="checklist-checkbox">
              {item.completed && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              )}
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <h3 style={{
                  fontSize: '1rem',
                  fontWeight: 600,
                  color: item.completed ? '#e2e8f0' : '#f8fafc',
                  textDecoration: item.completed ? 'line-through' : 'none'
                }}>
                  {item.title}
                </h3>
                <span style={{ fontSize: '0.75rem', color: '#64748b', background: 'rgba(255,255,255,0.05)', padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                  {item.category}
                </span>
              </div>

              <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: 0, lineHeight: '1.45' }}>
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

window.ChecklistPage = ChecklistPage;


// --- frontend/js/pages/RecommendationsPage.js ---
/**
 * CyberGuard Personalized Recommendations Page Component
 */
function RecommendationsPage({ onNavigateTab, addToast }) {
  const [loading, setLoading] = React.useState(true);
  const [data, setData] = React.useState(null);
  const [filterPriority, setFilterPriority] = React.useState('ALL');

  React.useEffect(() => {
    async function loadRecs() {
      try {
        const res = await window.apiClient.getRecommendations();
        setData(res);
      } catch (err) {
        addToast(err.message || 'Failed to load recommendations', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadRecs();
  }, [addToast]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '3rem 0', textAlign: 'center' }}>
        <p style={{ color: 'var(--cyber-cyan)' }}>Generating Security Recommendations...</p>
      </div>
    );
  }

  if (!data?.has_assessment) {
    return (
      <div className="container" style={{ padding: '3rem 1.5rem', textAlign: 'center', maxWidth: '600px' }}>
        <div className="card card-highlight-cyan" style={{ padding: '3rem 2rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>💡</div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>No Assessment Record Found</h2>
          <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '1.5rem' }}>
            Complete your first Cyber Hygiene Assessment to generate tailored, prioritized recommendations for your accounts and devices.
          </p>
          <button className="btn btn-primary" onClick={() => onNavigateTab('assessment')}>
            Start Assessment Now
          </button>
        </div>
      </div>
    );
  }

  const allRecs = data.recommendations || [];
  const filteredRecs = filterPriority === 'ALL'
    ? allRecs
    : allRecs.filter(r => r.priority === filterPriority);

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>
          Personalized Security Action Plan
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
          Dynamic recommendations generated by analyzing vulnerabilities from your latest assessment (Score: {Math.round(data.overall_score)}/100).
        </p>
      </div>

      {/* Metric summary */}
      <div className="grid-4" style={{ marginBottom: '1.75rem' }}>
        <div className="card" style={{ padding: '1rem 1.25rem', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Total Action Items</span>
          <span className="font-mono" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f8fafc' }}>
            {data.total_recommendations}
          </span>
        </div>

        <div className="card card-highlight-rose" style={{ padding: '1rem 1.25rem', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>High Priority</span>
          <span className="font-mono" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f43f5e' }}>
            {data.high_priority_count}
          </span>
        </div>

        <div className="card card-highlight-amber" style={{ padding: '1rem 1.25rem', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Medium Priority</span>
          <span className="font-mono" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#f59e0b' }}>
            {data.medium_priority_count}
          </span>
        </div>

        <div className="card card-highlight-cyan" style={{ padding: '1rem 1.25rem', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Best Practices</span>
          <span className="font-mono" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#06b6d4' }}>
            {data.low_priority_count}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map(p => (
          <button
            key={p}
            type="button"
            className={`btn btn-sm ${filterPriority === p ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFilterPriority(p)}
          >
            {p === 'ALL' ? `All Items (${allRecs.length})` : (p === 'HIGH' ? `High (${data.high_priority_count})` : (p === 'MEDIUM' ? `Medium (${data.medium_priority_count})` : `Best Practice (${data.low_priority_count})`))}
          </button>
        ))}
      </div>

      {/* Recommendations List */}
      <div className="card">
        <RecommendationsList
          recommendations={filteredRecs}
          onNavigateChecklist={() => onNavigateTab('checklist')}
        />
      </div>
    </div>
  );
}

window.RecommendationsPage = RecommendationsPage;


// --- frontend/js/pages/HistoryPage.js ---
/**
 * CyberGuard Assessment History & Score Trend Component
 */
function HistoryPage({ onNavigateTab, addToast }) {
  const [loading, setLoading] = React.useState(true);
  const [historyData, setHistoryData] = React.useState(null);
  const [selectedAssessment, setSelectedAssessment] = React.useState(null);
  const chartCanvasRef = React.useRef(null);
  const chartInstanceRef = React.useRef(null);

  React.useEffect(() => {
    async function loadHistory() {
      try {
        const data = await window.apiClient.getAssessmentHistory();
        setHistoryData(data);
      } catch (err) {
        addToast(err.message || 'Failed to load assessment history', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, [addToast]);

  // Render Line Chart
  React.useEffect(() => {
    if (chartCanvasRef.current && window.Chart && historyData?.history?.length > 0) {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }

      const ctx = chartCanvasRef.current.getContext('2d');
      const assessments = historyData.history;
      const labels = assessments.map((a, i) => `Attempt #${i + 1} (${new Date(a.created_at).toLocaleDateString()})`);
      const scores = assessments.map(a => a.overall_score);

      chartInstanceRef.current = new window.Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: 'Cyber Hygiene Score',
            data: scores,
            borderColor: '#06b6d4',
            backgroundColor: 'rgba(6, 182, 212, 0.15)',
            borderWidth: 3,
            pointBackgroundColor: '#06b6d4',
            pointBorderColor: '#ffffff',
            pointBorderWidth: 2,
            pointRadius: 5,
            pointHoverRadius: 7,
            fill: true,
            tension: 0.35
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              min: 0,
              max: 100,
              grid: { color: 'rgba(255, 255, 255, 0.06)' },
              ticks: { color: '#94a3b8', font: { family: 'JetBrains Mono' } }
            },
            x: {
              grid: { color: 'rgba(255, 255, 255, 0.03)' },
              ticks: { color: '#cbd5e1' }
            }
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0f172a',
              titleColor: '#f8fafc',
              bodyColor: '#cbd5e1',
              borderColor: 'rgba(255, 255, 255, 0.1)',
              borderWidth: 1
            }
          }
        }
      });
    }

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }
    };
  }, [historyData]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '3rem 0', textAlign: 'center' }}>
        <p style={{ color: 'var(--cyber-cyan)' }}>Loading Assessment History...</p>
      </div>
    );
  }

  const assessments = historyData?.history || [];

  if (assessments.length === 0) {
    return (
      <div className="container" style={{ padding: '3rem 1.5rem', textAlign: 'center', maxWidth: '600px' }}>
        <div className="card card-highlight-cyan" style={{ padding: '3rem 2rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📈</div>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>No Assessment History Yet</h2>
          <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '1.5rem' }}>
            Take your first assessment to begin tracking your cyber hygiene score improvement over time.
          </p>
          <button className="btn btn-primary" onClick={() => onNavigateTab('assessment')}>
            Start Assessment Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>
          Score Improvement & Evaluation History
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
          Track your personal security posture progression across past CyberGuard assessments.
        </p>
      </div>

      {/* Stats row */}
      <div className="grid-4" style={{ marginBottom: '2rem' }}>
        <div className="card card-highlight-cyan" style={{ padding: '1.25rem', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Current Score</span>
          <span className="font-mono" style={{ fontSize: '2rem', fontWeight: 800, color: '#f8fafc' }}>
            {Math.round(historyData.current_score)}
          </span>
          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Latest evaluation</span>
        </div>

        <div className="card card-highlight-emerald" style={{ padding: '1.25rem', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Best Score</span>
          <span className="font-mono" style={{ fontSize: '2rem', fontWeight: 800, color: '#10b981' }}>
            {Math.round(historyData.best_score)}
          </span>
          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>All-time high</span>
        </div>

        <div className="card card-highlight-amber" style={{ padding: '1.25rem', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Improvement</span>
          <span className="font-mono" style={{
            fontSize: '2rem',
            fontWeight: 800,
            color: historyData.improvement > 0 ? '#10b981' : (historyData.improvement < 0 ? '#f43f5e' : '#94a3b8')
          }}>
            {historyData.improvement > 0 ? `+${historyData.improvement}` : (historyData.improvement || '0')}
          </span>
          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>vs previous attempt</span>
        </div>

        <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Total Attempts</span>
          <span className="font-mono" style={{ fontSize: '2rem', fontWeight: 800, color: '#f8fafc' }}>
            {historyData.total_assessments}
          </span>
          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Assessments completed</span>
        </div>
      </div>

      {/* Interactive Trend Chart */}
      <div className="card" style={{ marginBottom: '2.5rem', padding: '1.75rem' }}>
        <div className="card-header">
          <h3>Cyber Hygiene Score Trend Over Time</h3>
          <span className="badge badge-good font-mono">{assessments.length} Data Points</span>
        </div>
        <div style={{ height: '300px', width: '100%' }}>
          <canvas ref={chartCanvasRef} />
        </div>
      </div>

      {/* History Log Table */}
      <div className="card">
        <div className="card-header">
          <h3>Assessment History Log</h3>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', color: '#94a3b8', fontSize: '0.8rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '0.75rem 1rem' }}>#</th>
                <th style={{ padding: '0.75rem 1rem' }}>Date & Time</th>
                <th style={{ padding: '0.75rem 1rem' }}>Overall Score</th>
                <th style={{ padding: '0.75rem 1rem' }}>Status Level</th>
                <th style={{ padding: '0.75rem 1rem' }}>Category Breakdown (P / A / D / Ph / B)</th>
              </tr>
            </thead>
            <tbody>
              {assessments.slice().reverse().map((a, idx) => (
                <tr
                  key={a.id}
                  style={{
                    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                    background: idx % 2 === 0 ? 'rgba(255, 255, 255, 0.01)' : 'transparent'
                  }}
                >
                  <td className="font-mono" style={{ padding: '1rem', color: '#64748b' }}>
                    {assessments.length - idx}
                  </td>
                  <td style={{ padding: '1rem', color: '#cbd5e1' }}>
                    {new Date(a.created_at).toLocaleString()}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span className="font-mono" style={{ fontWeight: 800, fontSize: '1.05rem', color: a.overall_score >= 75 ? '#10b981' : (a.overall_score >= 50 ? '#f59e0b' : '#f43f5e') }}>
                      {Math.round(a.overall_score)}/100
                    </span>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span className="badge badge-good">
                      {a.status_level}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', color: '#94a3b8' }} className="font-mono">
                    <span title="Password">{Math.round(a.password_score)}%</span> /{' '}
                    <span title="Account">{Math.round(a.account_score)}%</span> /{' '}
                    <span title="Device">{Math.round(a.device_score)}%</span> /{' '}
                    <span title="Phishing">{Math.round(a.phishing_score)}%</span> /{' '}
                    <span title="Browsing">{Math.round(a.browsing_score)}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

window.HistoryPage = HistoryPage;


// --- frontend/js/pages/ProfilePage.js ---
/**
 * CyberGuard User Profile & Account Settings Component
 */
function ProfilePage({ user, onUserUpdated, onLogout, addToast }) {
  const [loading, setLoading] = React.useState(true);
  const [profileData, setProfileData] = React.useState(null);
  
  // Name update form
  const [name, setName] = React.useState(user?.name || '');
  const [savingName, setSavingName] = React.useState(false);

  // Password change form
  const [currentPassword, setCurrentPassword] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmNewPassword, setConfirmNewPassword] = React.useState('');
  const [updatingPassword, setUpdatingPassword] = React.useState(false);

  const fetchProfile = React.useCallback(async () => {
    try {
      const data = await window.apiClient.getProfile();
      setProfileData(data);
      setName(data.user.name);
    } catch (err) {
      addToast(err.message || 'Failed to load profile', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  React.useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleUpdateName = async (e) => {
    e.preventDefault();
    if (!name || name.trim().length < 2) {
      addToast('Name must be at least 2 characters long.', 'error');
      return;
    }

    setSavingName(true);
    try {
      const res = await window.apiClient.updateProfile(name.trim());
      addToast('Profile name updated successfully!', 'success');
      onUserUpdated(res.user);
    } catch (err) {
      addToast(err.message || 'Failed to update name', 'error');
    } finally {
      setSavingName(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      addToast('Please fill in all password fields.', 'error');
      return;
    }

    if (newPassword.length < 8) {
      addToast('New password must be at least 8 characters long.', 'error');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      addToast('New passwords do not match.', 'error');
      return;
    }

    setUpdatingPassword(true);
    try {
      await window.apiClient.updatePassword(currentPassword, newPassword, confirmNewPassword);
      addToast('Password updated securely!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      addToast(err.message || 'Failed to update password', 'error');
    } finally {
      setUpdatingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '3rem 0', textAlign: 'center' }}>
        <p style={{ color: 'var(--cyber-cyan)' }}>Loading Profile Information...</p>
      </div>
    );
  }

  const stats = profileData?.stats || {};
  const userData = profileData?.user || user || {};

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem', maxWidth: '900px' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>
          User Profile & Security Settings
        </h1>
        <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
          Manage your account credentials and view your cumulative cybersecurity posture records.
        </p>
      </div>

      {/* Account Overview Card */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{
            width: '68px',
            height: '68px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.75rem',
            fontWeight: 800,
            color: '#fff',
            boxShadow: '0 0 15px rgba(6, 182, 212, 0.3)'
          }}>
            {userData.name ? userData.name[0].toUpperCase() : 'U'}
          </div>

          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '1.4rem', color: '#f8fafc', marginBottom: '0.2rem' }}>
              {userData.name}
            </h2>
            <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '0.2rem' }}>
              {userData.email}
            </p>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              Member since: {userData.created_at ? new Date(userData.created_at).toLocaleDateString() : 'Active Member'}
            </span>
          </div>

          <div>
            <span className="badge badge-good" style={{ fontSize: '0.85rem' }}>
              Status: {stats.status_level || 'Active'}
            </span>
          </div>
        </div>
      </div>

      {/* Aggregate Stats Metrics Grid */}
      <div className="grid-3" style={{ marginBottom: '2rem' }}>
        <div className="card card-highlight-cyan" style={{ padding: '1.25rem', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Cyber Hygiene Score</span>
          <span className="font-mono" style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--cyber-cyan)' }}>
            {stats.current_cyber_score !== null ? `${Math.round(stats.current_cyber_score)}/100` : '--'}
          </span>
          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{stats.assessments_completed} assessments taken</span>
        </div>

        <div className="card card-highlight-emerald" style={{ padding: '1.25rem', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Security Checklist</span>
          <span className="font-mono" style={{ fontSize: '2rem', fontWeight: 800, color: '#10b981' }}>
            {stats.checklist_completed} / {stats.checklist_total}
          </span>
          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{stats.checklist_percentage}% completed</span>
        </div>

        <div className="card card-highlight-rose" style={{ padding: '1.25rem', textAlign: 'center' }}>
          <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', textTransform: 'uppercase' }}>Phishing Quiz Record</span>
          <span className="font-mono" style={{ fontSize: '2rem', fontWeight: 800, color: '#f43f5e' }}>
            {stats.best_quiz_score} / 10
          </span>
          <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{stats.quizzes_completed} quizzes taken</span>
        </div>
      </div>

      {/* Profile Name & Password Update Row */}
      <div className="grid-2" style={{ marginBottom: '2rem' }}>
        {/* Name Form */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>Personal Information</h3>

          <form onSubmit={handleUpdateName}>
            <div className="form-group">
              <label className="form-label" htmlFor="profileName">Display Name</label>
              <input
                id="profileName"
                type="text"
                className="form-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address (Fixed)</label>
              <input
                type="text"
                className="form-input"
                value={userData.email}
                disabled
                style={{ opacity: 0.6, cursor: 'not-allowed' }}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={savingName}
            >
              {savingName ? 'Saving...' : 'Save Name'}
            </button>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="card">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>Update Password</h3>

          <form onSubmit={handleChangePassword}>
            <div className="form-group">
              <label className="form-label" htmlFor="currentPwd">Current Password</label>
              <input
                id="currentPwd"
                type="password"
                className="form-input"
                placeholder="••••••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="newPwd">New Password</label>
              <input
                id="newPwd"
                type="password"
                className="form-input"
                placeholder="Min. 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confirmNewPwd">Confirm New Password</label>
              <input
                id="confirmNewPwd"
                type="password"
                className="form-input"
                placeholder="Re-type new password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="btn btn-secondary"
              disabled={updatingPassword}
            >
              {updatingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>

      {/* Logout & Session */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h4 style={{ color: '#f8fafc', marginBottom: '0.2rem' }}>Session Management</h4>
          <p style={{ fontSize: '0.85rem', color: '#94a3b8', margin: 0 }}>
            Sign out of CyberGuard on this browser.
          </p>
        </div>

        <button className="btn btn-danger" onClick={onLogout}>
          Sign Out of CyberGuard
        </button>
      </div>
    </div>
  );
}

window.ProfilePage = ProfilePage;


// --- frontend/js/app.js ---
/**
 * CyberGuard Root React Application Component
 */
function App() {
  const [user, setUser] = React.useState(null);
  const [token, setToken] = React.useState(window.apiClient.getToken());
  const [activeTab, setActiveTab] = React.useState('dashboard');
  const [assessmentResult, setAssessmentResult] = React.useState(null);
  const [toasts, setToasts] = React.useState([]);
  const [loadingInitial, setLoadingInitial] = React.useState(true);
  const [currentScore, setCurrentScore] = React.useState(null);

  // Toast System
  const addToast = React.useCallback((message, type = 'info', duration = 3500) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  // Check existing session
  React.useEffect(() => {
    async function verifyAuth() {
      if (token) {
        try {
          const data = await window.apiClient.getMe();
          setUser(data.user);
          
          // Fetch current score for navbar badge
          try {
            const dash = await window.apiClient.getDashboard();
            if (dash.current_score !== null) {
              setCurrentScore(dash.current_score);
            }
          } catch (e) {
            // non-fatal
          }
        } catch (err) {
          window.apiClient.logout();
          setToken(null);
          setUser(null);
        }
      }
      setLoadingInitial(false);
    }

    verifyAuth();

    // Listen for auth expiry
    const handleAuthExpired = () => {
      setUser(null);
      setToken(null);
      setActiveTab('login');
      addToast('Your session has expired. Please log in again.', 'info');
    };

    window.addEventListener('auth:expired', handleAuthExpired);
    return () => window.removeEventListener('auth:expired', handleAuthExpired);
  }, [token, addToast]);

  const handleLoginSuccess = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    setActiveTab('dashboard');
  };

  const handleRegisterSuccess = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    // Directly suggest assessment for new user flow
    setActiveTab('assessment');
    addToast('Welcome! Please complete your first Cyber Hygiene Assessment.', 'info', 5000);
  };

  const handleLogout = () => {
    window.apiClient.logout();
    setUser(null);
    setToken(null);
    setCurrentScore(null);
    setActiveTab('login');
    addToast('You have been logged out safely.', 'info');
  };

  const handleAssessmentComplete = (resultData) => {
    setAssessmentResult(resultData);
    if (resultData?.assessment?.overall_score !== undefined) {
      setCurrentScore(resultData.assessment.overall_score);
    }
    setActiveTab('assessment-result');
  };

  if (loadingInitial) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-main)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '48px',
            height: '48px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1rem',
            animation: 'pulse 1.5s infinite'
          }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
          <p style={{ color: 'var(--cyber-cyan)', fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>Initializing CyberGuard...</p>
        </div>
      </div>
    );
  }

  // If not logged in, show Login or Register
  if (!user || !token) {
    return (
      <div className="app-wrapper">
        {activeTab === 'register' ? (
          <RegisterPage
            onRegisterSuccess={handleRegisterSuccess}
            onNavigateLogin={() => setActiveTab('login')}
            addToast={addToast}
          />
        ) : (
          <LoginPage
            onLoginSuccess={handleLoginSuccess}
            onNavigateRegister={() => setActiveTab('register')}
            addToast={addToast}
          />
        )}

        {/* Toasts */}
        <div className="toast-container">
          {toasts.map(t => (
            <div key={t.id} className={`toast ${t.type}`}>
              {t.type === 'success' && '✓'}
              {t.type === 'error' && '⚠️'}
              {t.type === 'info' && 'ℹ️'}
              <span>{t.message}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="app-wrapper">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onLogout={handleLogout}
        currentScore={currentScore}
      />

      {/* Main View Area */}
      <main style={{ flex: 1 }}>
        {activeTab === 'dashboard' && (
          <DashboardPage
            user={user}
            onNavigateTab={setActiveTab}
            addToast={addToast}
          />
        )}

        {activeTab === 'assessment' && (
          <AssessmentPage
            onAssessmentComplete={handleAssessmentComplete}
            onNavigateTab={setActiveTab}
            addToast={addToast}
          />
        )}

        {activeTab === 'assessment-result' && (
          <AssessmentResultPage
            resultData={assessmentResult}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'password' && (
          <PasswordPage
            addToast={addToast}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizPage
            addToast={addToast}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'checklist' && (
          <ChecklistPage
            addToast={addToast}
          />
        )}

        {activeTab === 'recommendations' && (
          <RecommendationsPage
            onNavigateTab={setActiveTab}
            addToast={addToast}
          />
        )}

        {activeTab === 'history' && (
          <HistoryPage
            onNavigateTab={setActiveTab}
            addToast={addToast}
          />
        )}

        {activeTab === 'profile' && (
          <ProfilePage
            user={user}
            onUserUpdated={setUser}
            onLogout={handleLogout}
            addToast={addToast}
          />
        )}
      </main>

      {/* Footer */}
      <footer style={{
        background: 'var(--bg-sidebar)',
        borderTop: '1px solid var(--border-color)',
        padding: '1.75rem 0',
        marginTop: 'auto'
      }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', fontSize: '0.825rem', color: '#64748b' }}>
          <div>
            <strong style={{ color: '#94a3b8' }}>CyberGuard</strong> — Personal Cyber Hygiene Assessment Platform
          </div>
          <div>
            Educational Project • Zero-Knowledge Password Evaluation • Flask & React Architecture
          </div>
        </div>
      </footer>

      {/* Toast Notifications */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}>
            {t.type === 'success' && '✓'}
            {t.type === 'error' && '⚠️'}
            {t.type === 'info' && 'ℹ️'}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Mount React Root
const rootElement = document.getElementById('root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(<App />);
}
