const API_BASE_URL = 'http://localhost:8080/api/auth';

export const authAPI = {
    // Login avec PostgreSQL
    loginWithPostgres: async (email, password) => {
        try {
            const response = await fetch(`${API_BASE_URL}/postgres/login?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'Login failed');
            }
            
            // Stocker le token dans localStorage
            localStorage.setItem('token', data.data);
            return data.data;
        } catch (error) {
            throw error;
        }
    },

    // Register un nouvel utilisateur
    register: async (email, nom, password) => {
        try {
            // Role est toujours 20 pour le register
            const role = 20;
            const response = await fetch(`${API_BASE_URL}/register?email=${encodeURIComponent(email)}&nom=${encodeURIComponent(nom)}&password=${encodeURIComponent(password)}&role=${role}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'Registration failed');
            }
            
            return data.data;
        } catch (error) {
            throw error;
        }
    },

    // Récupérer l'utilisateur connecté
    getCurrentUser: async () => {
        try {
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('No token found');
            }

            const response = await fetch(`${API_BASE_URL}/me`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'Failed to get user');
            }
            
            return data.data;
        } catch (error) {
            throw error;
        }
    },

    // Vérifier si l'utilisateur est connecté et a le bon rôle
    checkAuth: async () => {
        try {
            const user = await authAPI.getCurrentUser();
            
            // Vérifier si le rôle est >= 20
            if (user.role >= 20) {
                return user;
            } else {
                localStorage.removeItem('token');
                throw new Error('User does not have required permissions');
            }
        } catch (error) {
            throw error;
        }
    },

    // Déconnexion
    logout: () => {
        localStorage.removeItem('token');
    },

    // Vérifier si l'utilisateur a un token
    isAuthenticated: () => {
        return !!localStorage.getItem('token');
    }
};