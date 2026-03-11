// En AuthContext.tsx
import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';

interface AuthContextType {
    isAuthenticated: boolean;
    token: string | null;
    role: string | null;
    userId: string | null;
    user: { firstName: string; lastName: string; email: string; points: number } | null;
    login: (token: string, role: string, userId: string) => void;
    logout: () => void;
    refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [token, setToken] = useState<string | null>(null);
    const [role, setRole] = useState<string | null>(null);
    const [userId, setUserId] = useState<string | null>(null);
    const [user, setUser] = useState<{ firstName: string; lastName: string; email: string; points: number } | null>(null);

    const fetchProfile = async (currentToken: string) => {
        try {
            // Fetch user profile from backend (using /users/me endpoint)
            const response = await fetch(`${import.meta.env.VITE_API_URL}/users/me`, {
                headers: { Authorization: `Bearer ${currentToken}` }
            });
            if (response.ok) {
                const userData = await response.json();
                setUser(userData);
            }
        } catch (error) {
            console.error("Error fetching profile", error);
        }
    };

    useEffect(() => {
        const storedToken = localStorage.getItem('access_token');
        const storedRole = localStorage.getItem('user_role');
        const storedUserId = localStorage.getItem('user_id');

        if (storedToken) {
            setIsAuthenticated(true);
            setToken(storedToken);
            setRole(storedRole);
            setUserId(storedUserId);
            fetchProfile(storedToken);
        }
    }, []);

    const login = (newToken: string, userRole: string, userUserId: string) => {
        // 1. Update Storage Synchronously
        localStorage.setItem('access_token', newToken);
        localStorage.setItem('user_role', userRole);
        localStorage.setItem('user_id', userUserId);

        // 2. Batch State Updates (React 18 handles this, but good practice order)
        setToken(newToken);
        setRole(userRole);
        setUserId(userUserId);
        // 3. Set Authenticated LAST to trigger effect/navigate
        setIsAuthenticated(true);
        fetchProfile(newToken);
    };

    const logout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_role');
        localStorage.removeItem('user_id');
        setToken(null);
        setRole(null);
        setUserId(null);
        setUser(null);
        setIsAuthenticated(false);
        queryClient.clear();
        navigate('/');
    };

    const refreshProfile = async () => {
        if (token) {
            await fetchProfile(token);
        }
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, token, role, userId, user, login, logout, refreshProfile }}>
            {children}
        </AuthContext.Provider>
    );
}
// podré dejar token para que lo exporte el useAuth? 
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe ser usado dentro de un AuthProvider');
    }
    return context;
}

export function useToken() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useToken debe ser usado dentro de un AuthProvider');
    }
    return context.token;
}