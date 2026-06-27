import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg
            {...props}
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <defs>
                <linearGradient id="glow-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#4f46e5" />
                    <stop offset="50%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
                <linearGradient id="house-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="100%" stopColor="#f8fafc" />
                </linearGradient>
            </defs>
            
            {/* Outer Hexagon Crest with gradient stroke */}
            <path
                d="M24 2L6 12.5v21L24 44l18-10.5v-21L24 2z"
                fill="url(#glow-grad)"
            />
            
            {/* Inner Darker Hexagon to create a double ring effect */}
            <path
                d="M24 5.5L9.5 14v20L24 40.5l14.5-6.5v-20L24 5.5z"
                fill="#1e1b4b"
                opacity="0.95"
            />
            
            {/* Stylized Modern Eco-House and Community */}
            <path
                d="M24 13L14 22h4v10h4V24h4v8h4V22h4l-10-9z"
                fill="url(#house-grad)"
            />
            
            {/* Eco Leaf / Sun symbol over the house representing 'Bumi' (Earth/Nature) */}
            <circle cx="24" cy="18" r="2.5" fill="#10b981" />
            
            {/* Elegant glowing lines beneath representing roads/community pathways */}
            <path
                d="M17 35.5c4-2 10-2 14 0"
                stroke="url(#glow-grad)"
                strokeWidth="1.5"
                strokeLinecap="round"
            />
            <path
                d="M19 38.5c3-1.5 7-1.5 10 0"
                stroke="#3b82f6"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.7"
            />
        </svg>
    );
}
