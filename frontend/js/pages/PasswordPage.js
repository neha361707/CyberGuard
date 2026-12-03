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
