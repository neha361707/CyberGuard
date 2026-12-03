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
