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
