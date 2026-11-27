import { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import Button from '../components/Button';
import FormMessage from '../components/FormMessage';

const MainApp = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Existing symptom analyzer state
  const [symptoms, setSymptoms] = useState('');
  const [duration, setDuration] = useState('');
  const [severity, setSeverity] = useState('');
  const [disclaimerChecked, setDisclaimerChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [charCount, setCharCount] = useState(0);

  const MAX_SYMPTOMS_LENGTH = 500;

  const handleSymptomsChange = (e) => {
    const value = e.target.value;
    if (value.length <= MAX_SYMPTOMS_LENGTH) {
      setSymptoms(value);
      setCharCount(value.length);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!symptoms.trim()) {
      setError('Please describe your symptoms before submitting.');
      return;
    }
    if (!disclaimerChecked) {
      setError('Please acknowledge the medical disclaimer to continue.');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          symptoms: symptoms.trim(),
          duration: duration.trim() || null,
          severity: severity || null,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        const errorMessage = data.error || data.detail?.error || data.detail?.message || 'Something went wrong. Please try again.';
        throw new Error(errorMessage);
      }

      setResults(data);
    } catch (err) {
      setError(err.message || 'Unable to connect to the server. Make sure the backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeAgain = () => {
    setResults(null);
    setSymptoms('');
    setDuration('');
    setSeverity('');
    setDisclaimerChecked(false);
    setCharCount(0);
    setError(null);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  // Render guidance cards
  const renderGuidanceCards = () => {
    if (!results?.guidance) return null;

    const guidance = results.guidance;
    const cards = [];

    if (guidance.summary) {
      cards.push(
        <div key="summary" className="guidance-card">
          <h4>Summary</h4>
          <p>{guidance.summary}</p>
        </div>
      );
    }

    if (guidance.possible_causes?.length) {
      cards.push(
        <div key="causes" className="guidance-card">
          <h4>Possible Considerations</h4>
          <ul>
            {guidance.possible_causes.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      );
    }

    if (guidance.self_care_tips?.length) {
      cards.push(
        <div key="tips" className="guidance-card">
          <h4>General Self-Care Tips</h4>
          <ul>
            {guidance.self_care_tips.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      );
    }

    if (guidance.when_to_seek_care?.length) {
      cards.push(
        <div key="seek-care" className="guidance-card">
          <h4>When to See a Doctor</h4>
          <ul>
            {guidance.when_to_seek_care.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </div>
      );
    }

    if (guidance.general_advice) {
      cards.push(
        <div key="advice" className="guidance-card">
          <h4>General Advice</h4>
          <p>{guidance.general_advice}</p>
        </div>
      );
    }

    return cards;
  };

  return (
    <div className="main-app">
      <header className="header">
        <div className="container header__inner">
          <Logo size="default" />
          <nav className="nav">
            <span className="nav__user">
              Welcome, {user?.full_name || user?.email}
            </span>
            <Button variant="secondary" size="sm" onClick={handleLogout}>
              Logout
            </Button>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container hero__content">
            <p className="hero__badge">AI Healthcare Assistant</p>
            <h1 className="hero__title">
              Understand Your Symptoms with <span className="text-accent">Educational Guidance</span>
            </h1>
            <p className="hero__subtitle">
              Describe how you feel and receive clear, AI-generated health information
              to help you learn more — always consult a doctor for medical decisions.
            </p>
          </div>
        </section>

        <section className="disclaimer-banner" aria-label="Medical disclaimer">
          <div className="container disclaimer-banner__inner">
            <span className="disclaimer-banner__icon" aria-hidden="true">!</span>
            <p>
              <strong>Medical Disclaimer:</strong>
              MediMind provides <em>educational information only</em>. It does <strong>not</strong>
              diagnose, treat, or replace advice from a licensed healthcare professional.
              For emergencies, call your local emergency number immediately.
            </p>
          </div>
        </section>

        <section className="analyze-section">
          <div className="container">
            <h2 className="section-title">Analyze Your Symptoms</h2>
            <p className="section-subtitle">
              Enter your symptoms below. Our AI will provide general educational guidance.
            </p>

            <div className="analyze-grid">
              <form id="symptom-form" className="symptom-form" onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="symptoms" className="form-label">
                    Describe your symptoms <span className="required">*</span>
                  </label>
                  <textarea
                    id="symptoms"
                    name="symptoms"
                    className="form-textarea"
                    rows="5"
                    placeholder="Example: I have had a headache and mild fever for 2 days..."
                    maxlength={MAX_SYMPTOMS_LENGTH}
                    value={symptoms}
                    onChange={handleSymptomsChange}
                    required
                  ></textarea>
                  <div className="form-meta">
                    <span className="char-count">{charCount} / {MAX_SYMPTOMS_LENGTH}</span>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="duration" className="form-label">Duration (optional)</label>
                  <input
                    type="text"
                    id="duration"
                    name="duration"
                    className="form-input"
                    placeholder="e.g. 2 days, 1 week"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="severity" className="form-label">Severity (optional)</label>
                  <select
                    id="severity"
                    name="severity"
                    className="form-select"
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value)}
                  >
                    <option value="">Select severity</option>
                    <option value="mild">Mild</option>
                    <option value="moderate">Moderate</option>
                    <option value="severe">Severe</option>
                  </select>
                </div>

                <div className="form-group form-group--checkbox">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      id="disclaimer-check"
                      checked={disclaimerChecked}
                      onChange={(e) => setDisclaimerChecked(e.target.checked)}
                      required
                    />
                    <span>
                      I understand this tool provides educational information only
                      and is not a substitute for professional medical advice.
                    </span>
                  </label>
                </div>

                {error && <FormMessage type="error" message={error} onDismiss={() => setError(null)} />}

                <Button
                  type="submit"
                  className="btn btn--primary btn--full"
                  loading={loading}
                  disabled={loading}
                >
                  Analyze Symptoms
                </Button>
              </form>

              <div className="results-panel">
                {results ? (
                  <div id="results-content" className="results-content">
                    <h3 className="results-content__title">Educational Health Guidance</h3>

                    {results.emergency_detected && (
                      <div className="emergency-alert" role="alert">
                        <strong>Emergency Notice:</strong>
                        Your symptoms may require urgent medical attention.
                        Please contact emergency services or visit the nearest hospital immediately.
                      </div>
                    )}

                    <div id="guidance-sections">
                      {renderGuidanceCards()}
                    </div>

                    <div className="results-disclaimer">
                      <p>{results.disclaimer}</p>
                    </div>

                    <Button
                      type="button"
                      variant="secondary"
                      className="btn btn--secondary btn--full"
                      onClick={handleAnalyzeAgain}
                    >
                      Analyze Again
                    </Button>
                  </div>
                ) : (
                  <div id="results-placeholder" className="results-placeholder">
                    <div className="results-placeholder__icon" aria-hidden="true">?</div>
                    <h3>Your guidance will appear here</h3>
                    <p>Fill in your symptoms and click "Analyze Symptoms" to get started.</p>
                  </div>
                )}

                {loading && (
                  <div id="loading-state" className="loading-state" aria-live="polite">
                    <div className="spinner" aria-hidden="true"></div>
                    <p>Analyzing your symptoms… Please wait.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="about-section">
          <div className="container">
            <h2 className="section-title">How MediMind Works</h2>
            <div className="features-grid">
              <article className="feature-card">
                <div className="feature-card__number">1</div>
                <h3>Enter Symptoms</h3>
                <p>Describe what you are experiencing in plain language.</p>
              </article>
              <article className="feature-card">
                <div className="feature-card__number">2</div>
                <h3>AI Analysis</h3>
                <p>Our backend sends your input to the AI API safely.</p>
              </article>
              <article className="feature-card">
                <div className="feature-card__number">3</div>
                <h3>Get Guidance</h3>
                <p>Receive structured educational information — not a diagnosis.</p>
              </article>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <p>&copy; 2026 MediMind. For educational purposes only.</p>
          <p className="footer__disclaimer">Not a medical device. Always consult a healthcare professional.</p>
        </div>
      </footer>
    </div>
  );
};

export default MainApp;