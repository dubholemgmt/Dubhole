import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {}

export const CheckCheckIcon: React.FC<IconProps> = (props) => (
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
    <path d="M18 6 7 17l-5-5" />
    <path d="m22 6-11 11-4-4" />
  </svg>
);