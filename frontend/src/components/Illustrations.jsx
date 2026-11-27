/**
 * MediMind Illustrations
 * Brain icon and landscape illustration for the branding panel
 */

// Brain-inspired logo icon for the branding
export const BrainIcon = ({ size = 28, strokeWidth = 2, className = '', ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
    {...props}
  >
    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
    <path d="M5 12a7 7 0 0 1 14 0v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5Z" />
    <path d="M9 15h6" />
    <path d="M12 12v6" />
  </svg>
);

// Detailed brain illustration for larger displays
export const BrainDetailed = ({ className = '', ...props }) => (
  <svg
    width="120"
    height="120"
    viewBox="0 0 120 120"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
    {...props}
  >
    <defs>
      <linearGradient id="brainGradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.8" />
        <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.8" />
      </linearGradient>
    </defs>
    {/* Main brain shape */}
    <path
      d="M60 10
         C30 10, 10 30, 10 60
         C10 90, 30 110, 60 110
         C90 110, 110 90, 110 60
         C110 30, 90 10, 60 10 Z"
      stroke="url(#brainGradient)"
      strokeWidth="2"
      fill="none"
    />
    {/* Left hemisphere folds */}
    <path d="M35 40 Q30 55, 35 70" stroke="url(#brainGradient)" strokeWidth="1.5" fill="none" opacity="0.6" />
    <path d="M30 50 Q25 65, 30 80" stroke="url(#brainGradient)" strokeWidth="1" fill="none" opacity="0.4" />
    <path d="M40 35 Q35 50, 40 65" stroke="url(#brainGradient)" strokeWidth="1.5" fill="none" opacity="0.5" />
    <path d="M45 30 Q40 45, 45 60" stroke="url(#brainGradient)" strokeWidth="1" fill="none" opacity="0.4" />

    {/* Right hemisphere folds */}
    <path d="M85 40 Q90 55, 85 70" stroke="url(#brainGradient)" strokeWidth="1.5" fill="none" opacity="0.6" />
    <path d="M90 50 Q95 65, 90 80" stroke="url(#brainGradient)" strokeWidth="1" fill="none" opacity="0.4" />
    <path d="M80 35 Q85 50, 80 65" stroke="url(#brainGradient)" strokeWidth="1.5" fill="none" opacity="0.5" />
    <path d="M75 30 Q80 45, 75 60" stroke="url(#brainGradient)" strokeWidth="1" fill="none" opacity="0.4" />

    {/* Center line */}
    <path d="M60 25 Q60 60, 60 95" stroke="url(#brainGradient)" strokeWidth="1.5" fill="none" opacity="0.3" strokeDasharray="8 4" />

    {/* Sparkles */}
    <circle cx="30" cy="35" r="2" fill="#ec4899" opacity="0.8" />
    <circle cx="90" cy="30" r="1.5" fill="#3b82f6" opacity="0.8" />
    <circle cx="40" cy="85" r="1.5" fill="#8b5cf6" opacity="0.8" />
    <circle cx="85" cy="88" r="2" fill="#ec4899" opacity="0.8" />
    <circle cx="55" cy="25" r="1" fill="#a78bfa" opacity="0.8" />
    <circle cx="65" cy="28" r="1" fill="#a78bfa" opacity="0.8" />
  </svg>
);

// Landscape illustration for the branding panel - person sitting looking at sunset between mountains
// Used as a full-panel background image
export const BrandBackgroundIllustration = ({ className = '', ...props }) => (
  <svg
    width="100%"
    height="100%"
    viewBox="0 0 520 400"
    fill="none"
    preserveAspectRatio="xMidYMid slice"
    className={className}
    aria-hidden="true"
    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
    {...props}
  >
    <defs>
      {/* Sky gradient */}
      <linearGradient id="skyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#0a0a1a" />
        <stop offset="30%" stopColor="#1a0b2e" />
        <stop offset="60%" stopColor="#2d1b4e" />
        <stop offset="85%" stopColor="#4c1d95" />
        <stop offset="100%" stopColor="#6d28d9" />
      </linearGradient>

      {/* Mountain gradients */}
      <linearGradient id="mountainFar" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#1a0b2e" />
        <stop offset="100%" stopColor="#0f0f1a" />
      </linearGradient>
      <linearGradient id="mountainMid" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#2d1b4e" />
        <stop offset="100%" stopColor="#1a0b2e" />
      </linearGradient>
      <linearGradient id="mountainNear" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#4c1d95" />
        <stop offset="100%" stopColor="#2d1b4e" />
      </linearGradient>
      <linearGradient id="groundGradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#3b2a5c" />
        <stop offset="100%" stopColor="#1a0b2e" />
      </linearGradient>

      {/* Sunset gradient */}
      <radialGradient id="sunGradient" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fbbf24" stopOpacity="1" />
        <stop offset="30%" stopColor="#f97316" stopOpacity="0.9" />
        <stop offset="60%" stopColor="#ec4899" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
      </radialGradient>

      {/* Glow effects */}
      <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="8" result="coloredBlur" />
        <feMerge>
          <feMergeNode in="coloredBlur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>

      <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="4" result="coloredBlur" />
        <feMerge>
          <feMergeNode in="coloredBlur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>

    {/* Sky background */}
    <rect width="520" height="400" fill="url(#skyGradient)" />

    {/* Stars */}
    <g fill="white" opacity="0.7">
      <circle cx="50" cy="60" r="1" />
      <circle cx="120" cy="35" r="0.5" />
      <circle cx="200" cy="80" r="1" />
      <circle cx="280" cy="45" r="0.5" />
      <circle cx="350" cy="70" r="1" />
      <circle cx="420" cy="55" r="0.5" />
      <circle cx="480" cy="90" r="1" />
      <circle cx="80" cy="100" r="0.5" />
      <circle cx="180" cy="120" r="1" />
      <circle cx="300" cy="110" r="0.5" />
      <circle cx="400" cy="130" r="1" />
      <circle cx="150" cy="140" r="0.5" />
      <circle cx="250" cy="150" r="1" />
      <circle cx="380" cy="125" r="0.5" />
      <circle cx="460" cy="145" r="1" />
    </g>

    {/* Far mountains */}
    <path
      d="M-50 280 Q100 200 200 250 Q300 180 400 220 Q500 280 570 280 L570 450 L-50 450 Z"
      fill="url(#mountainFar)"
      opacity="0.6"
    />

    {/* Mid mountains */}
    <path
      d="M-50 320 Q100 240 200 290 Q300 220 400 260 Q500 300 570 300 L570 450 L-50 450 Z"
      fill="url(#mountainMid)"
      opacity="0.8"
    />

    {/* Near mountains */}
    <path
      d="M-50 350 Q100 260 200 310 Q300 240 400 280 Q500 320 570 320 L570 450 L-50 450 Z"
      fill="url(#mountainNear)"
    />

    {/* Sun */}
    <circle
      cx="260"
      cy="140"
      r="50"
      fill="url(#sunGradient)"
      filter="url(#glow)"
    />

    {/* Sun inner glow */}
    <circle
      cx="260"
      cy="140"
      r="30"
      fill="#fbbf24"
      opacity="0.4"
      filter="url(#softGlow)"
    />

    {/* Sun reflection on mountains */}
    <path
      d="M180 200 Q260 160 340 200"
      stroke="#fbbf24"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.3"
      filter="url(#softGlow)"
      fill="none"
    />

    {/* Ground */}
    <path
      d="M-50 350 Q150 330 260 350 Q370 370 570 350 L570 450 L-50 450 Z"
      fill="url(#groundGradient)"
    />

    {/* Foreground grass/rocks */}
    <g fill="#1a0b2e" opacity="0.8">
      <path d="M20 350 Q30 330 40 350 Q50 370 60 350 L60 450 L20 450 Z" />
      <path d="M460 350 Q470 330 480 350 Q490 370 500 350 L500 450 L460 450 Z" />
    </g>

    {/* Person sitting */}
    <g transform="translate(260, 300)">
      {/* Shadow */}
      <ellipse
        cx="0"
        cy="40"
        rx="35"
        ry="8"
        fill="#0a0a1a"
        opacity="0.3"
      />

      {/* Legs */}
      <g fill="#1a0b2e">
        <path d="M-20 0 L-25 40" stroke="#1a0b2e" strokeWidth="12" strokeLinecap="round" />
        <path d="M20 0 L25 40" stroke="#1a0b2e" strokeWidth="12" strokeLinecap="round" />
        {/* Feet */}
        <ellipse cx="-25" cy="40" rx="8" ry="4" />
        <ellipse cx="25" cy="40" rx="8" ry="4" />
      </g>

      {/* Body */}
      <g fill="#1a0b2e">
        <path d="M-20 0 Q-30 -40 -20 -80" stroke="#1a0b2e" strokeWidth="20" strokeLinecap="round" fill="none" />
        <path d="M20 0 Q30 -40 20 -80" stroke="#1a0b2e" strokeWidth="20" strokeLinecap="round" fill="none" />
        {/* Torso */}
        <path d="M-15 0 Q-15 -50 0 -60 Q15 -50 15 0 Z" />
      </g>

      {/* Head */}
      <g fill="#1a0b2e">
        <ellipse cx="0" cy="-100" rx="22" ry="25" />
        {/* Hair */}
        <path d="M-22 -120 Q-30 -130 -10 -140 Q10 -130 22 -120 Z" fill="#0f0f1a" />
      </g>

      {/* Face hint - looking at sunset */}
      <g fill="#0a0a1a">
        <ellipse cx="-8" cy="-105" rx="3" ry="2" />  {/* Left eye */}
        <ellipse cx="8" cy="-105" rx="3" ry="2" />   {/* Right eye */}
      </g>

      {/* Ear buds/headphones hint */}
      <g stroke="#7c3aed" strokeWidth="2" fill="none" opacity="0.6">
        <path d="M-28 -90 Q-35 -100 -28 -110" />
        <path d="M28 -90 Q35 -100 28 -110" />
      </g>
    </g>

    {/* Floating particles/motes */}
    <g fill="#fbbf24" opacity="0.4">
      <circle cx="100" cy="200" r="1.5" />
      <circle cx="200" cy="180" r="1" />
      <circle cx="300" cy="220" r="1.5" />
      <circle cx="400" cy="190" r="1" />
      <circle cx="150" cy="250" r="1" />
      <circle cx="350" cy="260" r="1" />
      <circle cx="450" cy="240" r="1.5" />
    </g>
  </svg>
);

// Keep the old export for backward compatibility
export const BrainIllustration = BrandBackgroundIllustration;

export default BrainIllustration;