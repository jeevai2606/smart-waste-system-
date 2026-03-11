import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Sidebar from '../../components/Sidebar';

export default function Training() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [step, setStep] = useState('videos'); // videos | quiz | result
  const [answers, setAnswers] = useState({});
  const [currentQ, setCurrentQ] = useState(0);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/citizen/training').then(r => { setData(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleAnswer = (optionIdx) => {
    setAnswers({ ...answers, [currentQ]: optionIdx });
  };

  const handleNextQ = () => {
    if (currentQ < data.quizQuestions.length - 1) setCurrentQ(currentQ + 1);
  };

  const handleSubmitQuiz = async () => {
    setSubmitting(true);
    const score = Object.entries(answers).filter(([qi, ans]) => data.quizQuestions[+qi].answer === ans).length;
    try {
      const r = await api.post('/citizen/complete-training', { score, totalQuestions: data.quizQuestions.length });
      setResult(r.data);
      setStep('result');
    } catch (e) {
      alert('Error submitting quiz. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="app-layout"><Sidebar /><main className="main-content"><div className="loading-page"><div className="spinner" /><p>Loading training...</p></div></main></div>;

  const training = data?.trainingRecord;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>📚 Waste Segregation Training</h1>
          <p>Learn proper segregation techniques, then take the quiz to earn your certificate</p>
        </div>

        {training?.completed && (
          <div className="certificate-card" style={{ marginBottom: '2rem' }}>
            <div className="cert-icon">🎓</div>
            <div className="cert-title">Training Certified!</div>
            <p style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>You scored {training.quizScore?.toFixed(0)}% on the quiz</p>
            <div className="cert-id">Certificate ID: {training.certificateId}</div>
          </div>
        )}

        {step === 'videos' && (
          <>
            <h3 style={{ marginBottom: '1rem' }}>Learning Videos</h3>
            <div className="video-grid">
              {data?.videos?.map(v => (
                <div key={v.id} className="video-card">
                  <iframe className="video-thumb" src={v.url} title={v.title} frameBorder="0" allowFullScreen />
                  <div className="video-info">
                    <div className="video-title">{v.title}</div>
                    <div className="video-duration">⏱ {v.duration}</div>
                  </div>
                </div>
              ))}
            </div>
            {!training?.completed && (
              <button className="btn btn-primary btn-lg" onClick={() => setStep('quiz')}>
                📝 Start Quiz
              </button>
            )}
          </>
        )}

        {step === 'quiz' && data?.quizQuestions && (
          <div className="quiz-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              <span>Question {currentQ + 1} of {data.quizQuestions.length}</span>
              <span>Answered: {Object.keys(answers).length}/{data.quizQuestions.length}</span>
            </div>
            <div className="quiz-progress">
              <div className="quiz-progress-bar" style={{ width: `${((currentQ + 1) / data.quizQuestions.length) * 100}%` }} />
            </div>
            <div className="quiz-question">{data.quizQuestions[currentQ].question}</div>
            {data.quizQuestions[currentQ].options.map((opt, i) => (
              <div
                key={i}
                className={`quiz-option ${answers[currentQ] === i ? 'selected' : ''}`}
                onClick={() => handleAnswer(i)}
              >
                <span style={{ width: 24, height: 24, borderRadius: '50%', border: '2px solid', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', flexShrink: 0 }}>
                  {String.fromCharCode(65 + i)}
                </span>
                {opt}
              </div>
            ))}
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              {currentQ < data.quizQuestions.length - 1 ? (
                <button className="btn btn-primary" onClick={handleNextQ} disabled={answers[currentQ] === undefined}>
                  Next Question →
                </button>
              ) : (
                <button className="btn btn-primary" onClick={handleSubmitQuiz} disabled={Object.keys(answers).length < data.quizQuestions.length || submitting}>
                  {submitting ? '⏳ Submitting...' : '🎯 Submit Quiz'}
                </button>
              )}
              <button className="btn btn-outline" onClick={() => setStep('videos')}>Back to Videos</button>
            </div>
          </div>
        )}

        {step === 'result' && result && (
          <div style={{ textAlign: 'center', padding: '3rem 2rem' }}>
            {result.passed ? (
              <div className="certificate-card">
                <div className="cert-icon">🎉</div>
                <div className="cert-title">Congratulations! You Passed!</div>
                <p style={{ color: 'var(--text-muted)', margin: '0.5rem 0 1rem' }}>
                  Score: {result.percentage?.toFixed(0)}% | +50 Reward Points Earned
                </p>
                <div className="cert-id">🏆 Certificate: {result.certificateId}</div>
              </div>
            ) : (
              <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid var(--danger)', borderRadius: 16, padding: '2rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>😔</div>
                <h3 style={{ color: 'var(--danger)', marginBottom: '0.5rem' }}>Score Too Low</h3>
                <p style={{ color: 'var(--text-muted)' }}>You scored {result.percentage?.toFixed(0)}%. Minimum required is 60%.</p>
                <button className="btn btn-primary" style={{ marginTop: '1.5rem' }} onClick={() => { setStep('quiz'); setAnswers({}); setCurrentQ(0); }}>
                  🔄 Retake Quiz
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
