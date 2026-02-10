const API_BASE_URL = 'http://localhost:8080/api';

export const paramsAPI = {
    // Récupérer les paramètres
    getParams: async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/params`);
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'Failed to fetch parameters');
            }
            
            return data.data;
        } catch (error) {
            throw error;
        }
    },

    // Mettre à jour les paramètres
    updateParams: async (maxAttemps, sessionDuration) => {
        try {
            const response = await fetch(`${API_BASE_URL}/params?maxAttemps=${maxAttemps}&sessionDuration=${sessionDuration}`, {
                method: 'PUT',
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'Failed to update parameters');
            }
            
            return data.data;
        } catch (error) {
            throw error;
        }
    }
};