import React from 'react';


interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'danger' | 'outline' | 'ghost';
    isLoading?: boolean;
    icon?: React.ReactNode;
}

export function Button({
    children,
    variant = 'primary',
    isLoading = false,
    icon,
    className = '',
    disabled,
    ...props
}: ButtonProps) {

    const baseStyles = "px-4 py-2 rounded-lg font-bold transition flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-70";

    const variants = {
        primary: "bg-primary hover:bg-primary-hover text-white shadow-lg",
        danger: "bg-danger hover:bg-danger-hover text-white shadow-lg",
        outline: "border-2 border-gray-600 text-gray-300 hover:border-primary-light hover:text-white",
        ghost: "bg-transparent hover:bg-gray-700 text-gray-400 hover:text-white"
    };

    return (
        <button
            className={`${baseStyles} ${variants[variant]} ${className}`}
            disabled={disabled || isLoading}
            {...props}
        >
            {isLoading ? (
                <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"></span>
            ) : icon ? (
                <span className="text-lg">{icon}</span>
            ) : null}
            {isLoading ? 'Cargando...' : children}
        </button>
    );
}
