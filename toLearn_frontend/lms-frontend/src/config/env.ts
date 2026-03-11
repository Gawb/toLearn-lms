/**
 * Configuración de Variables de Entorno
 * 
 * Centraliza el acceso a las variables de entorno de Vite
 * y valida que las variables críticas estén definidas.
 */

interface EnvConfig {
    API_URL: string;
    IS_DEVELOPMENT: boolean;
    IS_PRODUCTION: boolean;
}

function getEnvVar(key: string, defaultValue?: string): string {
    const value = import.meta.env[key] || defaultValue;

    if (!value) {
        throw new Error(`Variable de entorno ${key} no está definida`);
    }

    return value;
}

export const env: EnvConfig = {
    API_URL: getEnvVar('VITE_API_URL'),
    IS_DEVELOPMENT: import.meta.env.DEV,
    IS_PRODUCTION: import.meta.env.PROD
};

// Validación al inicializar
if (!env.API_URL) {
    console.error('⚠️ VITE_API_URL no está configurada. Verifica tu archivo .env');
}
