/**
 * User Role Enum
 * Defines all possible user roles in the system
 */
export enum UserRole {
    ADMIN = 'admin',
    TEACHER = 'teacher',
    STUDENT = 'student',
    REVIEWER = 'reviewer',
}

/**
 * Normalize role to lowercase for consistent comparison
 */
export function normalizeRole(role: string): string {
    return role.toLowerCase();
}

/**
 * Check if user has one of the allowed roles
 */
export function hasRole(userRole: string, allowedRoles: string[]): boolean {
    return allowedRoles.map(normalizeRole).includes(normalizeRole(userRole));
}
