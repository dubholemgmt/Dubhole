import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {}

export const GoogleDriveIcon: React.FC<IconProps> = (props) => (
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
    <path d="M17.6,11.3,12,21.9,6.4,11.3" />
    <path d="M22,11.3,16.4,2,7.6,2,2,11.3" />
    <path d="M12,2,7.6,11.3H16.4Z" />
  </svg>
);