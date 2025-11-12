import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {}

export const UnarchiveIcon: React.FC<IconProps> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <polyline points="21 8 21 21 3 21 3 8" />
    <rect x="1" y="3" width="22" height="5" />
    <line x1="12" y1="16" x2="12" y2="10" />
    <polyline points="15 13 12 10 9 13" />
  </svg>
);
