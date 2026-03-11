
export interface HttpRequest {
    path: string;
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    body?: any;
    token?: string;
}

export class HttpClient {
    private baseUrl: string;

    constructor() {
        this.baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    }

    async request<T>({ path, method = 'GET', body, token }: HttpRequest): Promise<T> {
        const headers: HeadersInit = {
            'Content-Type': 'application/json',
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config: RequestInit = {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined,
        };

        try {
            const response = await fetch(`${this.baseUrl}${path}`, config);

            // Handle 401 Unauthorized globally if needed (e.g. redirect to login)
            if (response.status === 401) {
                // console.warn("Unauthorized access");
            }

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || `Request failed with status ${response.status}`);
            }

            // Return null for 204 No Content
            if (response.status === 204) {
                return null as unknown as T;
            }

            return response.json();
        } catch (error) {
            console.error(`HTTP request failed: ${method} ${path}`, error);
            throw error;
        }
    }

    async get<T>(path: string, token?: string): Promise<T> {
        return this.request<T>({ path, method: 'GET', token });
    }

    async post<T>(path: string, body: any, token?: string): Promise<T> {
        return this.request<T>({ path, method: 'POST', body, token });
    }

    async put<T>(path: string, body: any, token?: string): Promise<T> {
        return this.request<T>({ path, method: 'PUT', body, token });
    }

    async patch<T>(path: string, body: any, token?: string): Promise<T> {
        return this.request<T>({ path, method: 'PATCH', body, token });
    }

    async delete<T>(path: string, token?: string): Promise<T> {
        return this.request<T>({ path, method: 'DELETE', token });
    }
}

export const httpClient = new HttpClient();
