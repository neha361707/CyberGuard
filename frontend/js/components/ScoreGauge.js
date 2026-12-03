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
