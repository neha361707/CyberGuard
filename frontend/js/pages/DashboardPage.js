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
