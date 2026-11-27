const Logo = ({ size = 'default', className = '' }) => {
  const sizes = {
    small: { width: 32, height: 32, iconSize: 18, fontSize: '1.125rem' },
    default: { width: 48, height: 48, iconSize: 28, fontSize: '1.5rem' },
    large: { width: 64, height: 64, iconSize: 36, fontSize: '2rem' },
  };

  const { width, height, iconSize, fontSize } = sizes[size];

  return (
    <div className={`brand-logo ${className}`} style={{ '--logo-size': `${width}px` }}>
      <div
        className="brand-logo__icon"
        style={{ width: `${width}px`, height: `${height}px`, borderRadius: 'var(--radius-lg)' }}
      >
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
          <path d="M5 12a7 7 0 0 1 14 0v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5Z" />
          <path d="M9 15h6" />
          <path d="M12 12v6" />
        </svg>
      </div>
      <span className="brand-logo__text" style={{ fontSize }}>MediMind</span>
    </div>
  );
};

export default Logo;