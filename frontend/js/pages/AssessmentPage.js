/**
 * CyberGuard Cyber Hygiene Assessment Questionnaire Component
 */
function AssessmentPage({ onAssessmentComplete, onNavigateTab, addToast }) {
  const [loading, setLoading] = React.useState(true);
  const [questionsData, setQuestionsData] = React.useState(null);
  const [answers, setAnswers] = React.useState({});
  const [activeCategory, setActiveCategory] = React.useState('all');
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    async function loadQuestions() {
      try {
        const data = await window.apiClient.getAssessmentQuestions();
        setQuestionsData(data);

        // Pre-fill answers with 'sometimes' or default if empty
        const initial = {};
        data.questions.forEach((q) => {
          initial[q.id] = 'yes'; // Default to start
        });
        setAnswers(initial);
      } catch (err) {
        addToast(err.message || 'Failed to load assessment questions', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadQuestions();
  }, [addToast]);

  const handleSelectAnswer = (qId, choice) => {
    setAnswers(prev => ({
      ...prev,
      [qId]: choice
    }));
  };

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = questionsData?.questions?.length || 21;
  const progressPct = Math.round((answeredCount / totalQuestions) * 100);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (answeredCount < totalQuestions) {
      addToast(`Please answer all ${totalQuestions} questions before submitting.`, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const result = await window.apiClient.submitAssessment(answers);
      addToast('Cyber Hygiene Assessment scored successfully!', 'success');
      onAssessmentComplete(result);
    } catch (err) {
      addToast(err.message || 'Failed to submit assessment', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '3rem 0', textAlign: 'center' }}>
        <p style={{ color: 'var(--cyber-cyan)' }}>Loading Assessment Questionnaire...</p>
      </div>
    );
  }

  const categories = questionsData?.categories || [];
  const allQuestions = questionsData?.questions || [];

  const filteredQuestions = activeCategory === 'all'
    ? allQuestions
    : allQuestions.filter(q => q.category === activeCategory);

  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', marginBottom: '0.35rem' }}>
              Cyber Hygiene Assessment
            </h1>
            <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>
              Evaluate your cybersecurity posture across 5 key dimensions: Passwords (25%), Accounts (25%), Devices (20%), Phishing (20%), and Safe Browsing (10%).
            </p>
          </div>

          <div style={{ background: 'rgba(15, 23, 42, 0.8)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '10px', padding: '0.75rem 1.25rem', textAlign: 'right' }}>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', display: 'block' }}>Progress</span>
            <span className="font-mono" style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--cyber-cyan)' }}>
              {answeredCount} / {totalQuestions}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="progress-bar-bg" style={{ height: '6px', marginTop: '1.25rem' }}>
          <div
            className="progress-bar-fill"
            style={{ width: `${progressPct}%`, background: 'var(--cyber-cyan)' }}
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem', marginBottom: '1.75rem' }}>
        <button
          type="button"
          className={`btn btn-sm ${activeCategory === 'all' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setActiveCategory('all')}
        >
          All Categories ({totalQuestions})
        </button>
        {categories.map(cat => (
          <button
            key={cat.key}
            type="button"
            className={`btn btn-sm ${activeCategory === cat.key ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveCategory(cat.key)}
          >
            {cat.name} ({cat.weight}%)
          </button>
        ))}
      </div>

      {/* Questions Form */}
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2.5rem' }}>
          {filteredQuestions.map((q, idx) => {
            const currentAnswer = answers[q.id] || '';

            return (
              <div
                key={q.id}
                className="card"
                style={{
                  borderLeft: currentAnswer === 'yes' ? '4px solid #10b981' : (currentAnswer === 'sometimes' ? '4px solid #f59e0b' : (currentAnswer === 'no' ? '4px solid #f43f5e' : '1px solid var(--border-color)'))
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', marginBottom: '0.6rem' }}>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <span className="font-mono" style={{ color: 'var(--cyber-cyan)', fontWeight: 700, fontSize: '0.95rem' }}>
                      Q{allQuestions.findIndex(item => item.id === q.id) + 1}.
                    </span>
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: '#f8fafc' }}>
                      {q.question}
                    </h3>
                  </div>
                  <span style={{ fontSize: '0.75rem', color: '#64748b', background: 'rgba(255,255,255,0.05)', padding: '0.2rem 0.6rem', borderRadius: '4px', whiteSpace: 'nowrap' }}>
                    {q.category_name}
                  </span>
                </div>

                {q.description && (
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: '1.1rem', marginLeft: '1.75rem' }}>
                    💡 <em>Context:</em> {q.description}
                  </p>
                )}

                {/* Options Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem', marginLeft: '1.75rem' }}>
                  {q.options.map((opt) => {
                    const isSelected = currentAnswer === opt.value;
                    let activeBg = 'rgba(255, 255, 255, 0.03)';
                    let borderColor = 'var(--border-color)';

                    if (isSelected) {
                      if (opt.value === 'yes') {
                        activeBg = 'rgba(16, 185, 129, 0.15)';
                        borderColor = '#10b981';
                      } else if (opt.value === 'sometimes') {
                        activeBg = 'rgba(245, 158, 11, 0.15)';
                        borderColor = '#f59e0b';
                      } else {
                        activeBg = 'rgba(244, 63, 94, 0.15)';
                        borderColor = '#f43f5e';
                      }
                    }

                    return (
                      <div
                        key={opt.value}
                        onClick={() => handleSelectAnswer(q.id, opt.value)}
                        style={{
                          background: activeBg,
                          border: `1px solid ${borderColor}`,
                          borderRadius: '8px',
                          padding: '0.85rem 1rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem',
                          transition: 'var(--transition)'
                        }}
                      >
                        <div style={{
                          width: '18px',
                          height: '18px',
                          borderRadius: '50%',
                          border: `2px solid ${isSelected ? borderColor : '#64748b'}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}>
                          {isSelected && (
                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: borderColor }} />
                          )}
                        </div>
                        <span style={{ fontSize: '0.875rem', color: isSelected ? '#f8fafc' : '#cbd5e1', fontWeight: isSelected ? 600 : 400 }}>
                          {opt.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Action bar */}
        <div style={{
          position: 'sticky',
          bottom: '1rem',
          background: 'rgba(9, 13, 26, 0.95)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '12px',
          padding: '1.25rem 1.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <div>
            <span style={{ fontWeight: 600, color: '#f8fafc', fontSize: '0.95rem' }}>
              Completed: {answeredCount} of {totalQuestions} questions
            </span>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block' }}>
              All responses are securely analyzed by CyberGuard's scoring engine.
            </span>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigateTab('dashboard')}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-lg"
              disabled={submitting || answeredCount < totalQuestions}
            >
              {submitting ? 'Calculating Scores...' : 'Calculate Cyber Hygiene Score'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

window.AssessmentPage = AssessmentPage;
