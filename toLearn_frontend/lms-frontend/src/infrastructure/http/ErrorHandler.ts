import axios from 'axios';
import { ErrorType, type AppError } from './ErrorTypes';

/**
 * Mensajes de error por defecto según el tipo
 */
const DEFAULT_ERROR_MESSAGES: Record<ErrorType, string> = {
    [ErrorType.VALIDATION_ERROR]: 'Los datos ingresados no son válidos',
    [ErrorType.UNAUTHORIZED]: 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente',
    [ErrorType.FORBIDDEN]: 'No tienes permisos para realizar esta acción',
    [ErrorType.NOT_FOUND]: 'El recurso solicitado no fue encontrado',
    [ErrorType.CONFLICT]: 'Ya existe un conflicto con esta operación',
    [ErrorType.SERVER_ERROR]: 'Error del servidor. Por favor, intenta más tarde',
    [ErrorType.NETWORK_ERROR]: 'Sin conexión a internet. Verifica tu conexión',
    [ErrorType.UNKNOWN]: 'Ha ocurrido un error inesperado'
};

/**
 * Clase para parsear y manejar errores de forma centralizada
 */
export class ErrorHandler {
    /**
     * Convierte cualquier error en un AppError estructurado
     */
    static parseError(error: unknown): AppError {
        // Si ya es un AppError, retornarlo
        if (this.isAppError(error)) {
            return error;
        }

        // Error de Axios (HTTP)
        if (axios.isAxiosError(error)) {
            return this.parseAxiosError(error);
        }

        // Error de red
        if (error instanceof Error && error.message === 'Network Error') {
            return {
                type: ErrorType.NETWORK_ERROR,
                message: DEFAULT_ERROR_MESSAGES[ErrorType.NETWORK_ERROR]
            };
        }

        // Error genérico de JavaScript
        if (error instanceof Error) {
            return {
                type: ErrorType.UNKNOWN,
                message: error.message || DEFAULT_ERROR_MESSAGES[ErrorType.UNKNOWN],
                originalMessage: error.message
            };
        }

        // Error completamente desconocido
        return {
            type: ErrorType.UNKNOWN,
            message: DEFAULT_ERROR_MESSAGES[ErrorType.UNKNOWN],
            originalMessage: typeof error === 'string' ? error : JSON.stringify(error)
        };
    }

    /**
     * Parsea errores específicos de Axios
     */
    private static parseAxiosError(error: any): AppError {
        const status = error.response?.status;
        const data = error.response?.data;

        // Extraer mensaje del backend si existe
        const backendMessage = data?.message || data?.error || data?.msg;

        switch (status) {
            case 400:
                return {
                    type: ErrorType.VALIDATION_ERROR,
                    message: backendMessage || DEFAULT_ERROR_MESSAGES[ErrorType.VALIDATION_ERROR],
                    details: data?.errors || data?.validationErrors,
                    statusCode: 400
                };

            case 401:
                return {
                    type: ErrorType.UNAUTHORIZED,
                    message: DEFAULT_ERROR_MESSAGES[ErrorType.UNAUTHORIZED],
                    statusCode: 401
                };

            case 403:
                return {
                    type: ErrorType.FORBIDDEN,
                    message: backendMessage || DEFAULT_ERROR_MESSAGES[ErrorType.FORBIDDEN],
                    statusCode: 403
                };

            case 404:
                return {
                    type: ErrorType.NOT_FOUND,
                    message: backendMessage || DEFAULT_ERROR_MESSAGES[ErrorType.NOT_FOUND],
                    statusCode: 404
                };

            case 409:
                return {
                    type: ErrorType.CONFLICT,
                    message: backendMessage || DEFAULT_ERROR_MESSAGES[ErrorType.CONFLICT],
                    statusCode: 409
                };

            case 500:
            case 502:
            case 503:
            case 504:
                return {
                    type: ErrorType.SERVER_ERROR,
                    // Allow showing backend message if it exists (useful for debugging safe errors exposed by backend)
                    // If backend is strict, it won't send a message property, so default applies.
                    message: backendMessage || DEFAULT_ERROR_MESSAGES[ErrorType.SERVER_ERROR],
                    statusCode: status
                };

            default:
                return {
                    type: ErrorType.UNKNOWN,
                    message: backendMessage || DEFAULT_ERROR_MESSAGES[ErrorType.UNKNOWN],
                    statusCode: status,
                    originalMessage: backendMessage
                };
        }
    }

    /**
     * Type guard para verificar si un objeto es un AppError
     */
    private static isAppError(error: unknown): error is AppError {
        return (
            typeof error === 'object' &&
            error !== null &&
            'type' in error &&
            'message' in error &&
            Object.values(ErrorType).includes((error as AppError).type)
        );
    }

    /**
     * Obtiene un mensaje descriptivo para mostrar al usuario
     */
    static getUserMessage(error: AppError): string {
        // Si hay detalles de validación, formatearlos
        if (error.details && Object.keys(error.details).length > 0) {
            const detailMessages = Object.entries(error.details)
                .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
                .join('; ');
            return `${error.message}. ${detailMessages}`;
        }

        return error.message;
    }

    /**
     * Determina si se debe hacer auto-logout basado en el error
     */
    static shouldLogout(error: AppError): boolean {
        return error.type === ErrorType.UNAUTHORIZED;
    }
}
