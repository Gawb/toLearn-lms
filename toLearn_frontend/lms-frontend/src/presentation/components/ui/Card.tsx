import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
}

export function Card({ children, className = '', onClick }: CardProps) {
    return (
        <div
            onClick={onClick}
            className={`bg-background-card border border-gray-700 rounded-xl shadow-lg p-6 ${className}`}
        >
            {children}
        </div>
    );
}
