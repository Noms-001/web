import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from '../components/Navigation';
import StatsCard from '../components/StatsCard';
import SignalementTable from '../components/SignalementTable';
import ModalSignalement from '../components/ModalSignalement';
import { authAPI } from '../apis/auth';
import { signalementApi } from '../apis/signalementApi';
import './DashboardSignalement.css';

const DashboardSignalement = () => {
    const navigate = useNavigate();
    const [signalements, setSignalements] = useState([]);
    const [statistics, setStatistics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedSignalement, setSelectedSignalement] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [user, setUser] = useState(null);

    useEffect(() => {
        checkAuth();
        loadData();
    }, []);

    const checkAuth = async () => {
        try {
            const userData = await authAPI.checkAuth();
            setUser(userData);
        } catch (error) {
            navigate('/login');
        }
    };

    const loadData = async () => {
        setLoading(true);
        try {
            const [signalementsData, statsData] = await Promise.all([
                signalementApi.getAllSignalements(),
                signalementApi.getStats()
            ]);
            setSignalements(signalementsData);
            setStatistics(statsData);
        } catch (error) {
            console.error('Erreur lors du chargement des données:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = (signalement) => {
        setSelectedSignalement(signalement);
        setShowModal(true);
    };

    const handleSync = async () => {
        try {
            await loadData();
        } catch (error) {
            console.error('Erreur lors de la synchronisation:', error);
        }
    };

    const handleStatusChange = async () => {
        await loadData();
        setShowModal(false);
    };

    const getStats = () => {
        if (!statistics) return null;

        const stats = {
            refusé: signalements.filter(s => s.statutActuel?.nom === 'Refusé').length,
            nouveau: signalements.filter(s => s.statutActuel?.nom === 'Nouveau').length,
            validé: signalements.filter(s => s.statutActuel?.nom === 'Validé').length,
            enCours: signalements.filter(s => s.statutActuel?.nom === 'En cours').length,
            terminé: signalements.filter(s => s.statutActuel?.nom === 'Terminé').length,
            total: signalements.length
        };

        return stats;
    };

    const stats = getStats();

    if (loading && !user) {
        return (
            <div className="loading-fullscreen">
                <div className="spinner-border text-primary" style={{ width: '3rem', height: '3rem' }}>
                </div>
                <p className="mt-3">Vérification de l'authentification...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <Navigation />

            <div className="main-content">
                <header className="header">
                    <h2>
                        <i className="bi bi-exclamation-triangle"></i> Gestion des Signalements
                    </h2>
                    <div className="user-welcome">
                        Bienvenue, <strong>{user?.nom}</strong>
                    </div>
                </header>

                {/* Statistiques */}
                {stats && (
                    <section className="stats-cards">
                        <StatsCard
                            title="Refusés"
                            value={stats.refusé}
                            icon="bi-x-circle"
                            color="refused"
                            borderColor="#ef4444"
                        />
                        <StatsCard
                            title="À valider"
                            value={stats.nouveau}
                            icon="bi-clock"
                            color="pending"
                            borderColor="#f59e0b"
                        />
                        <StatsCard
                            title="Validés"
                            value={stats.validé}
                            icon="bi-check-circle"
                            color="validated"
                            borderColor="#10b981"
                        />
                        <StatsCard
                            title="En cours"
                            value={stats.enCours}
                            icon="bi-gear"
                            color="in-progress"
                            borderColor="#3b82f6"
                        />
                        <StatsCard
                            title="Terminés"
                            value={stats.terminé}
                            icon="bi-check2-all"
                            color="completed"
                            borderColor="#8b5cf6"
                        />
                        <StatsCard
                            title="Total"
                            value={stats.total}
                            icon="bi-list-ul"
                            color="total"
                            borderColor="#64748b"
                        />
                    </section>
                )}

                {/* Tableau des signalements */}
                <SignalementTable
                    signalements={signalements}
                    onViewDetails={handleViewDetails}
                    onSync={handleSync}
                    loading={loading}
                />
            </div>

            {/* Modal des détails */}
            {showModal && selectedSignalement && (
                <ModalSignalement
                    signalement={selectedSignalement}
                    onClose={() => setShowModal(false)}
                    onStatusChange={handleStatusChange}
                />
            )}
        </div>
    );
};

export default DashboardSignalement;