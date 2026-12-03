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
