import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import { useTheme } from '../hooks/useTheme.jsx';
import logoImg from '../assets/logo.png';
import todayImg from '../assets/today.png';
import badge1Img from '../assets/badge1.png';
import badge2Img from '../assets/badge2.png';
import badge3Img from '../assets/badge3.png';
import quoteImg from '../assets/quote.png';

/* Inline SVG icons - exactly as in reference design */
const UserIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20c.8-4 4-5.5 7.5-5.5s6.7 1.5 7.5 5.5" />
  </svg>
);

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

const UserPlusIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="9.5" cy="8" r="4" />
    <path d="M2.5 20c.8-4 3.5-5.5 7-5.5s6.2 1.5 7 5.5M19 8v6M16 11h6" />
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
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);

const MoonIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
  </svg>
);

const Signup = () => {
  const { register, loading: authLoading } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [formError, setFormError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [scale, setScale] = useState(1);
  const fullNameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);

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

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validateForm = () => {
    const errors = { fullName: '', email: '', password: '', confirmPassword: '' };
    let isValid = true;

    if (!fullNameRef.current?.value.trim()) {
      errors.fullName = 'Full name is required';
      isValid = false;
    } else if (fullNameRef.current?.value.trim().length < 2) {
      errors.fullName = 'Name must be at least 2 characters';
      isValid = false;
    }

    if (!emailRef.current?.value.trim()) {
      errors.email = 'Email is required';
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRef.current?.value.trim())) {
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

    if (!confirmPasswordRef.current?.value) {
      errors.confirmPassword = 'Please confirm your password';
      isValid = false;
    } else if (confirmPasswordRef.current?.value !== passwordRef.current?.value) {
      errors.confirmPassword = 'Passwords do not match';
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
      const result = await register({
        full_name: fullNameRef.current.value.trim(),
        email: emailRef.current.value.trim(),
        password: passwordRef.current.value
      });
      if (result.access_token) {
        navigate('/chat');
      } else {
        setFormError(result.error || 'Registration failed. Please try again.');
        if (result.error?.includes('already') || result.error?.includes('exists')) {
          setFieldErrors(prev => ({ ...prev, email: 'An account with this email already exists' }));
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
        <section className="card signup" id="signup" style={cardStyle}>
          {/* Left Panel - Signup */}
          <div className="left">
            <img className="logo" src="/assets/logo.png" alt="" />
            <div className="word">Medi<i>Mind</i></div>
            <div className="tag">Your AI Wellbeing Coach</div>
            <div className="h" style={{ top: '195px', fontSize: '32px', lineHeight: '37px' }}>
              Start Your<br />
              Wellness Journey
            </div>
            <img className="script" style={{ top: '273px' }} src="/assets/today.png" alt="Today" />

            {/* Feature badges */}
            <div className="feat" style={{ top: '381px' }}>
              <img src="/assets/badge1.png" alt="" />
              <span>Get personalized<br />mental health support</span>
            </div>
            <div className="feat" style={{ top: '456px' }}>
              <img src="/assets/badge2.png" alt="" />
              <span>Track your mood &amp;<br />progress</span>
            </div>
            <div className="feat" style={{ top: '531px' }}>
              <img src="/assets/badge3.png" alt="" />
              <span>A supportive space,<br />always</span>
            </div>

            <img style={{ left: '35px', top: '635px' }} src="/assets/quote.png" alt="Mindful today… Stronger tomorrow" />
          </div>

          {/* Right Panel - Signup */}
          <div className={`right${theme === "dark" ? " dark" : ""}`}>
            <button
              className="tog"
              data-theme-toggle
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            >
              {theme === 'light' ? <MoonIcon /> : <SunIcon />}
            </button>

            <h1>Create Account ✨</h1>
            <p className="sub"><b>Join MediMind and take the first step</b><br />towards a better you</p>

            <form className="fs" onSubmit={(e) => handleSubmit(e)}>
              {/* Full Name Field */}
              <div className="f">
                <UserIcon />
                <input
                  ref={fullNameRef}
                  placeholder="Full Name"
                  autoComplete="name"
                />
              </div>

              {/* Email Field */}
              <div className="f">
                <MailIcon />
                <input
                  ref={emailRef}
                  type="email"
                  placeholder="Email Address"
                  autoComplete="email"
                />
              </div>

              {/* Password Field */}
              <div className="f">
                <LockIcon />
                <input
                  ref={passwordRef}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  autoComplete="new-password"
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

              {/* Confirm Password Field */}
              <div className="f">
                <LockIcon />
                <input
                  ref={confirmPasswordRef}
                  type={showConfirmPassword ? 'text' : 'password'}
                  placeholder="Confirm Password"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="eye"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>

              <button
                type="submit"
                className="btn"
                disabled={isSubmitting}
              >
                <UserPlusIcon />
                {isSubmitting ? 'Please wait…' : 'Sign Up'}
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
              Already have an account? <Link to="/login">Log In</Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Signup;