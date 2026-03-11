import React, { useId } from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export function Input({ label, error, className = '', id, ...props }: InputProps) {
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
        <div className="w-full">
            {label && (
                <label htmlFor={inputId} className="block text-sm font-medium text-gray-400 mb-2">
                    {label}
                </label>
            )}
            <input
                id={inputId}
                className={`w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:outline-none focus:border-primary-light transition-colors ${error ? 'border-danger' : ''} ${className}`}
                {...props}
            />
            {error && (
                <p className="mt-1 text-sm text-danger">{error}</p>
            )}
        </div>
    );
}
