import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {}

export const AIToolsIcon: React.FC<IconProps> = (props) => (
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
        <path d="M12 3c-1.1 0-2 .9-2 2v2h4V5c0-1.1-.9-2-2-2z"/>
        <path d="M15.5 8H8.5c-1.1 0-2 .9-2 2v5.5c0 1.1.9 2 2 2h7c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2z"/>
        <path d="m15 12-2 3-2-3"/>
        <path d="M3 13.5h3"/>
        <path d="M18 13.5h3"/>
        <path d="M12 19.5v3"/>
    </svg>
);
