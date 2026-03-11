/**
 * Tipos de errores de la aplicación
 */
export const ErrorType = {
    /** Error de validación de datos (400) */
    VALIDATION_ERROR: 'VALIDATION_ERROR',
    /** Token expirado o inválido (401) */
    UNAUTHORIZED: 'UNAUTHORIZED',
    /** Sin permisos para la acción (403) */
    FORBIDDEN: 'FORBIDDEN',
    /** Recurso no encontrado (404) */
    NOT_FOUND: 'NOT_FOUND',
    /** Conflicto, ej: ya inscrito (409) */
    CONFLICT: 'CONFLICT',
    /** Error interno del servidor (500) */
    SERVER_ERROR: 'SERVER_ERROR',
    /** Sin conexión a internet */
    NETWORK_ERROR: 'NETWORK_ERROR',
    /** Error desconocido */
    UNKNOWN: 'UNKNOWN'
} as const;

export type ErrorType = typeof ErrorType[keyof typeof ErrorType];

/**
 * Estructura estándar de error de la aplicación
 */
export interface AppError {
    /** Tipo de error */
    type: ErrorType;
    /** Mensaje descriptivo para el usuario */
    message: string;
    /** Detalles adicionales para errores de validación */
    details?: Record<string, string[]>;
    /** Código HTTP del error */
    statusCode?: number;
    /** Mensaje original del error (para debugging) */
    originalMessage?: string;
}

/**
 * Type guard para verificar si un objeto es un AppError
 */
export function isAppError(error: unknown): error is AppError {
    return (
        typeof error === 'object' &&
        error !== null &&
        'type' in error &&
        'message' in error &&
        Object.values(ErrorType).includes((error as AppError).type)
    );
}
