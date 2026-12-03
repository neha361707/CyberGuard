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
