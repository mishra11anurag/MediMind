import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth.jsx';
import { api } from '../utils/api';
import Button from './Button';
import Divider from './Divider';
import GoogleButton from './GoogleButton';
import FormMessage from './FormMessage';

const ChatCenter = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Initial AI greeting message
  const initialMessage = {
    id: 'welcome',
    role: 'assistant',
    content: `Hello! 👋

I'm MediMind, your AI healthcare assistant. How can I help you today?

You can ask about symptoms, diseases, medicines, or any medical topic.`,
    timestamp: new Date().toISOString(),
  };

  // Initialize with welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([initialMessage]);
    }
  }, []);

  const suggestedPrompts = [
    { text: 'What are the symptoms of fever?', icon: '🌡️' },
    { text: 'Tell me about diabetes', icon: '🩺' },
    { text: 'Safe pain relief options', icon: '💊' },
    { text: 'More about heart health', icon: '❤️' },
    { text: 'Neurology basics', icon: '🧠' },
    { text: 'Nutrition tips', icon: '🥗' },
  ];

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || loading) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setShowSuggestions(false);
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          symptoms: inputValue.trim(),
          duration: null,
          severity: null,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.error || data.detail?.error || data.detail?.message || 'Something went wrong. Please try again.');
      }

      // Format AI response
      const guidance = data.guidance;
      let aiContent = '';

      if (guidance.summary) {
        aiContent += guidance.summary + '\n\n';
      }

      if (guidance.possible_causes?.length) {
        aiContent += 'Possible Considerations:\n' + guidance.possible_causes.map(c => '• ' + c).join('\n') + '\n\n';
      }

      if (guidance.self_care_tips?.length) {
        aiContent += 'Self-Care Tips:\n' + guidance.self_care_tips.map(t => '• ' + t).join('\n') + '\n\n';
      }

      if (guidance.when_to_seek_care?.length) {
        aiContent += 'When to Seek Care:\n' + guidance.when_to_seek_care.map(w => '• ' + w).join('\n') + '\n\n';
      }

      if (guidance.general_advice) {
        aiContent += guidance.general_advice;
      }

      if (!aiContent.trim()) {
        aiContent = 'I understand your concern. Please consult a healthcare professional for personalized medical advice.';
      }

      const aiMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiContent,
        timestamp: new Date().toISOString(),
        emergency: data.emergency_detected,
        disclaimer: data.disclaimer,
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (err) {
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: err.message || 'Unable to connect to the server. Please try again.',
        timestamp: new Date().toISOString(),
        error: true,
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (prompt) => {
    setInputValue(prompt);
    // Small delay to allow input to update before submitting
    setTimeout(() => {
      handleSendMessage({ preventDefault: () => {} });
    }, 50);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  return (
    <div className="dashboard-chat">
      {/* Chat Header */}
      <header className="chat-header">
        <div className="chat-header__welcome">
          <h1 className="chat-header__greeting">
            Welcome back, {user?.full_name || user?.email?.split('@')[0] || 'User'}! <span role="img" aria-label="wave">👋</span>
          </h1>
          <p className="chat-header__subtitle">How can I help you today?</p>
        </div>
      </header>

      {/* AI Introduction Card */}
      <section className="chat-intro" aria-labelledby="intro-title">
        <div className="chat-intro__card">
          <div className="chat-intro__header">
            <div className="chat-intro__illustration" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" width="36" height="36" aria-hidden="true">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                <path d="M5 12a7 7 0 0 1 14 0v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5Z" />
                <path d="M9 15h6" />
                <path d="M12 12v6" />
              </svg>
            </div>
            <div className="chat-intro__content">
              <h2 id="intro-title" className="chat-intro__title">Your AI Healthcare Companion</h2>
              <p className="chat-intro__description">
                Get symptom guidance, learn about medical conditions, and access trusted health information.
              </p>
            </div>
          </div>

          <div className="chat-intro__disclaimer" role="alert">
            <svg className="chat-intro__disclaimer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div className="chat-intro__disclaimer-content">
              <span className="chat-intro__disclaimer-title">Non-Clinical Advice</span>
              <p className="chat-intro__disclaimer-text">Not a substitute for professional medical advice. For emergencies, contact emergency services.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Chat Messages Area */}
      <div className="chat-messages" ref={messagesContainerRef} role="log" aria-live="polite" aria-label="Chat messages">
        {messages.map((message) => (
          <div key={message.id} className={`message ${message.role === 'user' ? 'message--user' : 'message--ai'}`}>
            <div className="message__avatar" aria-hidden="true">
              {message.role === 'user' ? (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18" aria-hidden="true">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M5 12a7 7 0 0 1 14 0v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5Z" />
                  <path d="M9 15h6" />
                  <path d="M12 12v6" />
                </svg>
              )}
            </div>
            <div className={`message__content ${message.error ? 'message__content--error' : ''}`}>
              {message.error && (
                <div className="message__error" role="alert">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="16" height="16" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  <span>Error: {message.content}</span>
                </div>
              )}
              <p className="message__text">{message.content}</p>
              {message.emergency && (
                <div className="emergency-alert" role="alert">
                  <strong>Emergency Notice:</strong>
                  Your symptoms may require urgent medical attention.
                  Please contact emergency services or visit the nearest hospital immediately.
                </div>
              )}
              {message.disclaimer && (
                <div className="message__disclaimer">
                  <p>{message.disclaimer}</p>
                </div>
              )}
              <time className="message__time" dateTime={message.timestamp}>
                {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </time>
            </div>
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Prompts */}
      {showSuggestions && messages.length === 1 && (
        <section className="suggested-prompts" aria-label="Suggested prompts">
          <h3 className="suggested-prompts__title">Suggested topics</h3>
          <div className="suggested-prompts__grid" role="list">
            {suggestedPrompts.map((prompt, index) => (
              <button
                key={index}
                className="prompt-chip"
                onClick={() => handleSuggestionClick(prompt.text)}
                role="listitem"
              >
                <span aria-hidden="true">{prompt.icon}</span>
                <span>{prompt.text}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Message Composer */}
      <form className="chat-composer" onSubmit={handleSendMessage}>
        <div className="composer-form">
          <div className="composer-input-wrapper">
            <textarea
              ref={(el) => { if (el) el.style.height = 'auto'; }}
              className="composer-input"
              placeholder="Ask about symptoms, diseases, medicines..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              rows={1}
              aria-label="Message input"
              aria-describedby="composer-hint"
            />
            <button
              type="button"
              className="composer-attach"
              aria-label="Attach file"
              disabled={loading}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="20" height="20" aria-hidden="true">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a6 6 0 0 1 8.49 8.49z" />
                <path d="M22 12h-5a2 2 0 0 1-2-2v-5" />
                <circle cx="11" cy="11" r="8" />
              </svg>
            </button>
            <button
              type="submit"
              className="composer-send"
              disabled={!inputValue.trim() || loading}
              aria-label="Send message"
            >
              {loading ? (
                <span className="btn-primary__spinner" aria-hidden="true" />
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" width="20" height="20" aria-hidden="true">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              )}
            </button>
          </div>
          <p id="composer-hint" className="composer-hint">
            Press <kbd>Enter</kbd> to send, <kbd>Shift</kbd>{'+'}<kbd>Enter</kbd> for new line
          </p>
        </div>
      </form>
    </div>
  );
};

export default ChatCenter;