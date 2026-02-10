const API_BASE_URL = 'http://localhost:8081/api';

export const signalementApi = {
    // Récupérer tous les signalements
    async getAllSignalements() {
        const response = await fetch(`${API_BASE_URL}/signalements`);
        const result = await response.json();
        if (!result.success) throw new Error(result.error);
        return result.data;
    },

    // Récupérer les statistiques
    async getStats() {
        const response = await fetch(`${API_BASE_URL}/signalements/stats`);
        const result = await response.json();
        if (!result.success) throw new Error(result.error);
        return result.data;
    },

    // Ajouter cette méthode pour récupérer les statuts
    async getStatuts(token) {
        const allStatuses = [
            { id: 2, nom: 'Nouveau', ordre: 20 },
            { id: 3, nom: 'Validé', ordre: 30 },
            { id: 4, nom: 'En cours', ordre: 40 },
            { id: 5, nom: 'Terminé', ordre: 50 },
            { id: 1, nom: 'Refusé', ordre: 10 }
        ];
        return allStatuses;
    },

    // Récupérer les types de signalement
    async getTypesSignalement() {
        const response = await fetch(`${API_BASE_URL}/types-signalement`);
        const result = await response.json();
        if (!result.success) throw new Error(result.error);
        return result.data;
    },

    // Récupérer les délais moyens
    async getAverageDelays() {
        const response = await fetch(`${API_BASE_URL}/signalements/stats/average-delay`);
        const result = await response.json();
        if (!result.success) throw new Error(result.error);
        return result.data;
    },

    // Récupérer les signalements par statut
    async getSignalementsByStatus(status) {
        let endpoint = '';
        switch (status) {
            case 'avalider':
                endpoint = `${API_BASE_URL}/signalements/avalider`;
                break;
            case 'valide':
                endpoint = `${API_BASE_URL}/signalements/valide`;
                break;
            case 'refuse':
                endpoint = `${API_BASE_URL}/signalements/refuse`;
                break;
            default:
                endpoint = `${API_BASE_URL}/signalements`;
        }

        const response = await fetch(endpoint);
        const result = await response.json();
        if (!result.success) throw new Error(result.error);
        return result.data;
    },

    // Synchroniser les signalements
    async syncSignalements(token) {
        const response = await fetch(`${API_BASE_URL}/signalements/sync`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });
        const result = await response.json();
        if (!result.success) throw new Error(result.error);
        return result.data;
    },

    // Changer le statut d'un signalement
    async changerStatut(signalementId, statutId, niveau, token) {
        const url = `${API_BASE_URL}/signalements/${signalementId}/statut?nouveauStatutId=${statutId}${niveau ? `&niveau=${niveau}` : ''}`;
        const response = await fetch(url, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });
        const result = await response.json();
        if (!result.success) throw new Error(result.error);
        return result.data;
    }
};