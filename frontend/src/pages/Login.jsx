import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { useTheme } from '../hooks/useTheme.jsx';
import logoImg from '../assets/logo.png';
import heroImg from '../assets/hero.png';
import youImg from '../assets/you.png';

/* Inline SVG icons - exactly as in reference design */
const MailIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="M3.5 7.5l8.5 6 8.5-6" />
  </svg>
);

const LockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    <path d="M12 15v2" />
  </svg>
);

const LoginArrowIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
    <path d="M4 12h11M11 8l4 4-4 4" />
  </svg>
);

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" width="24" height="24" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3A12 12 0 1 1 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7A20 20 0 1 0 44 24c0-1.3-.1-2.6-.4-3.9z" />
    <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8A12 12 0 0 1 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7A20 20 0 0 0 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2A12 12 0 0 1 12.7 28.5l-6.5 5A20 20 0 0 0 24 44z" />
    <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
  </svg>
);

const GitHubIcon = () => (
  <svg viewBox="0 0 16 16" width="26" height="26" fill="currentColor" aria-hidden="true">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 2-.27c.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
  </svg>
);

const EyeIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" width="24" height="24" aria-hidden="true">
    <path d="M2 12c1.5-3 5-7 10-7s8.5 4 10 7c-1.5 3-5 7-10 7S3.5 15 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" width="24" height="24" aria-hidden="true">
    <path d="M3 3l18 18" />
    <path d="M10.6 5.2A10 10 0 0 1 12 5c5 0 8.5 4 10 7a15 15 0 0 1-3 3.9M6.5 6.6C4.4 8 2.9 10.2 2 12c1.5 3 5 7 10 7 1.6 0 3-.4 4.3-1" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </svg>
);

const SunIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);

const MoonIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
  </svg>
);

const Login = () => {
  const { login, loading: authLoading } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [formError, setFormError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [scale, setScale] = useState(1);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  // Sync theme to body for right panel
  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  // Compute scale on load and resize
  useEffect(() => {
    const computeScale = () => {
      const s = Math.min(
        0.9,
        (window.innerHeight - 64) / 770,
        (window.innerWidth - 32) / 720
      );
      setScale(Math.max(0.1, s));
    };
    computeScale();
    window.addEventListener('resize', computeScale);
    return () => window.removeEventListener('resize', computeScale);
  }, []);

  const handleThemeToggle = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validateForm = () => {
    const errors = { email: '', password: '' };
    let isValid = true;

    if (!emailRef.current?.value.trim()) {
      errors.email = 'Email is required';
      isValid = false;
    } else if (!validateEmail(emailRef.current?.value.trim())) {
      errors.email = 'Enter a valid email address';
      isValid = false;
    }

    if (!passwordRef.current?.value) {
      errors.password = 'Password is required';
      isValid = false;
    } else if (passwordRef.current?.value.length < 8) {
      errors.password = 'Password must be at least 8 characters';
      isValid = false;
    }

    setFieldErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    setFormError(null);

    try {
      const result = await login(emailRef.current.value.trim(), passwordRef.current.value);
      if (result.success) {
        navigate('/chat');
      } else {
        setFormError(result.error || 'Invalid credentials. Please try again.');
        if (result.error?.includes('credentials') || result.error?.includes('Invalid')) {
          setFieldErrors(prev => ({ ...prev, password: 'Invalid email or password' }));
        }
      }
    } catch (err) {
      setFormError(err.message || 'An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleAuth = () => {
    // TODO: Implement Google OAuth
    console.log('Google auth - TODO');
  };

  const handleGitHubAuth = () => {
    // TODO: Implement GitHub OAuth
    console.log('GitHub auth - TODO');
  };

  const handleForgotPassword = () => {
    // TODO: Implement forgot password
    console.log('Forgot password - TODO');
  };

  const cardStyle = {
    transform: `scale(${scale})`,
    transformOrigin: 'top left',
    width: '720px',
    height: '770px',
  };

  const wrapperStyle = {
    width: `${720 * scale}px`,
    height: `${770 * scale}px`,
  };

  return (
    <div className="auth-page">
      <div className="card-wrapper" style={wrapperStyle}>
        <section className="card login" id="login" style={cardStyle}>
          {/* Left Panel - Login */}
          <div className="left">
            <img className="logo" src="/assets/logo.png" alt="" />
            <div className="word">Medi<i>Mind</i></div>
            <div className="tag">Your AI Wellbeing Coach</div>
            <div className="h" style={{ top: '202px' }}>
              A Healthier<br />
              Mind, A Happier
            </div>
            <img className="script" style={{ top: '279px' }} src="/assets/you.png" alt="You" />
            <div className="talk">Talk. Reflect. Heal.</div>
            <div className="para">With MediMind, you're never alone on your mental wellness journey.</div>
            <img className="hero" src="/assets/hero.png" alt="" />
          </div>

          {/* Right Panel - Login */}
          <div className={`right${theme === "dark" ? " dark" : ""}`}>
            <button
              className="tog"
              data-theme-toggle
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              {theme === 'light' ? <MoonIcon /> : <SunIcon />}
            </button>

            <h1>Welcome Back 👋</h1>
            <p className="sub">Sign in to continue your journey</p>

            <form onSubmit={(e) => handleSubmit(e)}>
              {/* Email Field */}
              <div className="f">
                <MailIcon />
                <input
                  ref={emailRef}
                  type="email"
                  placeholder="Email Address"
                  autoComplete="email"
                  aria-describedby="email-error"
                />
                <div id="email-error" className="field-error" aria-live="polite" />
              </div>

              {/* Password Field */}
              <div className="f">
                <LockIcon />
                <input
                  ref={passwordRef}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="eye"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>

              <div className="row">
                <label>
                  <input type="checkbox" defaultChecked />
                  <span>Remember me</span>
                </label>
                <a href="/forgot-password" onClick={(e) => { e.preventDefault(); handleForgotPassword(); }}>
                  Forgot password?
                </a>
              </div>

              <button
                type="submit"
                className="btn"
                disabled={isSubmitting}
              >
                <LoginArrowIcon />
                {isSubmitting ? 'Please wait…' : 'Log In'}
              </button>
            </form>

            <div className="or">or</div>

            <button className="soc s1" onClick={handleGoogleAuth}>
              <GoogleIcon />
              Continue with Google
            </button>
            <button className="soc s2" onClick={handleGitHubAuth}>
              <GitHubIcon />
              Continue with GitHub
            </button>

            <p className="foot">
              Don't have an account? <Link to="/signup">Sign Up</Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Login;