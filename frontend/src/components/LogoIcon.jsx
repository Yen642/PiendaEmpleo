import React from 'react';

/**
 * Minimalist PiendaEmpleo logo — briefcase icon on green rounded background
 * Usage: <LogoIcon className="db-logo" />
 */
const LogoIcon = ({ className, style }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 40 40"
    fill="none"
    className={className}
    style={style}
    aria-label="PiendaEmpleo"
  >
    {/* Green rounded background */}
    <rect width="40" height="40" rx="10" fill="#008000" />
    {/* Briefcase body */}
    <rect x="7" y="17" width="26" height="16" rx="3" stroke="white" strokeWidth="2.5" />
    {/* Briefcase handle */}
    <path
      d="M15 17v-3a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3"
      stroke="white"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Center horizontal divider */}
    <line x1="7" y1="25" x2="33" y2="25" stroke="white" strokeWidth="2" strokeLinecap="round" />
    {/* Center clasp */}
    <rect x="17.5" y="22.5" width="5" height="5" rx="1" stroke="white" strokeWidth="2" />
  </svg>
);

export default LogoIcon;
