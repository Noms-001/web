import React, { useState, useEffect } from 'react';
import { signalementApi } from '../apis/signalementApi';
import './ModalSignalement.css';

const ModalSignalement = ({ signalement, onClose, onStatusChange }) => {
    const [activeTab, setActiveTab] = useState('details');
    const [selectedStatus, setSelectedStatus] = useState('');
    const [niveau, setNiveau] = useState(1);
    const [loading, setLoading] = useState(false);
    const [statusHistory, setStatusHistory] = useState([]);
    const [availableStatuses, setAvailableStatuses] = useState([]);

    useEffect(() => {
        if (signalement) {
            loadStatusHistory();
            setSelectedStatus('');
            setNiveau(1);
            calculateAvailableStatuses();
        }
    }, [signalement]);

    const loadStatusHistory = () => {
        if (signalement?.statuts) {
            const history = signalement.statuts
                .sort((a, b) => new Date(b.dateStatut) - new Date(a.dateStatut))
                .map(statut => ({
                    date: new Date(statut.dateStatut).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    }),
                    status: statut.nom,
                    user: signalement.utilisateur?.nom || 'Utilisateur',
                    comment: statut.commentaire || '',
                    ordre: statut.ordre
                }));
            setStatusHistory(history);
        }
    };

    const calculateAvailableStatuses = () => {
        if (!signalement?.statutActuel) return;

        const currentStatus = signalement.statutActuel;
        const currentOrder = currentStatus.ordre || 0;

        // Définir tous les statuts possibles avec leurs ordres
        const allStatuses = [
            { id: 2, nom: 'Nouveau', ordre: 20 },
            { id: 3, nom: 'Validé', ordre: 30 },
            { id: 4, nom: 'En cours', ordre: 40 },
            { id: 5, nom: 'Terminé', ordre: 50 },
            { id: 1, nom: 'Refusé', ordre: 10 }
        ];

        // Filtrer: seulement les statuts avec ordre > ordre actuel
        const filtered = allStatuses.filter(status => status.ordre > currentOrder);
        setAvailableStatuses(filtered);
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            'Nouveau': { icon: 'bi-exclamation-circle', color: 'status-new' },
            'Validé': { icon: 'bi-check-circle', color: 'status-validated' },
            'En cours': { icon: 'bi-gear', color: 'status-in-progress' },
            'Terminé': { icon: 'bi-check2-all', color: 'status-completed' },
            'Refusé': { icon: 'bi-x-circle', color: 'status-refused' }
        };

        const config = statusConfig[status] || { icon: 'bi-question-circle', color: 'status-unknown' };
        
        return (
            <span className={`status-badge ${config.color}`}>
                <i className={`bi ${config.icon}`}></i> {status}
            </span>
        );
    };

    // Vérifier si on peut afficher les onglets Historique et Modifier statut
    const canShowHistoryAndActions = () => {
        if (!signalement?.statutActuel) return false;
        
        // Règle: seulement si ordre >= 30 (Validé ou supérieur)
        const currentOrder = signalement.statutActuel.ordre || 0;
        return currentOrder >= 30; // 30 = ordre de "Validé"
    };

    // Vérifier si on peut afficher les boutons Valider/Refuser dans l'onglet photos
    const canShowValidateButtons = () => {
        if (!signalement?.statutActuel) return false;
        
        // Règle: seulement si statut est "Nouveau" (ID 2, ordre 20)
        const isNew = signalement.statutActuel.id === 2 || signalement.statutActuel.nom === 'Nouveau';
        return isNew;
    };

    const handleUpdateStatus = async () => {
        if (!selectedStatus || !signalement) return;

        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const selectedStatusId = parseInt(selectedStatus);
            
            // Pour le statut "Validé", on inclut le niveau, sinon on ne met que le statut
            const niveauValue = selectedStatusId === 3 ? niveau : null;
            
            await signalementApi.changerStatut(
                signalement.id,
                selectedStatusId,
                niveauValue,
                token
            );

            if (onStatusChange) {
                await onStatusChange();
            }

            // Recharger les données
            loadStatusHistory();
            calculateAvailableStatuses();
            
            // Retourner à l'onglet détails
            setActiveTab('details');
        } catch (error) {
            console.error('Erreur lors de la mise à jour du statut:', error);
            alert('Erreur lors de la mise à jour du statut: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleValidate = async (statusId) => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const niveauValue = statusId === 3 ? 1 : null; // Niveau 1 par défaut pour "Validé"
            
            await signalementApi.changerStatut(
                signalement.id,
                statusId,
                niveauValue,
                token
            );

            if (onStatusChange) {
                await onStatusChange();
            }

            // Recharger les données
            loadStatusHistory();
            calculateAvailableStatuses();
            
            // Retourner à l'onglet détails
            setActiveTab('details');
        } catch (error) {
            console.error('Erreur:', error);
            alert('Erreur: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    if (!signalement) return null;

    const showHistoryAndActions = canShowHistoryAndActions();
    const showValidateButtons = canShowValidateButtons();

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>
                        <i className="bi bi-file-text"></i> Détails du Signalement 
                        <span className="report-id">#{signalement.id}</span>
                    </h3>
                    <button className="close-modal" onClick={onClose}>×</button>
                </div>

                <div className="modal-tabs">
                    <button 
                        className={`modal-tab ${activeTab === 'details' ? 'active' : ''}`}
                        onClick={() => setActiveTab('details')}
                    >
                        <i className="bi bi-info-circle"></i> Informations
                    </button>
                    <button 
                        className={`modal-tab ${activeTab === 'photos' ? 'active' : ''}`}
                        onClick={() => setActiveTab('photos')}
                    >
                        <i className="bi bi-camera"></i> Photos
                    </button>
                    {showHistoryAndActions && (
                        <>
                            <button 
                                className={`modal-tab ${activeTab === 'history' ? 'active' : ''}`}
                                onClick={() => setActiveTab('history')}
                            >
                                <i className="bi bi-history"></i> Historique
                            </button>
                            <button 
                                className={`modal-tab ${activeTab === 'actions' ? 'active' : ''}`}
                                onClick={() => setActiveTab('actions')}
                            >
                                <i className="bi bi-gear"></i> Modifier statut
                            </button>
                        </>
                    )}
                </div>

                <div className="modal-body">
                    {/* Onglet Informations */}
                    {activeTab === 'details' && (
                        <div className="modal-tab-content active">
                            <div className="report-details">
                                <div>
                                    <div className="detail-group">
                                        <h4><i className="bi bi-info-circle"></i> Informations Générales</h4>
                                        <div className="detail-item">
                                            <span className="detail-label">Date</span>
                                            <span className="detail-value">
                                                {new Date(signalement.dateCreation).toLocaleDateString('fr-FR')}
                                            </span>
                                        </div>
                                        <div className="detail-item">
                                            <span className="detail-label">Statut</span>
                                            <span className="detail-value">
                                                {getStatusBadge(signalement.statutActuel?.nom || 'Inconnu')}
                                            </span>
                                        </div>
                                        <div className="detail-item">
                                            <span className="detail-label">Surface</span>
                                            <span className="detail-value">
                                                {signalement.surface ? `${signalement.surface} m²` : 'N/A'}
                                            </span>
                                        </div>
                                        <div className="detail-item">
                                            <span className="detail-label">Budget</span>
                                            <span className="detail-value">
                                                {signalement.budget ? `${signalement.budget.toLocaleString()} €` : 'N/A'}
                                            </span>
                                        </div>
                                        <div className="detail-item">
                                            <span className="detail-label">Niveau</span>
                                            <span className="detail-value">
                                                {signalement.niveau || 'Non spécifié'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <div className="detail-group">
                                        <h4><i className="bi bi-building"></i> Entreprise</h4>
                                        <div className="detail-item">
                                            <span className="detail-label">Nom</span>
                                            <span className="detail-value">
                                                {signalement.entreprise?.nom || 'N/A'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="detail-group">
                                        <h4><i className="bi bi-person"></i> Utilisateur</h4>
                                        <div className="detail-item">
                                            <span className="detail-label">Nom</span>
                                            <span className="detail-value">
                                                {signalement.utilisateur?.nom || 'N/A'}
                                            </span>
                                        </div>
                                        <div className="detail-item">
                                            <span className="detail-label">Email</span>
                                            <span className="detail-value">
                                                {signalement.utilisateur?.email || 'N/A'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="detail-group">
                                        <h4><i className="bi bi-file-text"></i> Description</h4>
                                        <p className="description-text">
                                            {signalement.description || 'Pas de description'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Onglet Photos */}
                    {activeTab === 'photos' && (
                        <div className="modal-tab-content active">
                            <div className="detail-group">
                                <h4><i className="bi bi-camera"></i> Photos du Signalement</h4>
                                {signalement.photos && signalement.photos.length > 0 ? (
                                    <div className="image-gallery">
                                        {signalement.photos.map((photo, index) => {
                                            const base64String = btoa(
                                                new Uint8Array(photo).reduce(
                                                    (data, byte) => data + String.fromCharCode(byte),
                                                    ''
                                                )
                                            );
                                            return (
                                                <div key={index} className="image-item">
                                                    <img 
                                                        src={`data:image/jpeg;base64,${base64String}`}
                                                        alt={`Photo ${index + 1}`}
                                                    />
                                                    <div className="image-overlay">Photo {index + 1}</div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="empty-state">
                                        <i className="bi bi-camera-slash"></i>
                                        <p>Aucune photo disponible</p>
                                    </div>
                                )}
                            </div>

                            {/* Boutons Valider/Refuser - seulement pour statut Nouveau */}
                            {showValidateButtons && (
                                <div className="modal-actions">
                                    <button 
                                        className="btn btn-success"
                                        onClick={() => handleValidate(3)} // ID 3 = Validé
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Traitement...
                                            </>
                                        ) : (
                                            <>
                                                <i className="bi bi-check me-2"></i>
                                                Valider le signalement
                                            </>
                                        )}
                                    </button>
                                    <button 
                                        className="btn btn-danger"
                                        onClick={() => handleValidate(1)} // ID 1 = Refusé
                                        disabled={loading}
                                    >
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                Traitement...
                                            </>
                                        ) : (
                                            <>
                                                <i className="bi bi-x me-2"></i>
                                                Refuser le signalement
                                            </>
                                        )}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Onglet Historique - seulement pour Validé++ */}
                    {activeTab === 'history' && showHistoryAndActions && (
                        <div className="modal-tab-content active">
                            <div className="detail-group">
                                <h4><i className="bi bi-history"></i> Historique des Statuts</h4>
                                {statusHistory.length > 0 ? (
                                    <div className="timeline">
                                        {statusHistory.map((item, index) => (
                                            <div key={index} className="timeline-item">
                                                <div className="timeline-date">
                                                    <i className="bi bi-clock"></i> {item.date}
                                                </div>
                                                <div className="timeline-status">
                                                    {getStatusBadge(item.status)}
                                                </div>
                                                <div className="timeline-user">
                                                    <i className="bi bi-person"></i> Par: {item.user}
                                                </div>
                                                {item.comment && (
                                                    <p className="timeline-comment">{item.comment}</p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="empty-state">
                                        <i className="bi bi-history"></i>
                                        <p>Aucun historique disponible</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Onglet Modifier statut - seulement pour Validé++ */}
                    {activeTab === 'actions' && showHistoryAndActions && (
                        <div className="modal-tab-content active">
                            <div className="detail-group">
                                <h4><i className="bi bi-gear"></i> Modifier le Statut</h4>
                                <div className="status-form">
                                    <div className="form-group">
                                        <label htmlFor="status-select">Nouveau statut</label>
                                        <select 
                                            id="status-select"
                                            className="form-control"
                                            value={selectedStatus}
                                            onChange={(e) => setSelectedStatus(e.target.value)}
                                        >
                                            <option value="">Sélectionner un statut</option>
                                            {availableStatuses.map(option => (
                                                <option key={option.id} value={option.id}>
                                                    {option.nom} (ordre: {option.ordre})
                                                </option>
                                            ))}
                                        </select>
                                        <small className="form-text text-muted">
                                            Seuls les statuts avec ordre supérieur au statut actuel sont disponibles
                                        </small>
                                    </div>

                                    {selectedStatus === '3' && (
                                        <div className="form-group">
                                            <label htmlFor="niveau-input">Niveau (uniquement pour "Validé")</label>
                                            <input
                                                id="niveau-input"
                                                type="number"
                                                className="form-control"
                                                min="1"
                                                max="10"
                                                value={niveau}
                                                onChange={(e) => setNiveau(parseInt(e.target.value) || 1)}
                                            />
                                            <small className="form-text text-muted">
                                                Le niveau représente la priorité (1 = faible, 10 = élevé)
                                            </small>
                                        </div>
                                    )}

                                    <div className="modal-actions">
                                        <button 
                                            className="btn btn-primary"
                                            onClick={handleUpdateStatus}
                                            disabled={loading || !selectedStatus}
                                        >
                                            {loading ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                                    Mise à jour...
                                                </>
                                            ) : (
                                                <>
                                                    <i className="bi bi-save me-2"></i>
                                                    Mettre à jour le statut
                                                </>
                                            )}
                                        </button>
                                        <button 
                                            className="btn btn-outline-secondary"
                                            onClick={() => setActiveTab('details')}
                                        >
                                            Annuler
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="modal-footer">
                    <button className="btn btn-primary" onClick={onClose}>
                        <i className="bi bi-arrow-left me-2"></i> Retour
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ModalSignalement;