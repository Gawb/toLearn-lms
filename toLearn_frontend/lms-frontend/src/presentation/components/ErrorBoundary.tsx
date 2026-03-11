import { Component, type ErrorInfo, type ReactNode } from 'react';
import { useLanguage } from '@presentation/context/LanguageContext';

interface ErrorBoundaryProps {
    children: ReactNode;
    fallback?: ReactNode;
    translations?: {
        title: string;
        desc: string;
        reload: string;
    };
}

interface ErrorBoundaryState {
    hasError: boolean;
    error?: Error;
}

/**
 * ErrorBoundary Component
 * Catches JavaScript errors anywhere in child component tree
 */
class ErrorBoundaryClass extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
    constructor(props: ErrorBoundaryProps) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
        console.error('Error Boundary caught an error:', error, errorInfo);
    }

    render(): ReactNode {
        if (this.state.hasError) {
            if (this.props.fallback) {
                return this.props.fallback;
            }

            const t = this.props.translations || {
                title: '¡Oops! Algo salió mal',
                desc: 'Lo sentimos, ha ocurrido un error inesperado.',
                reload: 'Recargar página'
            };

            return (
                <div className="flex flex-col items-center justify-center min-h-[100vh] p-8 text-center bg-background">
                    <h1 className="text-3xl font-bold mb-4 text-danger">
                        {t.title}
                    </h1>
                    <p className="mb-6 text-gray-400">
                        {t.desc}
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-6 py-3 bg-primary text-white font-medium rounded-lg hover:bg-primary/90 transition-colors"
                    >
                        {t.reload}
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default function ErrorBoundary(props: Omit<ErrorBoundaryProps, 'translations'>) {
    const { t } = useLanguage();

    const translations = {
        title: t.COMMON.ERROR_BOUNDARY_TITLE || '¡Oops! Algo salió mal',
        desc: t.COMMON.ERROR_BOUNDARY_DESC || 'Lo sentimos, ha ocurrido un error inesperado.',
        reload: t.COMMON.RELOAD_PAGE || 'Recargar página'
    };

    return <ErrorBoundaryClass {...props} translations={translations} />;
}
