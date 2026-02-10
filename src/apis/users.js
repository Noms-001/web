const API_BASE_URL = 'http://localhost:8080/api';

export const usersAPI = {
    // Récupérer tous les utilisateurs avec recherche
    getUsers: async (keyword = '', token) => {
        try {
            let url = `${API_BASE_URL}/users/search`;
            if (keyword) {
                url += `?keyword=${encodeURIComponent(keyword)}`;
            }

            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'Failed to fetch users');
            }
            
            return data.data;
        } catch (error) {
            throw error;
        }
    },

    // Récupérer les utilisateurs bloqués
    getBlockedUsers: async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/users/blocked`);
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'Failed to fetch blocked users');
            }
            
            return data.data;
        } catch (error) {
            throw error;
        }
    },

    // Débloquer un utilisateur par email
    unblockUser: async (email) => {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/user/${encodeURIComponent(email)}/unblock`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                },
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'Failed to unblock user');
            }
            
            return data.data;
        } catch (error) {
            throw error;
        }
    },

    // Ajouter un nouvel utilisateur (role: 10)
    addUser: async (email, nom, password, token) => {
        try {
            const role = 10; // Role toujours 10 pour les nouveaux utilisateurs
            const response = await fetch(`${API_BASE_URL}/auth/register?email=${encodeURIComponent(email)}&nom=${encodeURIComponent(nom)}&password=${encodeURIComponent(password)}&role=${role}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'Failed to add user');
            }
            
            return data.data;
        } catch (error) {
            throw error;
        }
    },

    // Synchroniser Firebase et PostgreSQL
    syncUsers: async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/sync`, {
                method: 'POST',
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'Failed to sync users');
            }
            
            return data.data;
        } catch (error) {
            throw error;
        }
    }
};