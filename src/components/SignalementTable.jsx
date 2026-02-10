import React, { useState } from 'react';
import { signalementApi } from '../apis/signalementApi';
import './SignalementTable.css';

const SignalementTable = ({ signalements, onViewDetails, onSync, loading }) => {
    const [activeTab, setActiveTab] = useState('all');
    const [filterStatus, setFilterStatus] = useState('');
    const [filterCompany, setFilterCompany] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const getStatusBadge = (statut) => {
        const statusConfig = {
            'Nouveau': { icon: 'bi-exclamation-circle', color: 'status-new' },
            'À valider': { icon: 'bi-clock', color: 'status-pending' },
            'Validé': { icon: 'bi-check-circle', color: 'status-validated' },
            'En cours': { icon: 'bi-gear', color: 'status-in-progress' },
            'Terminé': { icon: 'bi-check2-all', color: 'status-completed' },
            'Refusé': { icon: 'bi-x-circle', color: 'status-refused' }
        };

        const config = statusConfig[statut] || { icon: 'bi-question-circle', color: 'status-unknown' };
        
        return (
            <span className={`status-badge ${config.color}`}>
                <i className={`bi ${config.icon}`}></i> {statut}
            </span>
        );
    };

    const filterSignalements = () => {
        return signalements.filter(signalement => {
            // Filtrer par tab
            if (activeTab === 'pending') {
                if (signalement.statutActuel?.nom !== 'Nouveau') return false;
            } else if (activeTab === 'validated') {
                if (signalement.statutActuel?.nom !== 'Validé') return false;
            } else if (activeTab === 'refused') {
                if (signalement.statutActuel?.nom !== 'Refusé') return false;
            }

            // Filtrer par recherche
            if (searchTerm && !signalement.id.toString().includes(searchTerm) && 
                !signalement.description?.toLowerCase().includes(searchTerm.toLowerCase()) &&
                !signalement.entreprise?.nom?.toLowerCase().includes(searchTerm.toLowerCase())) {
                return false;
            }

            // Filtrer par statut
            if (filterStatus && signalement.statutActuel?.nom !== filterStatus) {
                return false;
            }

            // Filtrer par entreprise
            if (filterCompany && signalement.entreprise?.id?.toString() !== filterCompany) {
                return false;
            }

            return true;
        });
    };

    const filteredSignalements = filterSignalements();

    const getUniqueCompanies = () => {
        const companies = signalements
            .map(s => s.entreprise)
            .filter(Boolean)
            .reduce((acc, entreprise) => {
                if (!acc.some(e => e.id === entreprise.id)) {
                    acc.push(entreprise);
                }
                return acc;
            }, []);
        
        return companies;
    };

    const handleSync = async () => {
        const token = localStorage.getItem('token');
        try {
            await signalementApi.syncSignalements(token);
            if (onSync) onSync();
        } catch (error) {
            console.error('Erreur de synchronisation:', error);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner-border text-primary"></div>
                <p>Chargement des signalements...</p>
            </div>
        );
    }

    return (
        <div className="reports-section">
            <div className="section-header">
                <h3><i className="bi bi-list"></i> Liste des Signalements</h3>
                <button className="btn btn-danger" onClick={handleSync}>
                    <i className="bi bi-sync"></i> Synchroniser
                </button>
            </div>

            <div className="tab-container">
                <button 
                    className={`tab ${activeTab === 'all' ? 'active' : ''}`}
                    onClick={() => setActiveTab('all')}
                >
                    Tous les signalements
                    <span className="count">{signalements.length}</span>
                </button>
                <button 
                    className={`tab ${activeTab === 'pending' ? 'active' : ''}`}
                    onClick={() => setActiveTab('pending')}
                >
                    À valider
                    <span className="count">
                        {signalements.filter(s => s.statutActuel?.nom === 'Nouveau').length}
                    </span>
                </button>
                <button 
                    className={`tab ${activeTab === 'validated' ? 'active' : ''}`}
                    onClick={() => setActiveTab('validated')}
                >
                    Validés
                    <span className="count">
                        {signalements.filter(s => s.statutActuel?.nom === 'Validé').length}
                    </span>
                </button>
                <button 
                    className={`tab ${activeTab === 'refused' ? 'active' : ''}`}
                    onClick={() => setActiveTab('refused')}
                >
                    Refusés
                    <span className="count">
                        {signalements.filter(s => s.statutActuel?.nom === 'Refusé').length}
                    </span>
                </button>
            </div>

            <div className="search-filter">
                <div className="search-box-container">
                    <i className="bi bi-search"></i>
                    <input 
                        type="text" 
                        className="search-box" 
                        placeholder="Rechercher par ID, description ou entreprise..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <select 
                    className="filter-select"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                >
                    <option value="">Tous les statuts</option>
                    <option value="Nouveau">Nouveau</option>
                    <option value="À valider">À valider</option>
                    <option value="Validé">Validé</option>
                    <option value="En cours">En cours</option>
                    <option value="Terminé">Terminé</option>
                    <option value="Refusé">Refusé</option>
                </select>
                <select 
                    className="filter-select"
                    value={filterCompany}
                    onChange={(e) => setFilterCompany(e.target.value)}
                >
                    <option value="">Toutes les entreprises</option>
                    {getUniqueCompanies().map(entreprise => (
                        <option key={entreprise.id} value={entreprise.id}>
                            {entreprise.nom}
                        </option>
                    ))}
                </select>
            </div>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Date</th>
                            <th>Type</th>
                            <th>Statut</th>
                            <th>Entreprise</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredSignalements.length === 0 ? (
                            <tr>
                                <td colSpan="6" className="empty-state-cell">
                                    <div className="empty-state-small">
                                        <i className="bi bi-inbox"></i>
                                        <p>Aucun signalement trouvé</p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            filteredSignalements.map(signalement => (
                                <tr key={signalement.id}>
                                    <td>#{signalement.id}</td>
                                    <td>
                                        {new Date(signalement.dateCreation).toLocaleDateString('fr-FR')}
                                    </td>
                                    <td>{signalement.typeSignalement?.nom || 'N/A'}</td>
                                    <td>{getStatusBadge(signalement.statutActuel?.nom || 'Inconnu')}</td>
                                    <td>{signalement.entreprise?.nom || 'N/A'}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <button 
                                                className="btn btn-outline btn-sm"
                                                onClick={() => onViewDetails(signalement)}
                                            >
                                                <i className="bi bi-eye"></i> Voir détails
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SignalementTable;