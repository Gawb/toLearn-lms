/**
 * JWT Payload Structure
 * Represents the data stored in the JWT token
 */
export interface JwtPayload {
    sub: string;      // User ID
    email: string;    // User email
    role: string;     // User role
    firstName?: string; // User first name (optional)
    lastName?: string;  // User last name (optional)
    iat?: number;     // Issued at (timestamp)
    exp?: number;     // Expiration (timestamp)
}

/**
 * Authenticated User
 * Represents the user object attached to requests after JWT validation
 */
export interface AuthenticatedUser {
    sub: string;
    email: string;
    role: string;
    firstName?: string;
    lastName?: string;
}
