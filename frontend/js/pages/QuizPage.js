/**
 * CyberGuard Phishing Awareness Quiz Component
 */
function QuizPage({ addToast, onNavigateTab }) {
  const [loading, setLoading] = React.useState(true);
  const [questions, setQuestions] = React.useState([]);
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [userAnswers, setUserAnswers] = React.useState({});
  const [selectedOption, setSelectedOption] = React.useState(null);
  const [quizFinished, setQuizFinished] = React.useState(false);
  const [submissionResult, setSubmissionResult] = React.useState(null);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    async function loadQuiz() {
      try {
        const data = await window.apiClient.getQuizQuestions();
        setQuestions(data.questions || []);
      } catch (err) {
        addToast(err.message || 'Failed to load quiz questions', 'error');
      } finally {
        setLoading(false);
      }
    }
    loadQuiz();
  }, [addToast]);

  const currentQ = questions[currentIndex];
  const totalQ = questions.length;

  const handleSelect = (idx) => {
    setSelectedOption(idx);
    setUserAnswers(prev => ({
      ...prev,
      [currentQ.id]: idx
    }));
  };

  const handleNext = () => {
    if (currentIndex < totalQ - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(userAnswers[questions[currentIndex + 1]?.id] ?? null);
    } else {
      finishQuiz();
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setSelectedOption(userAnswers[questions[currentIndex - 1]?.id] ?? null);
    }
  };

  const finishQuiz = async () => {
    setSubmitting(true);
    try {
      const res = await window.apiClient.submitQuiz(userAnswers);
      setSubmissionResult(res);
      setQuizFinished(true);
      addToast(`Quiz complete! You scored ${res.result.score}/${res.result.total_questions}`, 'success');
    } catch (err) {
      addToast(err.message || 'Failed to submit quiz', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestart = () => {
    setUserAnswers({});
    setSelectedOption(null);
    setCurrentIndex(0);
    setQuizFinished(false);
    setSubmissionResult(null);
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '3rem 0', textAlign: 'center' }}>
        <p style={{ color: 'var(--cyber-cyan)' }}>Loading Phishing Scenarios...</p>
      </div>
    );
  }

  // Finished Summary View
  if (quizFinished && submissionResult) {
    const res = submissionResult.result;
    const feedbackList = submissionResult.feedback || [];

    return (
      <div className="container" style={{ padding: '2rem 1.5rem 4rem' }}>
        {/* Results Header */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span className="badge badge-good" style={{ marginBottom: '0.75rem' }}>
            Quiz Completed
          </span>
          <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
            Phishing Awareness Assessment
          </h1>
          <p style={{ fontSize: '0.95rem', color: '#94a3b8' }}>
            {submissionResult.recommendation}
          </p>
        </div>

        {/* Score Card */}
        <div className="card" style={{ maxWidth: '600px', margin: '0 auto 2.5rem', textAlign: 'center', padding: '2.5rem 1.5rem' }}>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8', textTransform: 'uppercase', display: 'block', marginBottom: '0.75rem' }}>
            Total Phishing Detection Score
          </span>

          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <span className="font-mono" style={{ fontSize: '3.5rem', fontWeight: 800, color: res.percentage >= 80 ? '#10b981' : (res.percentage >= 60 ? '#f59e0b' : '#f43f5e') }}>
              {res.score}
            </span>
            <span style={{ fontSize: '1.5rem', color: '#64748b', fontFamily: 'var(--font-mono)' }}>/ {res.total_questions}</span>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <span className="badge badge-good" style={{ fontSize: '0.85rem', padding: '0.4rem 0.85rem' }}>
              {submissionResult.performance} ({res.percentage}%)
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={handleRestart}>
              Retake Phishing Quiz
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigateTab('dashboard')}>
              Back to Dashboard
            </button>
          </div>
        </div>

        {/* Detailed Scenario Breakdown */}
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem' }}>Scenario Breakdown & Explanations</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {feedbackList.map((item, idx) => (
              <div
                key={item.question_id}
                className="card"
                style={{
                  borderLeft: item.is_correct ? '4px solid #10b981' : '4px solid #f43f5e',
                  padding: '1.25rem 1.5rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 700, color: '#f8fafc', fontSize: '1rem' }}>
                    #{idx + 1}: {item.title}
                  </span>
                  <span className={`badge ${item.is_correct ? 'badge-excellent' : 'badge-needs-improvement'}`}>
                    {item.is_correct ? 'Correct Choice' : 'Vulnerable Action'}
                  </span>
                </div>

                <p style={{ fontSize: '0.875rem', color: '#cbd5e1', marginBottom: '0.75rem', fontStyle: 'italic' }}>
                  "{item.scenario}"
                </p>

                {/* Explanation */}
                <div style={{ background: 'rgba(255, 255, 255, 0.02)', border: '1px solid rgba(255, 255, 255, 0.06)', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'block', fontWeight: 600, marginBottom: '0.2rem' }}>
                    Technical Breakdown:
                  </span>
                  <p style={{ fontSize: '0.85rem', color: '#e2e8f0', margin: 0 }}>
                    {item.explanation}
                  </p>
                </div>

                {/* Security tip */}
                <div style={{ background: 'rgba(6, 182, 212, 0.06)', border: '1px solid rgba(6, 182, 212, 0.2)', borderRadius: '8px', padding: '0.65rem 0.85rem' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--cyber-cyan)', fontWeight: 700 }}>
                    🛡️ Security Rule: {item.security_tip}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Active Quiz View
  return (
    <div className="container" style={{ padding: '2rem 1.5rem 4rem', maxWidth: '800px' }}>
      {/* Quiz Header & Stepper */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <div>
            <span style={{ fontSize: '0.8rem', color: 'var(--cyber-cyan)', fontWeight: 700, textTransform: 'uppercase' }}>
              Phishing Simulation #{currentIndex + 1} of {totalQ}
            </span>
            <h2 style={{ fontSize: '1.5rem', marginTop: '0.2rem' }}>
              {currentQ.title}
            </h2>
          </div>
          <span className="font-mono badge badge-good" style={{ fontSize: '0.85rem' }}>
            {Math.round(((currentIndex + 1) / totalQ) * 100)}%
          </span>
        </div>

        <div className="progress-bar-bg" style={{ height: '6px' }}>
          <div
            className="progress-bar-fill"
            style={{ width: `${((currentIndex + 1) / totalQ) * 100}%`, background: 'var(--cyber-cyan)' }}
          />
        </div>
      </div>

      {/* Scenario Card */}
      <div className="card card-highlight-rose" style={{ marginBottom: '1.75rem', padding: '1.75rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: 'rgba(244, 63, 94, 0.15)', color: '#f43f5e', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            ⚠️
          </div>
          <h3 style={{ fontSize: '1.05rem', color: '#f8fafc' }}>
            Incident Scenario:
          </h3>
        </div>

        <div style={{ background: 'rgba(0, 0, 0, 0.3)', border: '1px solid rgba(255, 255, 255, 0.08)', borderRadius: '8px', padding: '1.25rem', marginBottom: '0.5rem' }}>
          <p style={{ fontSize: '0.95rem', color: '#e2e8f0', lineHeight: '1.6', margin: 0 }}>
            {currentQ.scenario}
          </p>
        </div>
        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
          * Safe, fictional simulation for educational awareness.
        </span>
      </div>

      {/* Multiple Choice Options */}
      <div style={{ marginBottom: '2rem' }}>
        <h4 style={{ fontSize: '0.95rem', color: '#cbd5e1', marginBottom: '0.85rem' }}>
          What is the most secure response?
        </h4>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {currentQ.options.map((opt, idx) => {
            const isSelected = selectedOption === idx;

            return (
              <div
                key={idx}
                className={`quiz-option-card ${isSelected ? 'selected' : ''}`}
                onClick={() => handleSelect(idx)}
              >
                <div style={{
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  border: `2px solid ${isSelected ? 'var(--cyber-cyan)' : '#64748b'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: isSelected ? 'var(--cyber-cyan)' : '#94a3b8',
                  flexShrink: 0
                }}>
                  {String.fromCharCode(65 + idx)}
                </div>
                <span style={{ fontSize: '0.92rem', color: isSelected ? '#f8fafc' : '#cbd5e1' }}>
                  {opt}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Navigation Buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handlePrev}
          disabled={currentIndex === 0}
        >
          Previous
        </button>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleNext}
            disabled={selectedOption === null || submitting}
          >
            {currentIndex === totalQ - 1 ? (submitting ? 'Submitting...' : 'Submit & Review') : 'Next Scenario →'}
          </button>
        </div>
      </div>
    </div>
  );
}

window.QuizPage = QuizPage;
