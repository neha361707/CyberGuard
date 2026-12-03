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
