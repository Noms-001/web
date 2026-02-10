import React from 'react';
import './SidebarRecap.css';

const SidebarRecap = ({ statistics }) => {
    const globalStats = statistics || {
        nombrePoints: 0,
        surfaceTotale: 0,
        avancementGlobal: 0,
        budgetTotal: 0
    };

    return (
        <div className="sidebar">
            <div className="card-header">
                <h3 className="card-title">Récapitulation</h3>
                <a href="#" className="card-link">Exporter</a>
            </div>
            <div className="recap-list">
                {/* Récap 1 - Statistiques Globales */}
                <div className="recap-card">
                    <div className="recap-header">
                        <div className="recap-avatar blue">
                            <i className="bi bi-buildings"></i>
                        </div>
                        <div className="recap-info">
                            <h4>Statistiques Globales</h4>
                            <div className="recap-label">Mise à jour: Aujourd'hui</div>
                        </div>
                    </div>
                    <hr className="section-separator" />
                    <div className="recap-stats">
                        <div className="stat-row">
                            <span className="stat-label">Nombre de points</span>
                            <span className="stat-value">{globalStats.nombrePoints || 0}</span>
                        </div>
                        <div className="stat-row">
                            <span className="stat-label">Surface totale</span>
                            <span className="stat-value">
                                {(globalStats.surfaceTotale || 0).toLocaleString('fr-FR')} m²
                            </span>
                        </div>
                        <div className="stat-row">
                            <span className="stat-label">Avancement global</span>
                            <span className="stat-value">
                                {Math.round(globalStats.avancementGlobal || 0)}%
                            </span>
                        </div>
                        <div className="stat-row">
                            <span className="stat-label">Budget total</span>
                            <span className="stat-value">
                                €{(globalStats.budgetTotal || 0).toLocaleString('fr-FR')}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SidebarRecap;