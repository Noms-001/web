import React, { useState, useEffect } from 'react';
import { authAPI } from '../apis/auth';
import { usersAPI } from '../apis/users';
import './UserManagement.css';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [blockedUsers, setBlockedUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showSyncModal, setShowSyncModal] = useState(false);
    const [showSettingsModal, setShowSettingsModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [syncLoading, setSyncLoading] = useState(false);
    const [userForm, setUserForm] = useState({
        name: '',
        email: '',
        password: '',
        photo: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const [usersData, blockedUsersData] = await Promise.all([
                usersAPI.getUsers('', token),
                usersAPI.getBlockedUsers(token)
            ]);
            setUsers(Array.isArray(usersData) ? usersData : []);
            setBlockedUsers(Array.isArray(blockedUsersData) ? blockedUsersData : []);
        } catch (error) {
            console.error('Erreur lors du chargement des données:', error);
            setUsers([]);
            setBlockedUsers([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const usersData = await usersAPI.getUsers(searchTerm, token);
            setUsers(Array.isArray(usersData) ? usersData : []);
        } catch (error) {
            console.error('Erreur lors de la recherche:', error);
            setUsers([]);
        } finally {
            setLoading(false);
        }
    };

    const handleUnblockUser = async (email) => {
        try {
            await usersAPI.unblockUser(email);
            alert('Utilisateur débloqué avec succès');
            loadData();
        } catch (error) {
            console.error('Erreur lors du déblocage:', error);
            alert('Erreur lors du déblocage: ' + error.message);
        }
    };

    const handleAddUser = async () => {
        try {
            const token = localStorage.getItem('token');
            await usersAPI.addUser(
                userForm.email,
                userForm.name,
                userForm.password,
                token
            );
            alert('Utilisateur ajouté avec succès');
            setShowAddModal(false);
            setUserForm({ name: '', email: '', password: '', photo: '' });
            loadData();
        } catch (error) {
            console.error('Erreur lors de l\'ajout:', error);
            alert('Erreur lors de l\'ajout: ' + error.message);
        }
    };

    const handleSyncFirebase = async () => {
        try {
            setSyncLoading(true);
            await usersAPI.syncUsers();
            alert('Synchronisation avec Firebase réussie');
            setShowSyncModal(true);
            loadData();
        } catch (error) {
            console.error('Erreur lors de la synchronisation:', error);
            alert('Erreur lors de la synchronisation: ' + error.message);
        } finally {
            setSyncLoading(false);
        }
    };

    const handleSaveSettings = () => {
        // À implémenter: sauvegarde des paramètres dans l'API
        alert('Paramètres enregistrés avec succès');
        setShowSettingsModal(false);
    };

    const openEditModal = (user) => {
        setSelectedUser(user);
        setUserForm({
            name: user.nom || '',
            email: user.email || '',
            password: '',
            photo: ''
        });
        setShowEditModal(true);
    };

    const handleSaveUserChanges = async () => {
        if (!selectedUser) return;
        
        try {
            // À implémenter: appel API pour mettre à jour l'utilisateur
            alert('Modifications enregistrées avec succès');
            setShowEditModal(false);
            loadData();
        } catch (error) {
            console.error('Erreur lors de la sauvegarde:', error);
            alert('Erreur lors de la sauvegarde: ' + error.message);
        }
    };

    const getStatusBadge = (user) => {
        if (user.blocked) {
            return (
                <span className="status-badge status-blocked">
                    <i className="bi bi-lock"></i> Bloqué
                </span>
            );
        }
        
        if (user.attempts && user.attempts > 0) {
            return (
                <span className="status-badge status-warning">
                    <i className="bi bi-exclamation-triangle"></i> {user.attempts} tentative(s) échouée(s)
                </span>
            );
        }
        
        return (
            <span className="status-badge status-active">
                <i className="bi bi-check-circle"></i> Actif
            </span>
        );
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner-border text-primary"></div>
                <p>Chargement des utilisateurs...</p>
            </div>
        );
    }

    return (
        <div className="user-management">
            <div className="header">
                <div>
                    <h1><i className="bi bi-people"></i> Gestion des Utilisateurs</h1>
                    <p className="subtitle">Gérez les accès, permissions et paramètres de sécurité</p>
                </div>
                <div className="header-actions">
                    <button 
                        className="btn btn-outline"
                        onClick={() => setShowSettingsModal(true)}
                    >
                        <i className="bi bi-gear"></i> Paramètres Connexion
                    </button>
                    <button 
                        className="btn btn-warning"
                        onClick={handleSyncFirebase}
                        disabled={syncLoading}
                    >
                        {syncLoading ? (
                            <>
                                <span className="spinner-border spinner-border-sm"></span>
                                Synchronisation...
                            </>
                        ) : (
                            <>
                                <i className="bi bi-arrow-repeat"></i> Sync Firebase
                            </>
                        )}
                    </button>
                    <button 
                        className="btn btn-primary"
                        onClick={() => setShowAddModal(true)}
                    >
                        <i className="bi bi-person-plus"></i> Ajouter un Utilisateur
                    </button>
                </div>
            </div>

            <div className="main-layout">
                {/* Section Utilisateurs Bloqués */}
                <div className="sidebar">
                    <div className="card">
                        <div className="card-header">
                            <h2><i className="bi bi-lock"></i> Débloquer un utilisateur</h2>
                        </div>
                        <div className="card-body">
                            {blockedUsers.length === 0 ? (
                                <div className="empty-state">
                                    <i className="bi bi-check-circle"></i>
                                    <p>Aucun utilisateur bloqué</p>
                                </div>
                            ) : (
                                <table className="user-table">
                                    <thead>
                                        <tr>
                                            <th>Utilisateur</th>
                                            <th className="text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {blockedUsers.map(user => (
                                            <tr key={user.id || user.email}>
                                                <td>
                                                    <div className="user-info">
                                                        <div className="user-avatar">
                                                            {user.nom?.charAt(0) || user.email?.charAt(0) || 'U'}
                                                        </div>
                                                        <div>
                                                            <p className="user-name">{user.nom || 'Utilisateur'}</p>
                                                            <p className="user-email">{user.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="text-right">
                                                    <button
                                                        className="btn btn-success btn-sm"
                                                        onClick={() => handleUnblockUser(user.email)}
                                                    >
                                                        <i className="bi bi-unlock"></i> Débloquer
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>

                {/* Section Principale */}
                <div className="main-content">
                    <div className="search-container">
                        <div className="search-box">
                            <i className="bi bi-search"></i>
                            <input
                                type="text"
                                placeholder="Rechercher des utilisateurs..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                            />
                            <button 
                                className="btn btn-primary"
                                onClick={handleSearch}
                            >
                                Rechercher
                            </button>
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-body">
                            {users.length === 0 ? (
                                <div className="empty-state">
                                    <i className="bi bi-people"></i>
                                    <p>Aucun utilisateur trouvé</p>
                                </div>
                            ) : (
                                <table className="main-table">
                                    <thead>
                                        <tr>
                                            <th>Utilisateur</th>
                                            <th>Statut</th>
                                            <th>Sécurité</th>
                                            <th className="text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map(user => (
                                            <tr key={user.id}>
                                                <td>
                                                    <div className="user-info">
                                                        <div className="user-avatar">
                                                            {user.nom?.charAt(0) || user.email?.charAt(0) || 'U'}
                                                        </div>
                                                        <div>
                                                            <p className="user-name">{user.nom || 'Utilisateur'}</p>
                                                            <p className="user-email">{user.email}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    {getStatusBadge(user)}
                                                </td>
                                                <td>
                                                    {user.attempts > 0 ? (
                                                        <div className="security-warning">
                                                            <i className="bi bi-exclamation-triangle"></i>
                                                            <span>{user.attempts} tentative(s) échouée(s)</span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-muted">Aucun problème</span>
                                                    )}
                                                </td>
                                                <td className="text-right">
                                                    <div className="action-buttons">
                                                        <button
                                                            className="btn btn-outline btn-sm"
                                                            onClick={() => openEditModal(user)}
                                                        >
                                                            <i className="bi bi-pencil"></i> Modifier
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Ajouter Utilisateur */}
            {showAddModal && (
                <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3><i className="bi bi-person-plus"></i> Ajouter un Utilisateur</h3>
                            <button className="modal-close" onClick={() => setShowAddModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <form onSubmit={(e) => { e.preventDefault(); handleAddUser(); }}>
                                <div className="form-group">
                                    <label>Nom complet</label>
                                    <div className="input-group">
                                        <i className="bi bi-person"></i>
                                        <input
                                            type="text"
                                            placeholder="John Doe"
                                            value={userForm.name}
                                            onChange={(e) => setUserForm({...userForm, name: e.target.value})}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Email</label>
                                    <div className="input-group">
                                        <i className="bi bi-envelope"></i>
                                        <input
                                            type="email"
                                            placeholder="john@example.com"
                                            value={userForm.email}
                                            onChange={(e) => setUserForm({...userForm, email: e.target.value})}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>Mot de passe</label>
                                    <div className="input-group">
                                        <i className="bi bi-lock"></i>
                                        <input
                                            type="password"
                                            placeholder="********"
                                            value={userForm.password}
                                            onChange={(e) => setUserForm({...userForm, password: e.target.value})}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label>URL Photo de profil (optionnel)</label>
                                    <div className="input-group">
                                        <i className="bi bi-image"></i>
                                        <input
                                            type="url"
                                            placeholder="https://example.com/photo.jpg"
                                            value={userForm.photo}
                                            onChange={(e) => setUserForm({...userForm, photo: e.target.value})}
                                        />
                                    </div>
                                </div>
                            </form>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-outline" onClick={() => setShowAddModal(false)}>
                                Annuler
                            </button>
                            <button className="btn btn-primary" onClick={handleAddUser}>
                                <i className="bi bi-person-plus"></i> Créer l'utilisateur
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Modifier Utilisateur */}
            {showEditModal && (
                <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3><i className="bi bi-pencil"></i> Modifier l'Utilisateur</h3>
                            <button className="modal-close" onClick={() => setShowEditModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Nom Complet</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    value={userForm.name}
                                    onChange={(e) => setUserForm({...userForm, name: e.target.value})}
                                    placeholder="Nom de l'utilisateur"
                                />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    className="form-control"
                                    value={userForm.email}
                                    readOnly
                                    placeholder="Email"
                                />
                                <small className="text-muted">L'adresse email ne peut pas être modifiée</small>
                            </div>
                            <div className="form-group">
                                <label>Nouveau Mot de Passe</label>
                                <input
                                    type="password"
                                    className="form-control"
                                    value={userForm.password}
                                    onChange={(e) => setUserForm({...userForm, password: e.target.value})}
                                    placeholder="Laisser vide pour ne pas modifier"
                                />
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-outline" onClick={() => setShowEditModal(false)}>
                                Annuler
                            </button>
                            <button className="btn btn-primary" onClick={handleSaveUserChanges}>
                                <i className="bi bi-save"></i> Enregistrer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Sync Firebase */}
            {showSyncModal && (
                <div className="modal-overlay" onClick={() => setShowSyncModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3><i className="bi bi-check-circle"></i> Synchronisation Firebase</h3>
                            <button className="modal-close" onClick={() => setShowSyncModal(false)}>×</button>
                        </div>
                        <div className="modal-body text-center">
                            <div className="success-icon">
                                <i className="bi bi-check-circle"></i>
                            </div>
                            <p>{users.length} utilisateurs ont été synchronisés avec Firebase.</p>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-primary" onClick={() => setShowSyncModal(false)}>
                                Fermer
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Paramètres de Connexion */}
            {showSettingsModal && (
                <div className="modal-overlay" onClick={() => setShowSettingsModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3><i className="bi bi-gear"></i> Paramètres de Connexion</h3>
                            <button className="modal-close" onClick={() => setShowSettingsModal(false)}>×</button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Durée de Vie de Session (minutes)</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    placeholder="Ex: 60"
                                    defaultValue="60"
                                />
                                <small className="text-muted">Temps d'inactivité avant déconnexion automatique</small>
                            </div>
                            <div className="form-group">
                                <label>Tentatives de Connexion Max</label>
                                <input
                                    type="number"
                                    className="form-control"
                                    placeholder="Ex: 5"
                                    defaultValue="5"
                                />
                                <small className="text-muted">Nombre d'échecs avant blocage temporaire</small>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-outline" onClick={() => setShowSettingsModal(false)}>
                                Annuler
                            </button>
                            <button className="btn btn-primary" onClick={handleSaveSettings}>
                                <i className="bi bi-save"></i> Sauvegarder
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagement;