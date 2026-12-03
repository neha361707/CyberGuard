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
