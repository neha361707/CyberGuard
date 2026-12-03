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
