import React from 'react';

const MapLogo = ({ width = 140, height = 130 }) => (
  <svg
    width={width}
    height={height}
    viewBox="0 0 140 130"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="Logo PiendaEmpleo - Mapa de Piendamó"
  >
    {/* Background shape resembling Cauca/Piendamó region */}
    <path
      d="M30 20 L45 10 L65 8 L85 12 L105 18 L118 32 L122 50 L115 68 L108 82 L95 98 L78 112 L60 118 L42 110 L28 96 L18 78 L14 58 L20 38 Z"
      fill="#1A2E4A"
      stroke="#2A4A6E"
      strokeWidth="2"
    />
    {/* Inner region detail */}
    <path
      d="M40 28 L55 20 L72 18 L88 22 L100 34 L104 50 L98 66 L90 78 L75 90 L58 94 L44 86 L34 72 L28 56 L32 40 Z"
      fill="#1E3A5F"
      opacity="0.6"
    />

    {/* Network connection lines */}
    <line x1="70" y1="35" x2="45" y2="55" stroke="#E8751A" strokeWidth="1.5" opacity="0.8" />
    <line x1="70" y1="35" x2="95" y2="52" stroke="#E8751A" strokeWidth="1.5" opacity="0.8" />
    <line x1="45" y1="55" x2="55" y2="80" stroke="#E8751A" strokeWidth="1.5" opacity="0.8" />
    <line x1="95" y1="52" x2="85" y2="78" stroke="#E8751A" strokeWidth="1.5" opacity="0.8" />
    <line x1="55" y1="80" x2="85" y2="78" stroke="#E8751A" strokeWidth="1.5" opacity="0.8" />
    <line x1="45" y1="55" x2="95" y2="52" stroke="#E8751A" strokeWidth="1" opacity="0.4" />
    <line x1="70" y1="35" x2="55" y2="80" stroke="#E8751A" strokeWidth="1" opacity="0.4" />
    <line x1="70" y1="35" x2="85" y2="78" stroke="#E8751A" strokeWidth="1" opacity="0.4" />

    {/* Main hub node (Piendamó center) */}
    <circle cx="70" cy="35" r="7" fill="#E8751A" />
    <circle cx="70" cy="35" r="4" fill="#FFB347" />
    <circle cx="70" cy="35" r="2" fill="#FFF" />

    {/* Secondary nodes */}
    <circle cx="45" cy="55" r="5" fill="#E8751A" opacity="0.9" />
    <circle cx="45" cy="55" r="2.5" fill="#FFB347" />

    <circle cx="95" cy="52" r="5" fill="#E8751A" opacity="0.9" />
    <circle cx="95" cy="52" r="2.5" fill="#FFB347" />

    <circle cx="55" cy="80" r="5" fill="#E8751A" opacity="0.9" />
    <circle cx="55" cy="80" r="2.5" fill="#FFB347" />

    <circle cx="85" cy="78" r="5" fill="#E8751A" opacity="0.9" />
    <circle cx="85" cy="78" r="2.5" fill="#FFB347" />

    {/* Smaller accent nodes */}
    <circle cx="62" cy="62" r="3" fill="#E8751A" opacity="0.6" />
    <circle cx="78" cy="62" r="3" fill="#E8751A" opacity="0.6" />
    <circle cx="38" cy="38" r="2.5" fill="#E8751A" opacity="0.5" />
    <circle cx="100" cy="68" r="2.5" fill="#E8751A" opacity="0.5" />

    {/* Glow effect on main node */}
    <circle cx="70" cy="35" r="12" fill="#E8751A" opacity="0.15" />
  </svg>
);

export default MapLogo;
